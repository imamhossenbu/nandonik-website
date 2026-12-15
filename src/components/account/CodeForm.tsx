"use client";

import { KeyRound, Loader2, Lock, MailCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import type { ActionResult } from "@/lib/action-result";
import { codeField, newPasswordField } from "@/lib/validation/account";
import { PasswordInput } from "./PasswordInput";

const WAIT_SECONDS = 60;

interface Props {
  email: string;
  /** Also asks for a new password (forgotten password). */
  withPassword?: boolean;
  submitLabel: string;
  onSubmit: (code: string, password: string) => Promise<ActionResult<unknown>>;
  onResend: () => Promise<ActionResult<unknown>>;
  onBack: () => void;
}

/** The "enter the code we emailed you" step. */
export function CodeForm({ email, withPassword = false, submitLabel, onSubmit, onResend, onBack }: Props) {
  const [schema] = useState(() => z.object({ code: codeField, password: withPassword ? newPasswordField : z.string() }));
  const { register, handleSubmit, formState, setError } = useForm({ resolver: zodResolver(schema), defaultValues: { code: "", password: "" } });
  const { errors, isSubmitting } = formState;
  const [wait, setWait] = useState(WAIT_SECONDS);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = async (v: { code: string; password: string }) => {
    const r = await onSubmit(v.code, v.password);
    if (!r.ok) setError(r.fields?.password ? "password" : "code", { message: r.error });
  };

  const resend = async () => {
    setResending(true);
    const r = await onResend();
    setResending(false);
    if (!r.ok) return void toast.error(r.error);
    toast.success("নতুন কোড পাঠানো হয়েছে");
    setWait(WAIT_SECONDS);
  };

  return (
    <form noValidate className="space-y-5" onSubmit={(e) => handleSubmit(submit)(e)}>
      <div className="bg-sky/40 flex items-start gap-3 rounded-xl p-4">
        <MailCheck className="text-gold mt-0.5 h-5 w-5 shrink-0" />
        <p className="text-navy min-w-0 text-sm">
          কোড পাঠানো হয়েছে: <strong className="break-all">{email}</strong>
          <span className="mt-0.5 block text-gray-600">ইমেইল না পেলে Spam ফোল্ডারও দেখুন।</span>
        </p>
      </div>
      <FormField id="code" label="ইমেইলের কোড" icon={KeyRound} error={errors.code?.message}>
        <input
          id="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={12}
          placeholder="••••••"
          aria-invalid={!!errors.code}
          className={inputClass(true, "font-latin text-xl font-semibold tracking-[0.35em]")}
          {...register("code")}
        />
      </FormField>
      {withPassword && (
        <FormField id="new-password" label="নতুন পাসওয়ার্ড" icon={Lock} error={errors.password?.message}>
          <PasswordInput id="new-password" autoComplete="new-password" placeholder="কমপক্ষে 8 অক্ষর" invalid={!!errors.password} {...register("password")} />
        </FormField>
      )}
      <Button type="submit" variant="navy" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
        {submitLabel}
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <button type="button" onClick={onBack} className="hover:text-navy text-gray-600 underline-offset-2 hover:underline">
          ইমেইল বদলান
        </button>
        <button type="button" onClick={resend} disabled={wait > 0 || resending} className="text-gold hover:text-navy font-semibold disabled:text-gray-500">
          {wait > 0 ? `নতুন কোড ${wait} সেকেন্ড পর` : "নতুন কোড পাঠান"}
        </button>
      </div>
    </form>
  );
}
