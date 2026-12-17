import { CalendarDays } from "lucide-react";
import AppointmentList from "@/components/AppointmentList";
import PageHeader from "@/components/PageHeader";
import PageBanner from "@/components/PageBanner";

export default function AppointmentsPage() {
  return <div className="page-stack"><PageHeader backHref="/" title="My Appointments" /><PageBanner eyebrow="Your care plan" Icon={CalendarDays} text="Your next visit, what’s coming up, and the visits you’ve had." title="Appointments" tone="blue" /><AppointmentList /></div>;
}
