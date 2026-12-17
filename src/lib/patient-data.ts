import "server-only";
import { getPatientReports } from "@/lib/api/mock";
import { mapEcgReport } from "@/lib/api/map-report";
import { seedLabResults } from "@/lib/mock/seed";
import { getCurrentUser } from "@/lib/session";
import { sortResultsNewestFirst, type MedicalResult } from "@/lib/portal-data";

/**
 * Results for the signed-in patient only. The patient id always comes from the
 * session, never from the URL, so one patient can't load another's reports.
 */
export async function getMyResults(): Promise<MedicalResult[]> {
  const user = await getCurrentUser();
  const reports = await getPatientReports(user.patientId);
  const labs: MedicalResult[] = seedLabResults
    .filter((lab) => lab.patientId === user.patientId)
    .map((lab) => ({
      id: lab.id,
      appointmentId: lab.appointmentId,
      title: lab.title,
      date: lab.date,
      summary: lab.summary,
      detail: lab.detail,
      status: "COMPLETED",
      type: "lab",
    }));
  return sortResultsNewestFirst([...reports.map(mapEcgReport), ...labs]);
}

export async function getMyResult(id: string) {
  return (await getMyResults()).find((result) => result.id === id);
}
