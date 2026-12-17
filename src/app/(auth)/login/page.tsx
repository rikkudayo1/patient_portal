import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in · Patient Portal" };

export default function LoginPage() {
  return (
    <section aria-labelledby="login-title" className="auth-card">
      <p className="eyebrow">PATIENT PORTAL</p>
      <h1 id="login-title">Sign in</h1>
      <p className="auth-intro">See your appointments and the test results your doctor has reviewed.</p>
      <Suspense><LoginForm /></Suspense>
    </section>
  );
}
