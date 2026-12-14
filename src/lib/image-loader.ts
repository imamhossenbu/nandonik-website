import { asset } from "./asset";

/**
 * next/image loader for the static GitHub Pages build: there is no image server, so serve the
 * original file from /public (with the sub-folder prefix). The width is only a cache-buster hint.
 */
export default function staticLoader({ src, width }: { src: string; width: number }): string {
  if (!src.startsWith("/")) return src;
  return `${asset(src)}?w=${width}`;
}
