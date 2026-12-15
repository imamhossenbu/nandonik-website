import type { Order } from "@/types";
import type { Mail } from "./send";

const FONT = "'Anek Bangla','Noto Sans Bengali','Hind Siliguri',-apple-system,'Segoe UI',Roboto,Arial,sans-serif";

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Shared frame. Tables and inline styles only: Gmail and Outlook drop most other CSS. */
export function layout({ preview, title, body, footer = "এই ইমেইল নান্দনিক থেকে নিজে নিজে পাঠানো হয়েছে।" }: { preview: string; title: string; body: string; footer?: string }) {
  return `<!doctype html>
<html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#f3f6f9;font-family:${FONT};color:#1e3a5f">
<div style="display:none;max-height:0;overflow:hidden">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f6f9"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td align="center" style="background:#1e3a5f;padding:24px 24px 20px">
<div style="font-size:28px;line-height:1.3;font-weight:700;color:#ffffff">নান্দনিক</div>
<div style="font-size:13px;line-height:1.5;color:#e3c987">সব দরকারি পণ্য এক ঠিকানায়</div>
</td></tr>
<tr><td style="background:#c9a54c;height:3px;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:32px 28px 28px">
<h1 style="margin:0 0 10px;font-size:22px;line-height:1.4;font-weight:700;color:#1e3a5f">${title}</h1>
${body}
</td></tr></table>
<p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:#6b7a8c">${footer}</p>
</td></tr></table></body></html>`;
}

const p = (text: string, color = "#44546a") => `<p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:${color}">${text}</p>`;

/** `user-select:all` makes one tap select the whole code. Email apps allow no scripts, so there is no copy button. */
const codeBox = (code: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 20px"><tr>
<td align="center" style="background:#faf6ea;border:2px dashed #c9a54c;border-radius:12px;padding:20px 12px">
<div style="font-size:13px;line-height:1.5;color:#7a6528;margin-bottom:6px">আপনার কোড</div>
<div style="font-family:'SF Mono',Menlo,Consolas,'Courier New',monospace;font-size:38px;line-height:1.2;font-weight:700;letter-spacing:6px;color:#1e3a5f;-webkit-user-select:all;user-select:all">${code}</div>
<div style="font-size:12px;line-height:1.5;color:#7a6528;margin-top:8px">কোডে চাপ দিয়ে ধরে কপি করুন</div>
</td></tr></table>`;

const WARNING = "কোডটি কাউকে দেবেন না। নান্দনিক কখনো ফোন করে কোড চায় না।";
const VALID = "কোডটি 1 ঘণ্টা পর্যন্ত কাজ করবে।";

function codeMail(to: string, code: string, title: string, intro: string, ignore: string): Mail {
  return {
    to,
    // The code comes first so it shows in the phone's notification.
    subject: `${code} — ${title}`,
    text: `${title}\n\n${intro}\n\n${code}\n\n${VALID}\n${WARNING}\n${ignore}`,
    html: layout({ preview: `আপনার কোড ${code}`, title, body: p(intro) + codeBox(code) + p(VALID) + p(WARNING) + p(ignore, "#6b7a8c") }),
  };
}

export const signupCodeMail = (to: string, code: string) =>
  codeMail(to, code, "ইমেইল নিশ্চিত করুন", "নান্দনিকে স্বাগতম! অ্যাকাউন্ট চালু করতে নিচের কোডটি ওয়েবসাইটে লিখুন।", "আপনি অ্যাকাউন্ট না খুলে থাকলে এই ইমেইল উপেক্ষা করুন।");

export const resetCodeMail = (to: string, code: string) =>
  codeMail(to, code, "পাসওয়ার্ড রিসেট", "নতুন পাসওয়ার্ড দিতে নিচের কোডটি ওয়েবসাইটে লিখুন।", "আপনি পাসওয়ার্ড বদলাতে না চাইলে এই ইমেইল উপেক্ষা করুন, আগের পাসওয়ার্ডই থাকবে।");

export const emailChangeMail = (to: string, code: string) =>
  codeMail(to, code, "নতুন ইমেইল নিশ্চিত করুন", "নান্দনিকের অ্যাডমিন অ্যাকাউন্টে এই ইমেইল বসাতে নিচের কোডটি অ্যাডমিন প্যানেলে লিখুন।", "আপনি ইমেইল বদলাতে না চাইলে এই ইমেইল উপেক্ষা করুন, কিছুই বদলাবে না।");

export function existingAccountMail(to: string): Mail {
  const title = "আপনার অ্যাকাউন্ট আগেই আছে";
  const text = "এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে, তাই নতুন করে খুলতে হবে না। ওয়েবসাইটে লগইন করুন। পাসওয়ার্ড মনে না থাকলে “পাসওয়ার্ড ভুলে গেছেন?” চাপুন।";
  const ignore = "আপনি চেষ্টা না করে থাকলে কিছু করতে হবে না, আপনার অ্যাকাউন্ট নিরাপদ আছে।";
  return { to, subject: title, text: `${title}\n\n${text}\n\n${ignore}`, html: layout({ preview: text, title, body: p(text) + p(ignore, "#6b7a8c") }) };
}

const money = (n: number) => `৳${n.toLocaleString("en-IN")}`;

/** Tells the owner about a new order. Everything the customer typed is escaped. */
export function newOrderMail(to: string, o: Order): Mail {
  const title = "নতুন অর্ডার এসেছে";
  const where = [o.address, o.upazila, o.district].filter(Boolean).join(", ");
  const lines = o.items.map((i) => ({ name: i.name + (i.variantLabel ? ` (${i.variantLabel})` : ""), qty: i.qty, sum: money(i.price * i.qty) }));
  const row = (a: string, b: string, strong = false) =>
    `<tr><td style="padding:8px 0;font-size:15px;line-height:1.5;border-bottom:1px solid #edf1f5;${strong ? "font-weight:700;" : ""}">${a}</td><td align="right" style="padding:8px 0 8px 12px;font-size:15px;white-space:nowrap;border-bottom:1px solid #edf1f5;${strong ? "font-weight:700;" : ""}">${b}</td></tr>`;
  const body =
    p(`<strong style="font-size:18px;color:#1e3a5f">${escapeHtml(o.orderNumber)}</strong>`) +
    p(`${escapeHtml(o.customerName)}<br><a href="tel:${escapeHtml(o.phone)}" style="color:#1e3a5f;font-weight:700">${escapeHtml(o.phone)}</a><br>${escapeHtml(where)}${o.note ? `<br>নোট: ${escapeHtml(o.note)}` : ""}`) +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;color:#1e3a5f">${lines.map((l) => row(`${escapeHtml(l.name)} × ${l.qty}`, l.sum)).join("")}${row("ডেলিভারি", money(o.deliveryCharge))}${row("মোট", money(o.total), true)}</table>` +
    p("অ্যাডমিন প্যানেল থেকে অর্ডারটি কনফার্ম করুন।", "#6b7a8c");
  return {
    to,
    subject: `${o.orderNumber} · ${money(o.total)} — ${title}`,
    text: `${title}: ${o.orderNumber}\n\n${o.customerName}\n${o.phone}\n${where}\n${o.note ? `নোট: ${o.note}\n` : ""}\n${lines.map((l) => `${l.name} × ${l.qty} = ${l.sum}`).join("\n")}\nডেলিভারি: ${money(o.deliveryCharge)}\nমোট: ${money(o.total)}`,
    html: layout({ preview: `${escapeHtml(o.customerName)} · ${money(o.total)}`, title, body }),
  };
}

/** Sent once, when the shop marks the order as delivered. Each product leads to its own review form. */
export function reviewRequestMail(to: string, o: { customerName: string; orderNumber: string }, products: { name: string; url: string }[]): Mail {
  const title = "পণ্য কেমন লাগল?";
  const intro = `${o.customerName}, আপনার অর্ডার ${o.orderNumber} ডেলিভারি হয়েছে। কেনার জন্য ধন্যবাদ! এক মিনিটে আপনার মতামত লিখলে অন্য ক্রেতাদের বাছতে সুবিধা হবে।`;
  const help = "পণ্যে কোনো সমস্যা থাকলে ওয়েবসাইটের যোগাযোগ পাতা থেকে জানান, আমরা দেখব।";
  const row = (x: { name: string; url: string }) =>
    `<tr><td style="padding:12px 0;font-size:15px;line-height:1.5;border-bottom:1px solid #edf1f5">${escapeHtml(x.name)}</td><td align="right" style="padding:12px 0 12px 12px;border-bottom:1px solid #edf1f5"><a href="${escapeHtml(x.url)}" style="display:inline-block;background:#1e3a5f;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:9px 16px;border-radius:10px;white-space:nowrap">রিভিউ লিখুন</a></td></tr>`;
  return {
    to,
    subject: `${title} — অর্ডার ${o.orderNumber}`,
    text: `${title}\n\n${intro}\n\n${products.map((x) => `${x.name}\n${x.url}`).join("\n\n")}\n\n${help}`,
    html: layout({ preview: "এক মিনিটে আপনার মতামত লিখুন", title, body: p(escapeHtml(intro)) + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;color:#1e3a5f">${products.map(row).join("")}</table>` + p(help, "#6b7a8c") }),
  };
}

export interface MailProduct {
  name: string;
  slug: string;
  image: string;
  price: number;
  oldPrice?: number;
  /** Sizes cost different amounts; this is the lowest. */
  from?: boolean;
}

/** Links that were typed become links; everything else stays plain text. */
const linked = (text: string) => escapeHtml(text).replace(/https?:\/\/[^\s<]+[^\s<.,!?;:)।]/g, (url) => `<a href="${url}" style="color:#1e3a5f;font-weight:700">${url}</a>`);

/** What the owner wrote to the newsletter list. `site` is empty only in the preview. */
export function newsletterMail(to: string, letter: { subject: string; body: string }, products: MailProduct[], site: string, leaveUrl: string): Mail {
  const paragraphs = letter.body.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const cell = (x: MailProduct, i: number) => {
    const url = escapeHtml(`${site}/product/${x.slug}`);
    const src = escapeHtml(/^https?:/.test(x.image) ? x.image : site + x.image);
    const price = `${x.from ? "শুরু " : ""}<strong style="color:#1e3a5f;font-size:16px">${money(x.price)}</strong>${x.oldPrice ? ` <s style="color:#8a97a6;font-size:13px">${money(x.oldPrice)}</s>` : ""}`;
    return `<td width="50%" valign="top" style="padding:6px ${i ? "0 6px 6px" : "6px 6px 0"}"><a href="${url}" style="text-decoration:none;color:#1e3a5f"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #edf1f5;border-radius:12px;overflow:hidden">${
      // Email apps cannot show SVG pictures.
      x.image && !/\.svg$/i.test(x.image) ? `<tr><td><img src="${src}" width="200" alt="${escapeHtml(x.name)}" style="display:block;width:100%;height:170px;object-fit:cover;border:0"></td></tr>` : ""
    }<tr><td style="padding:12px;font-size:14px;line-height:1.5">${escapeHtml(x.name)}<br>${price}</td></tr></table></a></td>`;
  };
  const rows = Array.from({ length: Math.ceil(products.length / 2) }, (_, i) => products.slice(i * 2, i * 2 + 2));
  const shop = `${site}/shop`;
  const body =
    paragraphs.map((x) => p(linked(x).replace(/\n/g, "<br>"))).join("") +
    (rows.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;table-layout:fixed">${rows.map((r) => `<tr>${r.map(cell).join("")}${r.length === 1 ? '<td width="50%"></td>' : ""}</tr>`).join("")}</table>` : "") +
    `<p style="margin:12px 0 0;text-align:center"><a href="${escapeHtml(shop)}" style="display:inline-block;background:#1e3a5f;color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;padding:13px 28px;border-radius:12px">দোকান দেখুন</a></p>`;
  const why = "আপনি নান্দনিকের ওয়েবসাইটে খবর পেতে ইমেইল দিয়েছিলেন।";
  return {
    to,
    subject: letter.subject,
    text: `${paragraphs.join("\n\n")}\n\n${products.map((x) => `${x.name}: ${money(x.price)}\n${site}/product/${x.slug}`).join("\n\n")}${products.length ? "\n\n" : ""}দোকান: ${shop}\n\n${why}\nআর ইমেইল চাই না: ${leaveUrl}`,
    html: layout({ preview: escapeHtml(paragraphs[0]?.slice(0, 120) ?? ""), title: escapeHtml(letter.subject), body, footer: `${why}<br><a href="${escapeHtml(leaveUrl)}" style="color:#6b7a8c;text-decoration:underline">আর ইমেইল চাই না</a>` }),
  };
}
