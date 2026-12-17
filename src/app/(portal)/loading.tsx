export default function PortalLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="page-stack portal-loading">
      <span className="skeleton skeleton-title" />
      <span className="skeleton skeleton-card" />
      <span className="skeleton skeleton-card" />
    </div>
  );
}
