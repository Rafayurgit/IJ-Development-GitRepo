import ToolRow from './ToolRow';

export default function ToolList({ tools, loading, query, onReset }) {
  if (loading) {
    return (
      <div style={{ marginTop: 16 }}>
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            style={{ height: 64, borderBottom: '1px solid var(--border)', opacity: 0.5 }}
          />
        ))}
      </div>
    );
  }

  if (tools.length === 0) {
    return (
      <div className="mono" style={{ padding: '40px 0', textAlign: 'center', color: 'var(--muted)' }}>
        No tools match &ldquo;{query}&rdquo;.{' '}
        <button type="button" className="btn ghost" onClick={onReset}>
          Reset
        </button>
      </div>
    );
  }

  return (
    <section style={{ marginTop: 8 }}>
      {tools.map((tool, i) => (
        <ToolRow key={tool._id} tool={tool} index={i} />
      ))}
    </section>
  );
}