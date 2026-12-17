/** Placeholder while patient-specific data streams in. */
export default function CardSkeleton({ count = 1, height = 150 }: { count?: number; height?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="skeleton-stack">
      {Array.from({ length: count }, (_, index) => <span className="skeleton skeleton-card" key={index} style={{ height }} />)}
    </div>
  );
}
