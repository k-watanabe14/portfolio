"use client";

import { track } from "@vercel/analytics";
import { useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  contactFields,
  contactLimits,
  emptyContact,
  requiredFields,
  validateContact,
  validateField,
  type ContactError,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "@/lib/contact";
import { site } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { sendContact, type ContactState } from "./actions";
import ui from "../_components/site.module.css";
import styles from "./contact.module.css";

const initial: ContactState = { status: "idle" };

function read(form: HTMLFormElement): ContactValues {
  const data = new FormData(form);
  const entries = contactFields.map((field) => [field, String(data.get(field) ?? "")] as const);
  return Object.fromEntries(entries) as ContactValues;
}

function focusFirst(form: HTMLFormElement | null, found: ContactErrors) {
  const first = contactFields.find((field) => found[field]);
  if (first) form?.querySelector<HTMLElement>(`#${first}`)?.focus();
}

export type ContactTexts = {
  privacy: ReactNode;
  sentTitle: ReactNode;
  sentNote: ReactNode;
  next: ReactNode;
  sendFailedTitle: ReactNode;
  sendFailedNote: ReactNode;
  errorRequired: ReactNode;
  errorEmail: ReactNode;
  errorTooLong: Record<ContactField, ReactNode>;
};

export function ContactForm({ lang, texts }: { lang: Language; texts: ContactTexts }) {
  const w = words[lang];
  const [state, action, pending] = useActionState(sendContact, initial);
  const [seen, setSeen] = useState(state);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [count, setCount] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);

  const values = "values" in state ? state.values : emptyContact;

  if (seen !== state) {
    setSeen(state);
    setErrors(state.status === "invalid" ? state.errors : {});
    setCount(values.message.length);
  }

  useEffect(() => {
    if (state.status === "sent") {
      done.current?.focus();
      track("contact-sent");
    }
    if (state.status === "invalid") focusFirst(form.current, state.errors);
  }, [state]);

  function submit(event: FormEvent<HTMLFormElement>) {
    const found = validateContact(read(event.currentTarget));
    if (Object.keys(found).length === 0) return;
    event.preventDefault();
    setErrors(found);
    focusFirst(event.currentTarget, found);
  }

  function recheck(field: ContactField, value: string) {
    if (!errors[field]) return;
    setErrors({ ...errors, [field]: validateField(field, value) });
  }

  function message(error: ContactError, field: ContactField) {
    if (error === "required") return texts.errorRequired;
    if (error === "email") return texts.errorEmail;
    return texts.errorTooLong[field];
  }

  if (state.status === "sent") {
    return (
      <div className={styles.formDone}>
        <span className={styles.doneMark} aria-hidden="true">
          <svg viewBox="0 0 48 48">
            <path d="M12 25 L21 34 L37 15" />
          </svg>
        </span>
        <div role="status" tabIndex={-1} ref={done}>
          <p className={styles.doneTitle}>{texts.sentTitle}</p>
          <p className={styles.doneNote}>{texts.sentNote}</p>
        </div>
        <div className={styles.doneNext}>{texts.next}</div>
      </div>
    );
  }

  function field(name: ContactField, label: string, control: (props: FieldProps) => ReactNode, note?: string) {
    const error = errors[name];
    const described = [note, error ? `${name}-error` : null].filter(Boolean).join(" ");
    return (
      <div className={styles.formField}>
        <label htmlFor={name}>
          {label}
          <span className={styles.formMark}>{requiredFields.includes(name) ? w.required : w.optional}</span>
        </label>
        {control({
          id: name,
          name,
          defaultValue: values[name],
          maxLength: contactLimits[name],
          required: requiredFields.includes(name),
          "aria-invalid": error ? true : undefined,
          "aria-describedby": described || undefined,
          onInput: (event) => recheck(name, event.currentTarget.value),
        })}
        {error ? (
          <p className={styles.formError} id={`${name}-error`}>
            {message(error, name)}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form className={styles.contactForm} action={action} onSubmit={submit} noValidate ref={form}>
      {field("company", w.company, (props) => (
        <input {...props} type="text" autoComplete="organization" />
      ))}
      {field("name", w.yourName, (props) => (
        <input {...props} type="text" autoComplete="name" />
      ))}
      {field("email", w.email, (props) => (
        <input {...props} type="email" autoComplete="email" />
      ))}
      {field(
        "message",
        w.message,
        (props) => (
          <>
            <textarea
              {...props}
              rows={8}
              onInput={(event) => {
                props.onInput(event);
                setCount(event.currentTarget.value.length);
              }}
            />
            <p className={styles.formCount} id="message-count">
              <span aria-hidden="true">
                {count.toLocaleString("en-US")} / {contactLimits.message.toLocaleString("en-US")}
              </span>
              <span className="visually-hidden">{w.maxChars(contactLimits.message)}</span>
            </p>
          </>
        ),
        "message-count",
      )}

      <div className={styles.formTrap} aria-hidden="true">
        <label htmlFor="website">website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === "failed" ? (
        <div className={styles.formAlert} role="alert">
          <p className={styles.alertTitle}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v5.5M12 16.5v.01" />
            </svg>
            {texts.sendFailedTitle}
          </p>
          <p className={styles.alertNote}>{texts.sendFailedNote}</p>
          <a className={styles.alertMail} href={`mailto:${site.email}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6.5h16v11H4zM4.5 7l7.5 6 7.5-6" />
            </svg>
            {site.email}
          </a>
        </div>
      ) : null}

      <div className={styles.formFoot}>
        <p className={styles.formPrivacy}>{texts.privacy}</p>
        <button className={`${ui.button} ${styles.formSend}`} type="submit" disabled={pending}>
          <span>{pending ? w.sending : w.send}</span>
          <span className={`${styles.arrow} ${ui.arrow}`} aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </form>
  );
}

type FieldProps = {
  id: ContactField;
  name: ContactField;
  defaultValue: string;
  maxLength: number;
  required: boolean;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
  onInput: (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
};
