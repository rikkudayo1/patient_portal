/**
 * Shapes returned by the doctor-side backend (bioelectric-backend, FastAPI).
 * Field names mirror what the doctor web app reads in
 * web/src/pages/PatientList.jsx, PatientArchives.jsx, components/reports/ReportRow.jsx
 * and components/ecg/ClinicalEcgAnalyzer.jsx, so the mock can be swapped for
 * real calls without touching the UI.
 */

/** A patient record as created by a doctor (POST /api/v1/patients/). */
export type PatientRecord = {
  id: string;
  name: string;
  /** Thai national ID, digits only. */
  id_card: string;
  /** Date of birth, YYYY-MM-DD. */
  dob: string;
  gender: string;
  blood_type: string;
  allergies: string;
};

export type ReportStatus = "PENDING_REVIEW" | "APPROVED" | "REFERRED" | "NEEDS_RETAKE" | "REJECTED";

export type Measurement = { value: number | null; reason?: string | null };

export type EcgResult = {
  measurements: {
    heart_rate_bpm?: Measurement;
    pr_ms?: Measurement;
    qrs_ms?: Measurement;
    qt_ms?: Measurement;
    qtc_ms?: Measurement;
    axis_deg?: Measurement;
  };
  rhythm?: { label?: string | null };
  /** The backend currently sends *_th fields; English fields are assumed for the patient API. */
  screening_summary?: {
    summary?: string;
    recommended_action?: string;
  };
  review?: {
    status?: ReportStatus;
    reviewed_by?: string | null;
    reviewed_at?: string | null;
    clinician_notes?: string | null;
  };
  referral_destination?: string | null;
};

/** A saved ECG report (GET /api/v1/reports/history/{patient_id}). */
export type EcgReport = {
  id: string;
  patient_id: string;
  created_at: string;
  status: ReportStatus;
  notes?: string | null;
  physics_params: { ecg_result: EcgResult };
  /** Portal-only for now: the backend has no appointments yet. */
  appointment_id?: string;
  /** Portal-only for now: the visit booked because of this report's referral. */
  referral_appointment_id?: string;
};

/** GET /api/v1/attachments/reports/{report_id}/attachments */
export type ReportAttachment = {
  id: string;
  file_name: string;
  file_url: string;
  file_size: number;
};

/** What the portal keeps about the signed-in patient. */
export type PatientUser = {
  accountId: string;
  email: string;
  patientId: string;
  name: string;
};
