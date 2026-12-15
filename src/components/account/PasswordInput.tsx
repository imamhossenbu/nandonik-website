"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { inputClass } from "@/components/ui/FormField";

export function PasswordInput({ id, invalid, ...props }: { id: string; invalid: boolean } & React.ComponentProps<"input">) {
  const [show, setShow] = useState(false);
  return (
    <>
      <input id={id} type={show ? "text" : "password"} aria-invalid={invalid} className={inputClass(true, "pr-12")} {...props} />
      <button
        type="button"
        aria-label={show ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
        onClick={() => setShow((s) => !s)}
        className="hover:text-navy absolute top-1/2 right-3 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-gray-500"
      >
        {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
      </button>
    </>
  );
}
