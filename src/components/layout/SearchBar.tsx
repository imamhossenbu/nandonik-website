import Form from "next/form";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function SearchBar({ className, autoFocus }: { className?: string; autoFocus?: boolean }) {
  return (
    <Form action="/search" role="search" className={cn("relative w-full", className)}>
      <input
        name="q"
        type="search"
        autoFocus={autoFocus}
        placeholder="পণ্য খুঁজুন… যেমন: আতর, ছাতা"
        aria-label="পণ্য খুঁজুন"
        className="focus:border-gold focus:ring-gold/30 h-11 w-full rounded-full border border-navy/10 bg-sky/30 pr-12 pl-5 text-sm text-navy placeholder:text-gray-400 focus:bg-white focus:ring-4 focus:outline-none"
      />
      <button
        type="submit"
        aria-label="খুঁজুন"
        className="bg-navy absolute top-1 right-1 grid h-9 w-9 place-items-center rounded-full text-white hover:bg-navy-dark"
      >
        <Search className="h-4 w-4" />
      </button>
    </Form>
  );
}
