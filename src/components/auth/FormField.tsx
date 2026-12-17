import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** Label + control + hint/error. The control should set aria-describedby to `${id}-message`. */
export default function FormField({ id, label, hint, error, icon: Icon, children }: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  icon?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      {Icon ? <span className="auth-input"><Icon aria-hidden="true" className="auth-input-icon" size={17} />{children}</span> : children}
      {error
        ? <small className="field-error" id={`${id}-message`}>{error}</small>
        : hint && <small className="auth-hint" id={`${id}-message`}>{hint}</small>}
    </div>
  );
}
