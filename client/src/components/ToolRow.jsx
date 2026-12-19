import { apiRequest } from '../api/client';

export default function ToolRow({ tool, index }) {
  const isClickable = tool.status === 'live' || tool.status === 'beta';

  const handleClick = (e) => {
    if (!isClickable) {
      e.preventDefault();
      return;
    }
    apiRequest(`/api/tools/${tool.slug}/click`, { method: 'POST' }).catch(() => {});
  };

  const content = (
    <>
      <div style={{ display: 'flex', gap: 16, alignItems: 'baseline' }}>
        <span className="mono tool-idx" style={{ fontSize: 12, color: 'var(--muted)' }}>
          {String(index + 1).padStart(2, '0')}
        </span>
        <div>
          <div style={{ fontWeight: 600 }}>{tool.name}</div>
          {tool.tagline && (
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>{tool.tagline}</div>
          )}
          <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
            {isClickable ? tool.url.replace(/^https:\/\//, '') : 'coming soon'}
          </div>
        </div>
      </div>
      <div className="mono" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
        {tool.status.toUpperCase()} {isClickable ? '↗' : '—'}
      </div>
    </>
  );

  if (!isClickable) {
    return <div className="tool-row disabled">{content}</div>;
  }

  return (
    <a
      className="tool-row"
      href={tool.url}
      target={tool.openMode === 'redirect' ? '_self' : '_blank'}
      rel="noopener noreferrer"
      onClick={handleClick}
    >
      {content}
    </a>
  );
}