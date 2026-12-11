"use server";

import { checkRateLimit } from "@vercel/firewall";
import { checkBotId } from "botid/server";
import { headers } from "next/headers";
import { contactFields, validateContact, type ContactErrors, type ContactValues } from "@/lib/contact";
import { site } from "@/lib/content";

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; errors: ContactErrors; values: ContactValues }
  | { status: "failed"; values: ContactValues };

function read(form: FormData): ContactValues {
  const entries = contactFields.map((field) => {
    const value = form.get(field);
    return [field, typeof value === "string" ? value.trim() : ""] as const;
  });
  return Object.fromEntries(entries) as ContactValues;
}

async function refused() {
  if (!process.env.NEXT_PUBLIC_VERCEL_ENV) return false;
  const verification = await checkBotId();
  if (verification.isBot) return true;
  const { rateLimited } = await checkRateLimit("contact-form", { headers: await headers(), timeout: 2000 }).catch(
    () => ({ rateLimited: false }),
  );
  return rateLimited;
}

export async function sendContact(_: ContactState, form: FormData): Promise<ContactState> {
  const trap = form.get("website");
  if (typeof trap === "string" && trap.trim() !== "") return { status: "sent" };

  const values = read(form);
  const errors = validateContact(values);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors, values };

  if (await refused()) return { status: "failed", values };

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;
  if (!key || !from) {
    console.error("お問い合わせを送れない：RESEND_API_KEY か CONTACT_FROM が無い");
    return { status: "failed", values };
  }

  const { company, name, email, message } = values;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [site.email],
      reply_to: email,
      subject: `お問い合わせ：${company || name}`,
      text: [`会社名：${company || "（なし）"}`, `お名前：${name}`, `メールアドレス：${email}`, "", message].join("\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);

  if (!response?.ok) {
    console.error("お問い合わせを送れない：Resend が受け付けなかった", response?.status);
    return { status: "failed", values };
  }
  return { status: "sent" };
}
