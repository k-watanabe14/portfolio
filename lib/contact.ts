export const contactFields = ["company", "name", "email", "message"] as const;

export type ContactField = (typeof contactFields)[number];
export type ContactValues = Record<ContactField, string>;
export type ContactError = "required" | "tooLong" | "email";
export type ContactErrors = Partial<Record<ContactField, ContactError>>;

export const contactLimits: Record<ContactField, number> = {
  company: 100,
  name: 100,
  email: 254,
  message: 5000,
};

export const requiredFields: readonly ContactField[] = ["name", "email", "message"];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emptyContact: ContactValues = { company: "", name: "", email: "", message: "" };

export function validateField(field: ContactField, raw: string): ContactError | undefined {
  const value = raw.trim();
  if (value === "") return requiredFields.includes(field) ? "required" : undefined;
  if (value.length > contactLimits[field]) return "tooLong";
  if (field === "email" && !emailPattern.test(value)) return "email";
  return undefined;
}

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of contactFields) {
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}
