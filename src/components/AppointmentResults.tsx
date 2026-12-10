import { FileCheck2 } from "lucide-react";
import ResultsList from "@/components/ResultsList";
import type { MedicalResult } from "@/lib/portal-data";

export default function AppointmentResults({ results }: { results: MedicalResult[] }) {
  return (
    <section aria-labelledby="appointment-results-title" className="appointment-results">
      <div className="section-heading"><h2 id="appointment-results-title">Test results</h2></div>
      {results.length > 0 ? (
        <ResultsList items={results} />
      ) : (
        <div className="empty-results"><FileCheck2 aria-hidden="true" size={23} /><p>No test results are linked to this appointment yet.</p></div>
      )}
    </section>
  );
}
