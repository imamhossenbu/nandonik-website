import { useId } from "react";

/** useId() sanitised for use inside url(#…) references. */
export function useSvgId(prefix: string): (name: string) => string {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (name: string) => `${prefix}-${raw}-${name}`;
}
