"use client";

import { MailCheck, MailOpen } from "lucide-react";
import { markRead } from "@/lib/admin/actions/messages";
import { useAction } from "@/lib/hooks/useAction";

export function ReadToggle({ id, isRead }: { id: string; isRead: boolean }) {
  const { run, busy } = useAction();
  return (
    <button type="button" disabled={busy} onClick={() => run(() => markRead(id, !isRead))} className="text-muted hover:text-ink hover:bg-surface flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm disabled:opacity-50">
      {isRead ? <><MailOpen className="h-4 w-4" /> না-পড়া করুন</> : <><MailCheck className="h-4 w-4" /> পড়া হয়েছে</>}
    </button>
  );
}
