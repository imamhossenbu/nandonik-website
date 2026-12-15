"use client";

import { Loader2 } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { useDialogFocus } from "@/lib/hooks/useDialogFocus";

interface Props {
  title: string;
  confirmLabel: string;
  busy?: boolean;
  /** Something in the dialog is still missing. */
  blocked?: boolean;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children?: React.ReactNode;
}

/** Asks before something that cannot be undone. Mount it only while it is open. */
export function ConfirmDialog({ title, confirmLabel, busy, blocked, danger, onConfirm, onClose, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  useDialogFocus(true, box, onClose);
  return (
    <div className="fixed inset-0 z-[60] grid place-items-end sm:place-items-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="relative max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-pop outline-none sm:max-w-md sm:rounded-2xl sm:p-6">
        <h2 className="text-ink text-lg font-bold">{title}</h2>
        <div className="text-muted mt-2 text-sm">{children}</div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={busy}>না, থাক</Button>
          <Button variant="cta" onClick={onConfirm} disabled={busy || blocked} className={danger ? "bg-rose-600 hover:bg-rose-700" : undefined}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
