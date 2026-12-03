/**
 * Shown the moment a page in the app is opened, while the server prepares it,
 * so a click always answers straight away. It also lets Next.js prefetch each
 * page's shell, which makes moving between pages feel instant.
 */
export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="topbar"><div style={{ width: "100%" }}><div className="sk sk-title" /><div className="sk sk-line" style={{ width: "38%" }} /></div></div>
      <div className="content">
        <div className="card"><div className="bd">
          <div className="sk sk-line" style={{ width: "62%" }} />
          <div className="sk sk-line" style={{ width: "84%" }} />
          <div className="sk sk-line" style={{ width: "48%" }} />
        </div></div>
        <span className="sr-only">Loading…</span>
      </div>
    </div>
  );
}
