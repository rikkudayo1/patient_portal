import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, FolderHeart, HeartPulse } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PersonalDetails from "@/components/PersonalDetails";
import MotionReveal from "@/components/MotionReveal";
import SignOutButton from "@/components/auth/SignOutButton";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <div className="page-stack">
      <PageHeader backHref="/" title="Profile" />
      <MotionReveal><PersonalDetails /></MotionReveal>
      <MotionReveal delay={0.06}><section className="profile-links" aria-label="Other patient sections">
        <Link href="/appointments"><CalendarDays size={19} />Appointments<ArrowRight size={17} /></Link>
        <Link href="/results"><FileText size={19} />Medical results<ArrowRight size={17} /></Link>
        <Link href="/records"><FolderHeart size={19} />Medical records<ArrowRight size={17} /></Link>
      </section></MotionReveal>
      <MotionReveal delay={0.1}><div className="profile-note"><HeartPulse size={19} /><p>This frontend demo saves profile details in this browser only.</p></div></MotionReveal>
      <MotionReveal delay={0.14}><SignOutButton /></MotionReveal>
    </div>
  );
}
