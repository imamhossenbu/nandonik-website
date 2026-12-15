"use client";

import { Toaster } from "react-hot-toast";
import { SkeletonTheme } from "react-loading-skeleton";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SkeletonTheme baseColor="#e6f1f7" highlightColor="#f8fbfd" borderRadius="0.75rem">
      {children}
      <Toaster
        position="top-center"
        containerClassName="print:hidden"
        toastOptions={{
          style: { background: "#1e3a5f", color: "#fff", borderRadius: "9999px", padding: "10px 18px", fontSize: "14px" },
          success: { iconTheme: { primary: "#c9a54c", secondary: "#fff" } },
          error: { iconTheme: { primary: "#f87171", secondary: "#fff" } },
        }}
      />
    </SkeletonTheme>
  );
}
