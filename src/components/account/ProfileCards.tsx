"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, KeyRound, Lock, Trash2, UserRound } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { saveAvatar } from "@/lib/actions/account";
import { changePassword } from "@/lib/auth/actions";
import { cn } from "@/lib/utils/cn";
import { resizeImage } from "@/lib/utils/image";
import { passwordSchema, type PasswordValues } from "@/lib/validation/profile";
import { PasswordInput } from "./PasswordInput";

/* The parts of a profile page that customers and the admin share. */

export const card = "rounded-2xl bg-white p-5 ring-1 ring-black/5 sm:p-7";
export const OFFLINE = "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন";
const MAX_BYTES = 5 * 1024 * 1024;

export function CardTitle({ icon: Icon, title, text }: { icon: React.ComponentType<{ className?: string }>; title: string; text?: string }) {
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

/** `onChange` gets the address of the stored picture, or null once it is removed. */
export function PhotoCard({ avatar, name, onChange }: { avatar: string | null; name?: string; onChange: (url: string | null) => void }) {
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
    onChange(r.data.url);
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

export function PasswordForm() {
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
