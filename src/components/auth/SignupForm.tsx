"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, CalendarDays, IdCard, KeyRound, LoaderCircle, LockKeyhole, Mail, UserPlus } from "lucide-react";
import { signUpAction, type FormState } from "@/app/(auth)/actions";
import FormField from "@/components/auth/FormField";
import PasswordInput from "@/components/auth/PasswordInput";
import { formatThaiId, isValidThaiId, thaiIdDigits } from "@/lib/thai-id";

export default function SignupForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(signUpAction, {});
  const [step, setStep] = useState<1 | 2>(1);
  const [idCard, setIdCard] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [stepOneErrors, setStepOneErrors] = useState<{ idCard?: string; dob?: string }>({});
  const [seenState, setSeenState] = useState(state);
  const errors = { ...state.fieldErrors };

  // A record problem from the server belongs to step 1, so send the patient back there.
  if (seenState !== state) {
    setSeenState(state);
    if (state.error || state.fieldErrors?.idCard || state.fieldErrors?.dob) setStep(1);
  }

  function continueToAccount() {
    const nextErrors: typeof stepOneErrors = {};
    if (!isValidThaiId(thaiIdDigits(idCard))) nextErrors.idCard = "Enter the 13-digit number on your Thai ID card.";
    if (!dob) nextErrors.dob = "Enter your date of birth.";
    setStepOneErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setStep(2);
  }

  const idCardError = stepOneErrors.idCard ?? errors.idCard;
  const dobError = stepOneErrors.dob ?? errors.dob;

  return (
    <form action={formAction} className="auth-form" noValidate onSubmit={(event) => submitWithoutReset(event, formAction)}>
      <ol aria-label="Sign-up steps" className="auth-steps">
        <li aria-current={step === 1 ? "step" : undefined} className={step === 1 ? "active" : "done"}><span>1</span>Find your record</li>
        <li aria-current={step === 2 ? "step" : undefined} className={step === 2 ? "active" : undefined}><span>2</span>Create your login</li>
      </ol>

      {state.error && step === 1 && <p className="auth-alert" role="alert"><AlertCircle aria-hidden="true" size={16} />{state.error}</p>}

      <fieldset className="auth-step" hidden={step !== 1}>
        <legend>Use the details your clinic has on file. They link this account to your test results.</legend>
        <FormField error={idCardError} hint="13 digits, as shown on your Thai ID card." icon={IdCard} id="idCard" label="Thai ID card number">
          <input
            aria-describedby="idCard-message"
            aria-invalid={Boolean(idCardError)}
            autoComplete="off"
            id="idCard"
            inputMode="numeric"
            name="idCard"
            onChange={(event) => { setIdCard(formatThaiId(event.target.value)); setStepOneErrors((current) => ({ ...current, idCard: undefined })); }}
            placeholder="X-XXXX-XXXXX-XX-X"
            value={idCard}
          />
        </FormField>
        <FormField error={dobError} icon={CalendarDays} id="dob" label="Date of birth">
          <input aria-describedby="dob-message" aria-invalid={Boolean(dobError)} autoComplete="bday" id="dob" name="dob" onChange={(event) => { setDob(event.target.value); setStepOneErrors((current) => ({ ...current, dob: undefined })); }} type="date" value={dob} />
        </FormField>
        <button className="auth-submit" onClick={continueToAccount} type="button">Continue <ArrowRight aria-hidden="true" size={17} /></button>
      </fieldset>

      <fieldset className="auth-step" hidden={step !== 2}>
        <legend>You’ll use this email and password to sign in.</legend>
        <FormField error={errors.email} icon={Mail} id="email" label="Email">
          <input aria-describedby="email-message" aria-invalid={Boolean(errors.email)} autoComplete="email" id="email" inputMode="email" name="email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" type="email" value={email} />
        </FormField>
        <FormField error={errors.password} hint="At least 8 characters." icon={LockKeyhole} id="password" label="Password">
          <PasswordInput aria-describedby="password-message" aria-invalid={Boolean(errors.password)} autoComplete="new-password" id="password" name="password" />
        </FormField>
        <FormField error={errors.confirmPassword} icon={KeyRound} id="confirmPassword" label="Confirm password">
          <PasswordInput aria-describedby="confirmPassword-message" aria-invalid={Boolean(errors.confirmPassword)} autoComplete="new-password" id="confirmPassword" name="confirmPassword" />
        </FormField>
        <div className="auth-step-actions">
          <button className="auth-secondary" onClick={() => setStep(1)} type="button"><ArrowLeft aria-hidden="true" size={17} /> Back</button>
          <button className="auth-submit" disabled={pending} type="submit">
            {pending ? <LoaderCircle aria-hidden="true" className="spin" size={17} /> : <UserPlus aria-hidden="true" size={17} />}
            {pending ? "Creating account…" : "Create account"}
          </button>
        </div>
      </fieldset>

      <p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
    </form>
  );
}

/** Run the action without React's automatic form reset, so typed values stay after an error. */
function submitWithoutReset(event: FormEvent<HTMLFormElement>, action: (data: FormData) => void) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  startTransition(() => action(data));
}
