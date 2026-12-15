"use client";

import { useShop } from "@/lib/shop-data";
import { zodResolver } from "@hookform/resolvers/zod";
import { Home, Phone, Save, User } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { LocationPicker } from "@/components/checkout/LocationPicker";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { cn } from "@/lib/utils/cn";
import { addressSchema, type AddressFormInput, type AddressFormValues } from "@/lib/validation/profile";
import { ADDRESS_LABELS } from "@/store/addresses";

interface Props {
  initial: AddressFormInput;
  title: string;
  /** Hide the "make default" box (e.g. when editing the default itself). */
  defaultLocked?: boolean;
  onSave: (v: AddressFormValues) => void;
  onCancel: () => void;
}

export function AddressForm({ initial, title, defaultLocked, onSave, onCancel }: Props) {
  const charges = useShop().settings.deliveryCharge;
  const { register, handleSubmit, control, formState, setValue } = useForm<AddressFormInput, unknown, AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: initial,
  });
  const [label, district, upazila] = useWatch({ control, name: ["label", "district", "upazila"] });
  const errors = formState.errors;

  return (
    <form noValidate aria-label={title} onSubmit={(e) => handleSubmit(onSave)(e)} className="space-y-5 rounded-xl bg-white p-5 ring-1 ring-black/5 sm:p-7">
      <h2 className="text-ink text-lg font-semibold">{title}</h2>
      <div role="radiogroup" aria-label="ঠিকানার ধরন" className="flex flex-wrap gap-2">
        {ADDRESS_LABELS.map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={label === l}
            onClick={() => setValue("label", l)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium ring-1 transition",
              label === l ? "bg-ink text-white ring-ink" : "bg-white text-ink ring-hairline hover:ring-ink/40",
            )}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="addr-name" label="প্রাপকের নাম" icon={User} error={errors.name?.message}>
          <input id="addr-name" autoComplete="name" placeholder="যেমন: রহিম উদ্দিন" aria-invalid={!!errors.name} className={inputClass(true)} {...register("name")} />
        </FormField>
        <FormField id="addr-phone" label="মোবাইল নম্বর" icon={Phone} error={errors.phone?.message}>
          <input id="addr-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="যেমন: 01712345678" aria-invalid={!!errors.phone} className={inputClass(true)} {...register("phone")} />
        </FormField>
      </div>
      <LocationPicker
        district={district}
        upazila={upazila}
        charges={charges}
        onDistrictChange={(v) => {
          if (v !== district) setValue("upazila", "", { shouldValidate: formState.isSubmitted });
          setValue("district", v, { shouldValidate: formState.isSubmitted });
        }}
        onUpazilaChange={(v) => setValue("upazila", v, { shouldValidate: formState.isSubmitted })}
        districtError={errors.district?.message}
        upazilaError={errors.upazila?.message}
      />
      <FormField id="addr-address" label="পূর্ণ ঠিকানা" icon={Home} iconTop error={errors.address?.message}>
        <textarea id="addr-address" rows={3} autoComplete="street-address" placeholder="বাড়ি/ফ্ল্যাট নম্বর, রোড, এলাকা" aria-invalid={!!errors.address} className={inputClass(true, "resize-none")} {...register("address")} />
      </FormField>
      {!defaultLocked && (
        <label className="text-ink flex cursor-pointer items-center gap-2.5 text-[15px]">
          <Checkbox {...register("makeDefault")} />
          ডিফল্ট ঠিকানা হিসেবে রাখুন (চেকআউটে আপনা-আপনি বসবে)
        </label>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="cta">
          <Save className="h-4 w-4" /> ঠিকানা সেভ করুন
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>বাতিল</Button>
      </div>
    </form>
  );
}
