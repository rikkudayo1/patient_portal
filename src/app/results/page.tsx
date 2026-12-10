import { FileCheck2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ResultsList, { ResultCard } from "@/components/ResultsList";
import { groupResultsByMonth, results, sortResultsNewestFirst } from "@/lib/portal-data";

export default function ResultsPage() {
  const sortedResults = sortResultsNewestFirst();
  const [latestResult, ...earlierResults] = sortedResults;
  const completedCount = results.filter((result) => result.status === "Completed").length;
  const historyGroups = groupResultsByMonth(earlierResults);

  return (
    <div className="page-stack">
      <PageHeader backHref="/" title="My Results" />
      <div className="page-intro">
        <span className="intro-icon"><FileCheck2 size={20} /></span>
        <div><p className="eyebrow">YOUR HEALTH RECORD</p><h1>Test results</h1><p>Reports shared by your care team.</p></div>
      </div>

      <section aria-label="Results summary" className="results-stats">
        <div className="results-stat"><strong>{results.length}</strong><span>Total reports</span></div>
        <div className="results-stat"><strong>{completedCount}</strong><span>Completed</span></div>
      </section>

      {latestResult ? (
        <section aria-labelledby="latest-result-heading" className="latest-result-section">
          <div className="section-heading"><h2 id="latest-result-heading">Latest result</h2><span className="latest-badge">Most recent</span></div>
          <ResultCard featured result={latestResult} />
        </section>
      ) : (
        <div className="empty-results"><FileCheck2 aria-hidden="true" size={23} /><p>No test results are available yet.</p></div>
      )}

      {historyGroups.length > 0 && (
        <section aria-labelledby="result-history-heading" className="result-history">
          <div className="section-heading"><h2 id="result-history-heading">Earlier reports</h2></div>
          {historyGroups.map(({ month, items }) => (
            <section aria-label={month} className="result-month-group" key={month}>
              <h3>{month}</h3>
              <ResultsList items={items} showAppointment />
            </section>
          ))}
        </section>
      )}
    </div>
  );
}
