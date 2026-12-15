import type { NextConfig } from "next";

/**
 * `GITHUB_PAGES=1 next build` makes a static copy for GitHub Pages: plain files in `out/`,
 * served from /nandonik-website/. Cache Components and Partial Prefetching need a server,
 * so they are only on for the normal build.
 */
const pages = process.env.GITHUB_PAGES === "1";
const basePath = pages ? "/nandonik-website" : "";

// Product photos uploaded in the admin panel.
const supabaseHost = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://example.supabase.co").hostname;

const nextConfig: NextConfig = {
  cacheComponents: !pages,
  partialPrefetching: !pages,
  images: { remotePatterns: [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(pages && {
    output: "export",
    basePath,
    trailingSlash: true,
    images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
  }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
