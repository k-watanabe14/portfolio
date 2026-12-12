"use server";

import { checkRateLimit } from "@vercel/firewall";
import { checkBotId } from "botid/server";
import { headers } from "next/headers";
import {
  contactFields,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "@/lib/contact";
import { site } from "@/lib/content";

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; errors: ContactErrors; values: ContactValues }
  | { status: "failed"; values: ContactValues };

// 1行で書く欄の制御文字（改行・タブなど）は空白にする。件名とメールの頭に入るので、行を割らせない
const control = /[\u0000-\u001f\u007f]+/g;
const oneLine: readonly ContactField[] = ["company", "name"];

function read(form: FormData): ContactValues {
  const entries = contactFields.map((field) => {
    const raw = form.get(field);
    const value = typeof raw === "string" ? raw : "";
    return [field, (oneLine.includes(field) ? value.replace(control, " ") : value).trim()] as const;
  });
  return Object.fromEntries(entries) as ContactValues;
}

// ボットの確かめが失敗したら送らない。送りすぎの確かめが失敗したら、問い合わせを落とさないよう通し、記録だけ残す
async function refused() {
  if (!process.env.NEXT_PUBLIC_VERCEL_ENV) return false;
  try {
    const verification = await checkBotId();
    if (verification.isBot) return true;
  } catch (error) {
    console.error("お問い合わせを止めた：ボットの確かめが失敗した", error);
    return true;
  }
  const { rateLimited } = await checkRateLimit("contact-form", { headers: await headers(), timeout: 2000 }).catch(
    (error: unknown) => {
      console.warn("お問い合わせを通した：送りすぎの確かめが失敗した", error);
      return { rateLimited: false };
    },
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
