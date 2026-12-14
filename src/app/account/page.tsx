import type { Metadata } from "next";
import { AuthForms } from "@/components/account/AuthForms";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "অ্যাকাউন্ট — Nandonik" };

export default function AccountPage() {
  return (
    <Container className="py-10">
      <h1 className="text-navy mb-6 text-center text-3xl font-bold">আমার অ্যাকাউন্ট</h1>
      <AuthForms />
    </Container>
  );
}
