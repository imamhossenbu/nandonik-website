"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

export const PrintButton = () => <Button variant="cta" onClick={() => window.print()}><Printer className="h-4 w-4" /> প্রিন্ট করুন</Button>;
