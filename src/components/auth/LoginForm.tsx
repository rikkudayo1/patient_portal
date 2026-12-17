"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Info, LoaderCircle, LockKeyhole, LogIn, Mail } from "lucide-react";
import { signInAction, type FormState } from "@/app/(auth)/actions";
import FormField from "@/components/auth/FormField";
import PasswordInput from "@/components/auth/PasswordInput";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(signInAction, {});
  const [email, setEmail] = useState("");
  const expired = useSearchParams().get("expired") === "1";
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="auth-form" noValidate onSubmit={(event) => submitWithoutReset(event, formAction)}>
      {expired && !state.error && <p className="auth-alert auth-alert-info" role="status"><Info aria-hidden="true" size={16} />Your session ended. Please sign in again.</p>}
      {state.error && <p className="auth-alert" role="alert"><AlertCircle aria-hidden="true" size={16} />{state.error}</p>}

      <FormField error={errors.email} icon={Mail} id="email" label="Email">
        <input aria-describedby="email-message" aria-invalid={Boolean(errors.email)} autoComplete="email" id="email" inputMode="email" name="email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" type="email" value={email} />
      </FormField>

      <FormField error={errors.password} icon={LockKeyhole} id="password" label="Password">
        <PasswordInput aria-describedby="password-message" aria-invalid={Boolean(errors.password)} autoComplete="current-password" id="password" name="password" />
      </FormField>

      <button className="auth-submit" disabled={pending} type="submit">
        {pending ? <LoaderCircle aria-hidden="true" className="spin" size={17} /> : <LogIn aria-hidden="true" size={17} />}
        {pending ? "Signing in…" : "Sign in"}
      </button>

      <p className="auth-switch">New to BioCare? <Link href="/signup">Create an account</Link></p>
    </form>
  );
}

/** Run the action without React's automatic form reset, so typed values stay after an error. */
function submitWithoutReset(event: FormEvent<HTMLFormElement>, action: (data: FormData) => void) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  startTransition(() => action(data));
}
