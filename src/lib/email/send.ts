import "server-only";
import nodemailer from "nodemailer";

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}

/** `keep` holds one connection open for many emails; close it afterwards. */
export function openMailer(keep = false) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) throw new Error("SMTP settings are missing");
  const port = Number(SMTP_PORT ?? 465);
  const options = {
    host: SMTP_HOST,
    port,
    // 587 and 25 start in plain text and upgrade (requireTLS); every other port is TLS from the start.
    secure: port !== 587 && port !== 25,
    requireTLS: true,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  };
  const transport = keep ? nodemailer.createTransport({ ...options, pool: true, maxConnections: 1 }) : nodemailer.createTransport(options);
  return {
    send: async (mail: Mail) => { await transport.sendMail({ from: { name: "নান্দনিক", address: SMTP_USER }, ...mail }); },
    close: () => transport.close(),
  };
}

export const sendMail = (mail: Mail): Promise<void> => openMailer().send(mail);
