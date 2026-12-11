import { FileCheck2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ResultsList, { ResultCard } from "@/components/ResultsList";
import { groupResultsByMonth, results, sortResultsNewestFirst } from "@/lib/portal-data";
import MotionReveal from "@/components/MotionReveal";
import { MotionGroup, MotionItem } from "@/components/MotionGroup";

export default function ResultsPage() {
  const sortedResults = sortResultsNewestFirst();
  const [latestResult, ...earlierResults] = sortedResults;
  const completedCount = results.filter((result) => result.status === "Completed").length;
  const historyGroups = groupResultsByMonth(earlierResults);

  return (
    <div className="page-stack">
      <PageHeader backHref="/" title="My Results" />
      <MotionReveal><div className="page-intro">
        <span className="intro-icon"><FileCheck2 size={20} /></span>
        <div><p className="eyebrow">YOUR HEALTH RECORD</p><h1>Test results</h1><p>Reports shared by your care team.</p></div>
      </div></MotionReveal>

      <MotionGroup ariaLabel="Results summary" className="results-stats" stagger={0.06}>
        <MotionItem className="motion-list-item"><div className="results-stat"><strong>{results.length}</strong><span>Total reports</span></div></MotionItem>
        <MotionItem className="motion-list-item"><div className="results-stat"><strong>{completedCount}</strong><span>Completed</span></div></MotionItem>
      </MotionGroup>

      {latestResult ? (
        <MotionReveal>
        <section aria-labelledby="latest-result-heading" className="latest-result-section">
          <div className="section-heading"><h2 id="latest-result-heading">Latest result</h2><span className="latest-badge">Most recent</span></div>
          <ResultCard featured result={latestResult} />
        </section>
        </MotionReveal>
      ) : (
        <div className="empty-results"><FileCheck2 aria-hidden="true" size={23} /><p>No test results are available yet.</p></div>
      )}

      {historyGroups.length > 0 && (
        <MotionReveal><section aria-labelledby="result-history-heading" className="result-history">
          <div className="section-heading"><h2 id="result-history-heading">Earlier reports</h2></div>
          {historyGroups.map(({ month, items }) => (
            <section aria-label={month} className="result-month-group" key={month}>
              <h3>{month}</h3>
              <ResultsList items={items} showAppointment />
            </section>
          ))}
        </section></MotionReveal>
      )}
    </div>
  );
}
