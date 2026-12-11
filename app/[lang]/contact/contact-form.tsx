"use client";

import { useActionState, useState } from "react";
import { site } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { sendContact, type ContactState } from "./actions";

const initial: ContactState = { status: "idle" };

// ラベルは欄の上に置く。補足は文字数の上限だけ（docs/rules/words.md）
export function ContactForm({ lang }: { lang: Language }) {
  const w = words[lang];
  const [state, action, pending] = useActionState(sendContact, initial);
  const [count, setCount] = useState(0);

  if (state.status === "sent") {
    return (
      <p className="form-done" role="status">
        {w.sent}
      </p>
    );
  }

  return (
    <form className="contact-form" action={action}>
      <div className="form-field">
        <label htmlFor="company">
          {w.company}
          <span className="form-mark">{w.optional}</span>
        </label>
        <input id="company" name="company" type="text" autoComplete="organization" maxLength={100} />
      </div>
      <div className="form-field">
        <label htmlFor="name">
          {w.yourName}
          <span className="form-mark">{w.required}</span>
        </label>
        <input id="name" name="name" type="text" autoComplete="name" maxLength={100} required />
      </div>
      <div className="form-field">
        <label htmlFor="email">
          {w.email}
          <span className="form-mark">{w.required}</span>
        </label>
        <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
      </div>
      <div className="form-field">
        <label htmlFor="message">
          {w.message}
          <span className="form-mark">{w.required}</span>
          <span className="form-mark" id="message-limit">
            {w.messageLimit}
          </span>
        </label>
        {/* 欄の中の薄い字（placeholder）にはしない。書き始めると消えて読めなくなる */}
        <p className="form-hint" id="message-hint">
          {w.messageHint}
        </p>
        <textarea
          id="message"
          name="message"
          rows={8}
          maxLength={5000}
          required
          aria-describedby="message-hint message-limit"
          onInput={(e) => setCount(e.currentTarget.value.length)}
        />
        {/* 上限は欄の説明で読み上げる。数は目で見る人のため */}
        <p className="form-count" aria-hidden="true">
          {count.toLocaleString("en-US")} / 5,000
        </p>
      </div>

      {/* 人には見えない欄。機械が埋めたら捨てる */}
      <div className="form-trap" aria-hidden="true">
        <label htmlFor="website">website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className="form-privacy">
        1営業日以内にお返事します。いただいた内容は、お返事と、問い合わせの記録にだけ使います。
      </p>

      {state.status === "invalid" || state.status === "failed" ? (
        <p className="form-error" role="alert">
          {state.status === "invalid" ? w.invalid : w.sendFailed}
          {state.status === "failed" ? (
            <>
              {" "}
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </>
          ) : null}
        </p>
      ) : null}

      <button className="button form-send" type="submit" disabled={pending}>
        <span>{pending ? w.sending : w.send}</span>
        <span className="arrow" aria-hidden="true">
          →
        </span>
      </button>
    </form>
  );
}
