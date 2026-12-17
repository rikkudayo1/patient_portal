import type { ReactNode } from "react";

/** Label + control + hint/error. The control should set aria-describedby to `${id}-message`. */
export default function FormField({ id, label, hint, error, children }: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error
        ? <small className="field-error" id={`${id}-message`}>{error}</small>
        : hint && <small className="auth-hint" id={`${id}-message`}>{hint}</small>}
    </div>
  );
}
