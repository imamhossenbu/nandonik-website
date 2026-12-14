import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/info/ContactForm";
import { Faq } from "@/components/info/Faq";
import { PageHero } from "@/components/info/PageHero";
import { RevealStack } from "@/components/ui/RevealStack";
import { Container } from "@/components/ui/Container";
import { FacebookIcon, MessengerIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { STORE } from "@/config/store";
import { socialLinks } from "@/lib/social";

export const metadata: Metadata = { title: "যোগাযোগ — নান্দনিক" };

const FAQ = [
  {
    q: "অর্ডার করার পর কতদিনে পাব?",
    a: "ঢাকার ভেতরে 1–2 দিন এবং ঢাকার বাইরে 2–4 দিনের মধ্যে ডেলিভারি দেওয়া হয়।",
  },
  {
    q: "ডেলিভারি চার্জ কত?",
    a: `ঢাকার ভেতরে ৳${STORE.deliveryCharge.inside_dhaka} এবং ঢাকার বাইরে ৳${STORE.deliveryCharge.outside_dhaka}।`,
  },
  {
    q: "অগ্রিম টাকা দিতে হবে?",
    a: "না। সারা দেশে ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে, দেখে তারপর টাকা দিন।",
  },
  {
    q: "অর্ডার বাতিল বা পরিবর্তন করা যাবে?",
    a: "পণ্য পাঠানোর আগে ফোন বা মেসেজে জানালে অর্ডার বাতিল বা পরিবর্তন করা যাবে।",
  },
];

export default function ContactPage() {
  const social = socialLinks();
  const wa = social.whatsapp() ?? undefined;
  const cards = [
    {
      icon: Phone,
      label: "ফোন করুন",
      value: STORE.phone,
      href: `tel:${STORE.phone}`,
    },
    { icon: WhatsAppIcon, label: "WhatsApp", value: STORE.social.whatsapp, href: wa },
    ...(social.messenger ? [{ icon: MessengerIcon, label: "Messenger", value: "ফেসবুক পেজে মেসেজ দিন", href: social.messenger }] : []),
    ...(social.facebook ? [{ icon: FacebookIcon, label: "Facebook পেজ", value: "নতুন পণ্য আর অফারের খবর", href: social.facebook }] : []),
    {
      icon: Mail,
      label: "ইমেইল",
      value: STORE.email,
      href: `mailto:${STORE.email}`,
    },
    { icon: MapPin, label: "ঠিকানা", value: STORE.address },
  ];

  return (
    <>
      <PageHero
        eyebrow="CONTACT US"
        title="যোগাযোগ"
        intro="অর্ডার, ডেলিভারি বা পণ্য নিয়ে যেকোনো প্রশ্নে আমরা আছি। ফোন করুন, মেসেজ দিন বা নিচের ফর্মটি পূরণ করুন।"
      />

      <Container className="py-14 sm:py-16">
        <RevealStack className="space-y-16">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {cards.map(({ icon: Icon, label, value, href }) => {
                  const body = (
                    <>
                      <span className="bg-brand-gradient text-navy mb-3 grid h-11 w-11 place-items-center rounded-xl ring-1 ring-gold/30">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-navy block font-semibold">
                        {label}
                      </span>
                      <span className="mt-0.5 block text-sm break-all text-gray-600">
                        {value}
                      </span>
                    </>
                  );
                  const cls =
                    "block rounded-2xl bg-white p-5 ring-1 ring-navy/8 transition";
                  return href ? (
                    <a
                      key={label}
                      href={href}
                      className={`${cls} hover:-translate-y-0.5 hover:ring-gold/40`}
                      {...(href.startsWith("http")
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                    >
                      {body}
                    </a>
                  ) : (
                    <div key={label} className={cls}>
                      {body}
                    </div>
                  );
                })}
              </div>
              <div className="bg-navy flex items-center gap-4 rounded-2xl p-6 text-white">
                <Clock className="text-gold h-8 w-8 shrink-0" />
                <div>
                  <p className="font-semibold">সাপোর্টের সময়</p>
                  <p className="text-sm text-white/80">
                    প্রতিদিন সকাল 10টা – রাত 8টা
                  </p>
                </div>
              </div>
            </div>
            <ContactForm />
          </div>

          <Faq items={FAQ} />
        </RevealStack>
      </Container>
    </>
  );
}
