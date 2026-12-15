"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { fieldCls } from "@/components/ui/FormField";
import { saveNote } from "@/lib/admin/actions/orders";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";

export function OrderNote({ id, note }: { id: string; note: string }) {
  const { run, busy } = useAction();
  const [text, setText] = useState(note);
  return (
    <div>
      <textarea aria-label="নিজের নোট" rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} placeholder="যেমন: বিকেলে আবার ফোন দিতে বলেছেন" className={cn(fieldCls, "resize-none pl-4")} />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-muted text-xs">ক্রেতা এটি দেখতে পান না</p>
        <Button size="sm" variant="outline" disabled={busy || text.trim() === note} onClick={() => run(() => saveNote(id, text), "নোট সেভ হয়েছে")}>সেভ করুন</Button>
      </div>
    </div>
  );
}
