"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import Link from "next/link";
import { Info, MapPin, Phone, Save, Trash2, User } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import Skeleton from "react-loading-skeleton";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { profileSchema, type ProfileInput, type ProfileValues } from "@/lib/validation/profile";
import { useProfileStore } from "@/store/profile";

function ProfileForm({ onCleared }: { onCleared: () => void }) {
  const save = useProfileStore((s) => s.save);
  const clear = useProfileStore((s) => s.clear);
  const hasProfile = useProfileStore((s) => s.profile !== null);

  const { register, handleSubmit, formState } = useForm<ProfileInput, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: (() => {
      const p = useProfileStore.getState().profile;
      return { name: p?.name ?? "", phone: p?.phone ?? "" };
    })(),
  });
  const errors = formState.errors;

  const onSubmit = (v: ProfileValues) => {
    const old = useProfileStore.getState().profile;
    save({ ...old, name: v.name.trim(), phone: v.phone });
    toast.success("প্রোফাইল সেভ হয়েছে");
  };

  return (
    <form noValidate onSubmit={(e) => handleSubmit(onSubmit)(e)} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="name" label="আপনার নাম" icon={User} error={errors.name?.message}>
          <input id="name" autoComplete="name" placeholder="যেমন: রহিম উদ্দিন" aria-invalid={!!errors.name} className={inputClass(true)} {...register("name")} />
        </FormField>
        <FormField id="phone" label="মোবাইল নম্বর" icon={Phone} error={errors.phone?.message}>
          <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="যেমন: 01712345678" aria-invalid={!!errors.phone} className={inputClass(true)} {...register("phone")} />
        </FormField>
      </div>
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" variant="navy">
          <Save className="h-4 w-4" /> সেভ করুন
        </Button>
        {hasProfile && (
          <Button
            type="button"
            variant="ghost"
            className="text-rose-600 hover:bg-rose-50"
            onClick={() => {
              clear();
              toast.success("তথ্য মুছে ফেলা হয়েছে");
              onCleared();
            }}
          >
            <Trash2 className="h-4 w-4" /> তথ্য মুছে ফেলুন
          </Button>
        )}
      </div>
    </form>
  );
}

export function ProfileView() {
  const hydrated = useHydrated();
  const [formKey, setFormKey] = useState(0);
  return (
    <div className="space-y-5">
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-white p-5 ring-1 ring-navy/8 sm:p-7">
        {hydrated ? <ProfileForm key={formKey} onCleared={() => setFormKey((k) => k + 1)} /> : <Skeleton count={4} height={48} className="mb-3" borderRadius="0.75rem" />}
      </motion.section>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="flex gap-2.5 rounded-xl bg-sky/40 p-4 text-sm text-gray-600 ring-1 ring-sky"
      >
        <Info className="text-navy mt-0.5 h-4 w-4 shrink-0" />
        <span>
          এই তথ্য শুধু আপনার এই ডিভাইসে থাকে, আর চেকআউটে আপনা-আপনি বসে যায়। ডেলিভারির ঠিকানা রাখুন{" "}
          <Link href="/dashboard/addresses" className="text-cta inline-flex items-center gap-1 font-medium hover:underline">
            <MapPin className="h-3.5 w-3.5" /> ঠিকানা বইয়ে
          </Link>
          — বাসা, অফিস যত খুশি।
        </span>
      </motion.p>
    </div>
  );
}
