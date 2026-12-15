"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** Opens the print window, where the invoice can also be saved as a PDF under the order's number. */
export function PrintButton({ name }: { name: string }) {
  const print = () => {
    const title = document.title;
    document.title = name;
    window.addEventListener("afterprint", () => (document.title = title), { once: true });
    window.print();
  };
  return <Button variant="cta" onClick={print}><Download className="h-4 w-4" /> প্রিন্ট / PDF সেভ</Button>;
}
