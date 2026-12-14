import type { Metadata } from "next";
import { PageHero } from "@/components/info/PageHero";
import { TrackOrder } from "@/components/orders/TrackOrder";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "অর্ডার ট্র্যাক করুন — Nandonik" };

export default function TrackOrderPage() {
  return (
    <>
      <PageHero eyebrow="TRACK ORDER" title="অর্ডার ট্র্যাক করুন" intro="অর্ডার নম্বর আর যে মোবাইল নম্বরে অর্ডার করেছেন সেটি দিন — অর্ডার এখন কোন ধাপে আছে দেখে নিন।" />
      <Container className="max-w-5xl py-10 sm:py-14">
        <TrackOrder />
      </Container>
    </>
  );
}
