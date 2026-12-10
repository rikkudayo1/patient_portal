"use client";

import { useState } from "react";
import { CalendarPlus, Check, Repeat2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AppointmentActions() {
  const [message, setMessage] = useState("");

  return (
    <div className="detail-actions">
      <Button className="action-primary" onClick={() => setMessage("Calendar reminder added for this demo.")}><CalendarPlus /> Add to Calendar</Button>
      <Button className="action-outline" onClick={() => setMessage("Rescheduling is available in this demo.")}><Repeat2 /> Reschedule</Button>
      <Button className="action-danger" onClick={() => setMessage("Cancellation is available in this demo.")}><Trash2 /> Cancel Appointment</Button>
      {message && <p aria-live="polite" className="action-feedback"><Check size={16} />{message}</p>}
    </div>
  );
}
