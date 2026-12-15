import { DEFAULTS, type SiteContent } from "@/lib/content/defaults";
import { ContentIcon } from "./ContentIcon";

export function TrustRow({ points = DEFAULTS.trust.points }: { points?: SiteContent["trust"]["points"] }) {
  return (
    <div className="bg-surface grid grid-cols-2 gap-x-4 gap-y-6 rounded-2xl px-5 py-6 sm:px-8 lg:grid-cols-4">
      {points.map(({ icon, title, text }) => (
        <div key={title} className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
          <ContentIcon name={icon} className="text-ink h-7 w-7 shrink-0" strokeWidth={1.5} />
          <div>
            <p className="text-ink text-[15px] font-semibold">{title}</p>
            <p className="text-muted text-[13px] sm:text-sm">{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
