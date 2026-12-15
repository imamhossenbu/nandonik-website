import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { StoreShell } from "@/components/layout/StoreShell";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <StoreShell>
    <Container className="flex flex-col items-center py-20 text-center">
      <div className="bg-brand-gradient grid h-24 w-24 place-items-center rounded-full ring-1 ring-gold/30">
        <SearchX className="text-navy h-10 w-10" />
      </div>
      <p className="text-gold font-latin mt-6 text-6xl font-extrabold">404</p>
      <h1 className="text-navy mt-2 text-2xl font-bold">পেজটি খুঁজে পাওয়া যায়নি</h1>
      <p className="mt-2 text-gray-600">লিংকটি ভুল অথবা পেজটি সরিয়ে ফেলা হয়েছে।</p>
      <ButtonLink href="/" variant="cta" size="lg" className="mt-6">হোমে ফিরে যান</ButtonLink>
    </Container>
    </StoreShell>
  );
}
