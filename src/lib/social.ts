import { STORE } from "@/config/store";
import { normalizePhone } from "@/lib/utils/phone";

interface SocialConfig {
  whatsapp: string;
  facebookPage: string;
}

/** Chat and social links built from the shop settings; anything left empty comes back null / false. */
export function socialLinks(cfg: SocialConfig = STORE.social, phone: string = STORE.phone) {
  const wa = cfg.whatsapp.trim() ? normalizePhone(cfg.whatsapp) : "";
  const page = cfg.facebookPage.trim();
  const tel = phone.trim() ? normalizePhone(phone) || phone.trim() : "";
  return {
    hasWhatsapp: wa !== "",
    /** WhatsApp chat link, optionally with a message already typed. */
    whatsapp: (text?: string) => (wa ? `https://wa.me/88${wa}${text ? `?text=${encodeURIComponent(text)}` : ""}` : null),
    messenger: page ? `https://m.me/${page}` : null,
    facebook: page ? `https://www.facebook.com/${page}` : null,
    call: tel ? `tel:${tel}` : null,
  };
}
