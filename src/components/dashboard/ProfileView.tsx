"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, Info, Loader2, Mail, MapPin, Phone, Save, User } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { card, CardTitle, OFFLINE, PasswordForm, PhotoCard } from "@/components/account/ProfileCards";
import { BirthDatePicker } from "@/components/ui/BirthDatePicker";
import { ProfileBones } from "./DashboardBones";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { saveProfile } from "@/lib/actions/account";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { cn } from "@/lib/utils/cn";
import { profileSchema, type ProfileInput, type ProfileValues } from "@/lib/validation/profile";
import { useProfileStore } from "@/store/profile";
import { useSessionStore } from "@/store/session";

const GENDERS = [
  { value: "male", label: "পুরুষ" },
  { value: "female", label: "নারী" },
  { value: "other", label: "বলতে চাই না" },
] as const;

function DetailsForm() {
  const email = useSessionStore((s) => s.email);
  const save = useProfileStore((s) => s.save);

  const { register, handleSubmit, control, formState, setValue } = useForm<ProfileInput, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: (() => {
      const p = useProfileStore.getState().profile;
      return { name: p?.name ?? "", phone: p?.phone ?? "", email: "", gender: p?.gender ?? "", birthDate: p?.birthDate ?? "" };
    })(),
  });
  const gender = useWatch({ control, name: "gender" });
  const errors = formState.errors;

  const onSubmit = async (v: ProfileValues) => {
    const r = await saveProfile(v).catch(() => ({ ok: false as const, error: OFFLINE }));
    if (!r.ok) {
      toast.error(r.error);
      return;
    }
    save({ name: v.name, phone: v.phone, email, gender: v.gender, birthDate: v.birthDate });
    toast.success("প্রোফাইল সেভ হয়েছে");
  };

  return (
    <section className={card}>
      <CardTitle icon={User} title="ব্যক্তিগত তথ্য" text="নাম আর নম্বর চেকআউটে আপনা-আপনি বসে যায়" />
      <form noValidate onSubmit={(e) => handleSubmit(onSubmit)(e)} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="name" label="আপনার নাম" icon={User} error={errors.name?.message}>
            <input id="name" autoComplete="name" placeholder="যেমন: রহিম উদ্দিন" aria-invalid={!!errors.name} className={inputClass(true)} {...register("name")} />
          </FormField>
          <FormField id="phone" label="মোবাইল নম্বর" icon={Phone} error={errors.phone?.message}>
            <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="যেমন: 01712345678" aria-invalid={!!errors.phone} className={inputClass(true)} {...register("phone")} />
          </FormField>
          <FormField id="email" label="ইমেইল" icon={Mail} hint="এই ইমেইল দিয়ে লগইন করেন, তাই এখানে বদলানো যায় না">
            <input id="email" type="email" readOnly value={email} className={inputClass(true, "bg-surface text-muted")} />
          </FormField>
          <FormField id="birthDate" label="জন্মতারিখ" optional icon={Calendar}>
            <Controller control={control} name="birthDate" render={({ field }) => <BirthDatePicker id="birthDate" value={field.value ?? ""} onChange={field.onChange} />} />
          </FormField>
        </div>
        <div>
          <p className="text-navy mb-2 text-sm font-semibold">লিঙ্গ <span className="text-xs font-normal text-gray-500">(ঐচ্ছিক)</span></p>
          <div role="radiogroup" aria-label="লিঙ্গ" className="flex flex-wrap gap-2">
            {GENDERS.map((g) => (
              <button
                key={g.value}
                type="button"
                role="radio"
                aria-checked={gender === g.value}
                onClick={() => setValue("gender", gender === g.value ? "" : g.value)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium ring-1 transition",
                  gender === g.value ? "bg-ink text-white ring-ink" : "text-ink ring-hairline bg-white hover:ring-ink/40",
                )}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button type="submit" variant="navy" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} সেভ করুন
          </Button>
        </div>
      </form>
    </section>
  );
}

export function ProfileView() {
  const hydrated = useHydrated();
  const avatar = useProfileStore((s) => s.avatar);
  const name = useProfileStore((s) => s.profile?.name);
  const setAvatar = useProfileStore((s) => s.setAvatar);
  const known = useSessionStore((s) => s.status !== "unknown");
  if (!hydrated || !known) return <ProfileBones />;
  return (
    <motion.div initial={{ opacity: 0.35, y: 4 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PhotoCard avatar={avatar} name={name} onChange={setAvatar} />
      <DetailsForm />
      <PasswordForm />
      <p className="bg-surface text-muted flex gap-2.5 rounded-xl p-4 text-sm">
        <Info className="text-ink mt-0.5 h-4 w-4 shrink-0" />
        <span>
          তথ্যগুলো আপনার অ্যাকাউন্টে থাকে, যেকোনো ডিভাইস থেকে দেখতে পাবেন। ডেলিভারির ঠিকানা রাখুন{" "}
          <Link href="/dashboard/addresses" className="text-cta inline-flex items-center gap-1 font-medium hover:underline">
            <MapPin className="h-3.5 w-3.5" /> ঠিকানা বইয়ে
          </Link>
          {" "}— বাসা, অফিস যত খুশি।
        </span>
      </p>
    </motion.div>
  );
}
