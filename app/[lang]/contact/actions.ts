"use server";

import { site } from "@/lib/content";

export type ContactState = { status: "idle" | "sent" | "invalid" | "failed" };

const limits = { company: 100, name: 100, email: 254, message: 5000 } as const;

function field(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function sendContact(_: ContactState, form: FormData): Promise<ContactState> {
  if (field(form, "website")) return { status: "sent" };

  const company = field(form, "company");
  const name = field(form, "name");
  const email = field(form, "email");
  const message = field(form, "message");

  const valid =
    name !== "" &&
    message !== "" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    company.length <= limits.company &&
    name.length <= limits.name &&
    email.length <= limits.email &&
    message.length <= limits.message;
  if (!valid) return { status: "invalid" };

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;
  if (!key || !from) {
    console.error("お問い合わせを送れない：RESEND_API_KEY か CONTACT_FROM が無い");
    return { status: "failed" };
  }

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
  }).catch(() => null);

  if (!response?.ok) {
    console.error("お問い合わせを送れない：Resend が受け付けなかった", response?.status);
    return { status: "failed" };
  }
  return { status: "sent" };
}
