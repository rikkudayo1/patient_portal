import type { Metadata } from "next";
import SignupForm from "@/components/auth/SignupForm";

export const metadata: Metadata = { title: "Create account · Patient Portal" };

export default function SignupPage() {
  return (
    <section aria-labelledby="signup-title" className="auth-card">
      <p className="eyebrow">PATIENT PORTAL</p>
      <h1 id="signup-title">Create your account</h1>
      <p className="auth-intro">Your clinic registers you first. Then you can create a login here to see your results.</p>
      <SignupForm />
    </section>
  );
}
