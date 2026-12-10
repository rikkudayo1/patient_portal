import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, HeartPulse } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PersonalDetails from "@/components/PersonalDetails";

export default function ProfilePage() {
  return (
    <div className="page-stack">
      <PageHeader backHref="/" title="Profile" />
      <PersonalDetails />
      <section className="profile-links" aria-label="Other patient sections">
        <Link href="/appointments"><CalendarDays size={19} />Appointments<ArrowRight size={17} /></Link>
        <Link href="/results"><FileText size={19} />Medical results<ArrowRight size={17} /></Link>
      </section>
      <div className="profile-note"><HeartPulse size={19} /><p>This frontend demo saves profile details in this browser only.</p></div>
    </div>
  );
}
