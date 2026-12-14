"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { isValidBdPhone } from "@/lib/utils/phone";

const loginSchema = z.object({
  phone: z.string().refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে 6 অক্ষরের"),
});
const registerSchema = loginSchema.extend({ name: z.string().trim().min(3, "নাম লিখুন") });
type RegisterValues = z.infer<typeof registerSchema>;

const inputCls = "w-full rounded-xl border border-navy/15 px-4 py-3 text-navy focus:border-gold focus:ring-4 focus:ring-gold/20 focus:outline-none";

export function AuthForms() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const isRegister = tab === "register";
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterValues>({
    resolver: zodResolver(isRegister ? registerSchema : (loginSchema as unknown as typeof registerSchema)),
  });

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-6 ring-1 ring-navy/10 sm:p-8">
      <div role="tablist" className="mb-6 grid grid-cols-2 rounded-full bg-sky/50 p-1">
        {(["login", "register"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn("rounded-full py-2.5 text-sm font-semibold transition", tab === t ? "bg-navy text-white shadow" : "text-navy")}
          >
            {t === "login" ? "লগইন" : "রেজিস্টার"}
          </button>
        ))}
      </div>
      <form key={tab} noValidate className="space-y-4" onSubmit={handleSubmit(() => toast("শীঘ্রই আসছে", { icon: "⏳" }))}>
        {isRegister && (
          <div>
            <label htmlFor="name" className="text-navy mb-1.5 block text-sm font-semibold">নাম</label>
            <input id="name" className={inputCls} {...register("name")} />
            {errors.name && <p className="mt-1 text-sm text-rose-600">{errors.name.message}</p>}
          </div>
        )}
        <div>
          <label htmlFor="phone" className="text-navy mb-1.5 block text-sm font-semibold">মোবাইল নম্বর</label>
          <input id="phone" type="tel" placeholder="01XXXXXXXXX" className={inputCls} {...register("phone")} />
          {errors.phone && <p className="mt-1 text-sm text-rose-600">{errors.phone.message}</p>}
        </div>
        <div>
          <label htmlFor="password" className="text-navy mb-1.5 block text-sm font-semibold">পাসওয়ার্ড</label>
          <input id="password" type="password" className={inputCls} {...register("password")} />
          {errors.password && <p className="mt-1 text-sm text-rose-600">{errors.password.message}</p>}
        </div>
        <Button type="submit" variant="navy" size="lg" className="w-full">{isRegister ? "অ্যাকাউন্ট খুলুন" : "লগইন করুন"}</Button>
      </form>
      <p className="mt-5 rounded-xl bg-cream px-4 py-3 text-center text-sm text-gray-600 ring-1 ring-gold/20">
        অর্ডার করতে অ্যাকাউন্ট লাগে না — শুধু নাম, ফোন আর ঠিকানা দিলেই হবে।
      </p>
    </div>
  );
}
