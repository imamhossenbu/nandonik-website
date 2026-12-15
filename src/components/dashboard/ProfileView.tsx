"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, Camera, Info, KeyRound, Loader2, Lock, Mail, MapPin, Phone, Save, Trash2, User, UserRound } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import Skeleton from "react-loading-skeleton";
import { PasswordInput } from "@/components/account/PasswordInput";
import { BirthDatePicker } from "@/components/ui/BirthDatePicker";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { saveAvatar, saveProfile } from "@/lib/actions/account";
import { changePassword } from "@/lib/auth/actions";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { cn } from "@/lib/utils/cn";
import { resizeImage } from "@/lib/utils/image";
import { passwordSchema, profileSchema, type PasswordValues, type ProfileInput, type ProfileValues } from "@/lib/validation/profile";
import { useProfileStore } from "@/store/profile";
import { useSessionStore } from "@/store/session";

const card = "rounded-2xl bg-white p-5 ring-1 ring-black/5 sm:p-7";
const OFFLINE = "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন";
const MAX_BYTES = 5 * 1024 * 1024;
const GENDERS = [
  { value: "male", label: "পুরুষ" },
  { value: "female", label: "নারী" },
  { value: "other", label: "বলতে চাই না" },
] as const;

function CardTitle({ icon: Icon, title, text }: { icon: React.ComponentType<{ className?: string }>; title: string; text?: string }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="bg-surface text-ink grid h-10 w-10 shrink-0 place-items-center rounded-xl"><Icon className="h-5 w-5" /></span>
      <div>
        <h2 className="text-ink text-lg font-semibold">{title}</h2>
        {text && <p className="text-muted text-sm">{text}</p>}
      </div>
    </div>
  );
}

function PhotoCard() {
  const avatar = useProfileStore((s) => s.avatar);
  const name = useProfileStore((s) => s.profile?.name);
  const setAvatar = useProfileStore((s) => s.setAvatar);
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const store = async (photo: Blob | null) => {
    const form = new FormData();
    if (photo) form.set("file", new File([photo], "avatar", { type: photo.type }));
    setBusy(true);
    const r = await saveAvatar(form).catch(() => ({ ok: false as const, error: OFFLINE }));
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setAvatar(r.data.url);
    toast.success(photo ? "প্রোফাইল ছবি আপডেট হয়েছে" : "ছবি সরানো হয়েছে");
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setError("JPG, PNG বা WebP ছবি দিন");
    if (file.size > MAX_BYTES) return setError("ছবিটি 5MB-এর চেয়ে ছোট হতে হবে");
    setError(null);
    setBusy(true);
    try {
      await store(await resizeImage(file, 256));
    } catch {
      setError("ছবিটি পড়া যায়নি, অন্য একটি দিন");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <section className={card}>
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="bg-surface relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full ring-4 ring-white shadow-soft">
          {avatar ? (
            <Image src={avatar} alt="প্রোফাইল ছবি" fill unoptimized sizes="96px" className="object-cover" />
          ) : name ? (
            <span className="text-ink text-3xl font-semibold">{name.charAt(0)}</span>
          ) : (
            <UserRound className="text-muted h-10 w-10" />
          )}
        </div>
        <div className="flex-1 text-center sm:text-left">
          <p className="text-ink font-semibold">প্রোফাইল ছবি</p>
          <p className="text-muted text-sm">JPG, PNG বা WebP · সর্বোচ্চ 5MB</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            <label htmlFor="avatar" className={cn("bg-ink inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white hover:bg-black", busy && "pointer-events-none opacity-60")}>
              <Camera className="h-4 w-4" /> {avatar ? "ছবি বদলান" : "ছবি আপলোড করুন"}
            </label>
            <input
              ref={input}
              id="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="প্রোফাইল ছবি"
              className="sr-only"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
            {avatar && (
              <Button type="button" variant="ghost" size="sm" className="text-rose-600 hover:bg-rose-50" disabled={busy} onClick={() => store(null)}>
                <Trash2 className="h-4 w-4" /> ছবি সরান
              </Button>
            )}
          </div>
          {error && <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p>}
        </div>
      </div>
    </section>
  );
}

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

function PasswordForm() {
  const { register, handleSubmit, formState, reset, setError } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current: "", next: "", confirm: "" },
  });
  const errors = formState.errors;

  const onSubmit = async (v: PasswordValues) => {
    const r = await changePassword({ current: v.current, next: v.next }).catch(() => ({ ok: false as const, error: OFFLINE, fields: undefined }));
    if (!r.ok) {
      if (r.fields?.current) setError("current", { message: r.fields.current });
      else if (r.fields?.next) setError("next", { message: r.fields.next });
      else toast.error(r.error);
      return;
    }
    toast.success("পাসওয়ার্ড বদলানো হয়েছে");
    reset();
  };

  return (
    <section className={card}>
      <CardTitle icon={KeyRound} title="পাসওয়ার্ড পরিবর্তন" text="কমপক্ষে 8 অক্ষর · অক্ষর আর সংখ্যা মিলিয়ে দিলে ভালো" />
      <form noValidate onSubmit={(e) => handleSubmit(onSubmit)(e)} className="space-y-4">
        <FormField id="pw-current" label="বর্তমান পাসওয়ার্ড" icon={Lock} error={errors.current?.message}>
          <PasswordInput id="pw-current" autoComplete="current-password" invalid={!!errors.current} {...register("current")} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="pw-next" label="নতুন পাসওয়ার্ড" icon={Lock} error={errors.next?.message}>
            <PasswordInput id="pw-next" autoComplete="new-password" invalid={!!errors.next} {...register("next")} />
          </FormField>
          <FormField id="pw-confirm" label="নতুন পাসওয়ার্ড আবার দিন" icon={Lock} error={errors.confirm?.message}>
            <PasswordInput id="pw-confirm" autoComplete="new-password" invalid={!!errors.confirm} {...register("confirm")} />
          </FormField>
        </div>
        <Button type="submit" variant="outline" disabled={formState.isSubmitting}>
          <KeyRound className="h-4 w-4" /> পাসওয়ার্ড বদলান
        </Button>
      </form>
    </section>
  );
}

export function ProfileView() {
  const hydrated = useHydrated();
  const known = useSessionStore((s) => s.status !== "unknown");
  if (!hydrated || !known) return <Skeleton count={4} height={64} className="mb-3" borderRadius="1rem" />;
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PhotoCard />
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
