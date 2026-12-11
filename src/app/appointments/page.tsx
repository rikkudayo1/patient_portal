import { CalendarDays } from "lucide-react";
import AppointmentList from "@/components/AppointmentList";
import PageHeader from "@/components/PageHeader";
import MotionReveal from "@/components/MotionReveal";

export default function AppointmentsPage() {
  return <div className="page-stack"><PageHeader backHref="/" title="My Appointments" /><MotionReveal><div className="page-intro"><span className="intro-icon"><CalendarDays size={20} /></span><div><p className="eyebrow">YOUR CARE PLAN</p><h1>Appointments</h1><p>Keep track of your upcoming visits.</p></div></div></MotionReveal><AppointmentList /></div>;
}
