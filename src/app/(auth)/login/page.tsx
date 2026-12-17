import type { Metadata } from "next";
import { Suspense } from "react";
import AuthPanel from "@/components/auth/AuthPanel";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in · Patient Portal" };

export default function LoginPage() {
  return (
    <div className="auth-card">
      <AuthPanel text="Sign in to see your appointments and the test results your doctor has reviewed." title="Welcome back!" />
      <section aria-labelledby="login-title" className="auth-form-side">
        <h1 id="login-title">Sign in</h1>
        <p className="auth-intro">Use the email and password for your patient account.</p>
        <Suspense><LoginForm /></Suspense>
      </section>
    </div>
  );
}
