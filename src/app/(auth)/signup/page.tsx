import type { Metadata } from "next";
import AuthPanel from "@/components/auth/AuthPanel";
import SignupForm from "@/components/auth/SignupForm";

export const metadata: Metadata = { title: "Create account · Patient Portal" };

export default function SignupPage() {
  return (
    <div className="auth-card">
      <AuthPanel text="Your clinic registers you first. Link that record here to see your visits and heart test results in one place." title="Hello there!" />
      <section aria-labelledby="signup-title" className="auth-form-side">
        <h1 id="signup-title">Create account</h1>
        <p className="auth-intro">Two quick steps: find your clinic record, then choose your login.</p>
        <SignupForm />
      </section>
    </div>
  );
}
