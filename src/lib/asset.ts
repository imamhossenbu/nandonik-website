/** Prefix for files in /public when the site is served from a sub-folder (GitHub Pages). Empty otherwise. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** `/brand/mark.png` → `/nandonik-website/brand/mark.png` on GitHub Pages. */
export function asset(path: string): string {
  return path.startsWith("/") && !path.startsWith("//") ? `${BASE_PATH}${path}` : path;
}
