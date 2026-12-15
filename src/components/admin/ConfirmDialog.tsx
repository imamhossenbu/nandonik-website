"use client";

import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useRef } from "react";
import { createPortal } from "react-dom";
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

/** Asks before something that cannot be undone. Mount it only while it is open, inside <AnimatePresence> so it can leave. */
export function ConfirmDialog({ title, confirmLabel, busy, blocked, danger, onConfirm, onClose, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  useDialogFocus(true, box, onClose);
  // In the body, because an animated page part would otherwise hold a fixed box inside itself.
  return createPortal(
    <motion.div initial="off" animate="on" exit="off" className="fixed inset-0 z-[70] grid place-items-end sm:place-items-center">
      <motion.div variants={{ off: { opacity: 0 }, on: { opacity: 1 } }} transition={{ duration: 0.2 }} className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
      <motion.div
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        variants={{ off: { opacity: 0, y: 40, scale: 0.97 }, on: { opacity: 1, y: 0, scale: 1 } }}
        transition={{ type: "spring", stiffness: 420, damping: 36 }}
        className="relative max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-pop outline-none sm:max-w-lg sm:rounded-2xl sm:p-6"
      >
        <h2 className="text-ink text-lg font-bold">{title}</h2>
        <div className="text-muted mt-2 text-sm">{children}</div>
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>না, থাক</Button>
          <Button type="button" variant={danger ? "danger" : "cta"} onClick={onConfirm} disabled={busy || blocked}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {confirmLabel}
          </Button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
