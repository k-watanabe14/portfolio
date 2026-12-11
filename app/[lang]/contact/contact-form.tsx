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

export function ContactForm({ lang }: { lang: Language }) {
  const w = words[lang];
  const [state, action, pending] = useActionState(sendContact, initial);
  const [seen, setSeen] = useState(state);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [count, setCount] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLParagraphElement>(null);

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
    if (error === "required") return w.errorRequired;
    if (error === "email") return w.errorEmail;
    return w.errorTooLong(contactLimits[field]);
  }

  if (state.status === "sent") {
    return (
      <p className="form-done" role="status" tabIndex={-1} ref={done}>
        {w.sent}
      </p>
    );
  }

  function field(name: ContactField, label: string, control: (props: FieldProps) => ReactNode, extra?: ReactNode) {
    const error = errors[name];
    const described = [extra ? `${name}-hint` : null, error ? `${name}-error` : null].filter(Boolean).join(" ");
    return (
      <div className="form-field">
        <label htmlFor={name}>
          {label}
          <span className="form-mark">{requiredFields.includes(name) ? w.required : w.optional}</span>
        </label>
        {extra}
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
          <p className="form-error" id={`${name}-error`}>
            {message(error, name)}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form className="contact-form" action={action} onSubmit={submit} noValidate ref={form}>
      {field("company", w.company, (props) => <input {...props} type="text" autoComplete="organization" />)}
      {field("name", w.yourName, (props) => <input {...props} type="text" autoComplete="name" />)}
      {field("email", w.email, (props) => <input {...props} type="email" autoComplete="email" />)}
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
            <p className="form-count" aria-hidden="true">
              {count.toLocaleString("en-US")} / {contactLimits.message.toLocaleString("en-US")}
            </p>
          </>
        ),
        <p className="form-hint" id="message-hint">
          {w.messageHint} {w.maxChars(contactLimits.message)}
        </p>,
      )}

      <div className="form-trap" aria-hidden="true">
        <label htmlFor="website">website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className="form-privacy">{w.privacy}</p>

      {state.status === "failed" ? (
        <p className="form-error" role="alert">
          {w.sendFailed} <a href={`mailto:${site.email}`}>{site.email}</a>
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
