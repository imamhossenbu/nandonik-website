import type { LucideIcon } from "lucide-react";
import { ButtonLink } from "./Button";

interface Props {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}

export function EmptyState({ icon: Icon, title, description, actionHref, actionLabel }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="bg-brand-gradient grid h-20 w-20 place-items-center rounded-full ring-1 ring-gold/30">
        <Icon className="text-navy h-9 w-9" strokeWidth={1.6} />
      </div>
      <h3 className="text-navy text-lg font-semibold">{title}</h3>
      {description && <p className="max-w-sm text-sm text-gray-600">{description}</p>}
      {actionHref && actionLabel && (
        <ButtonLink href={actionHref} variant="cta" className="mt-2">
          {actionLabel}
        </ButtonLink>
      )}
    </div>
  );
}
