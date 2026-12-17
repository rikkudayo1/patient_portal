"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signIn, signOut, signUp } from "@/lib/api/mock";
import { readSessionToken, SESSION_COOKIE, setSessionCookie } from "@/lib/session";
import { isValidThaiId, thaiIdDigits } from "@/lib/thai-id";

export type FormState = {
  error?: string;
  fieldErrors?: Partial<Record<"email" | "password" | "confirmPassword" | "idCard" | "dob", string>>;
  values?: Record<string, string>;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function signInAction(_state: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email");
  const password = typeof formData.get("password") === "string" ? String(formData.get("password")) : "";
  const fieldErrors: FormState["fieldErrors"] = {};
  if (!EMAIL_PATTERN.test(email)) fieldErrors.email = "Enter a valid email address.";
  if (!password) fieldErrors.password = "Enter your password.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, values: { email } };

  const result = await signIn(email, password);
  if (!result.ok) return { error: result.error, values: { email } };

  await setSessionCookie(result.token);
  redirect("/");
}

export async function signUpAction(_state: FormState, formData: FormData): Promise<FormState> {
  const idCard = thaiIdDigits(text(formData, "idCard"));
  const dob = text(formData, "dob");
  const email = text(formData, "email");
  const password = typeof formData.get("password") === "string" ? String(formData.get("password")) : "";
  const confirmPassword = typeof formData.get("confirmPassword") === "string" ? String(formData.get("confirmPassword")) : "";
  const values = { idCard, dob, email };

  const fieldErrors: FormState["fieldErrors"] = {};
  if (!isValidThaiId(idCard)) fieldErrors.idCard = "Enter the 13-digit number on your Thai ID card.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) fieldErrors.dob = "Enter your date of birth.";
  if (!EMAIL_PATTERN.test(email)) fieldErrors.email = "Enter a valid email address.";
  if (password.length < 8) fieldErrors.password = "Use at least 8 characters.";
  if (confirmPassword !== password) fieldErrors.confirmPassword = "Passwords don’t match.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, values };

  const result = await signUp({ idCard, dob, email, password });
  if (!result.ok) {
    return result.field === "email"
      ? { fieldErrors: { email: result.error }, values }
      : { error: result.error, values };
  }

  await setSessionCookie(result.token);
  redirect("/");
}

export async function signOutAction() {
  const token = await readSessionToken();
  if (token) await signOut(token);
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
