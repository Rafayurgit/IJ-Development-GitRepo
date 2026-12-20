import { BrandMark } from './ToolIcon';

export default function Header({ liveCount }) {
  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <BrandMark size={26} />
        <div>
          <h1 style={{ margin: 0, fontSize: 22, letterSpacing: '0.06em' }}>INDIAN JUGAAD</h1>
          <p className="mono" style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>
            Small, clean tools. No pop-ups.
          </p>
        </div>
      </div>
      <div className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
        <span style={{ color: 'var(--accent)' }}>●</span> {liveCount} live
      </div>
    </header>
  );
}