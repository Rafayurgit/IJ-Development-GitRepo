import { useState } from 'react';

export default function AdminToolTable({ tools, onEdit, onDelete, onToggleVisible }) {
  const [confirmId, setConfirmId] = useState(null);

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 20 }}>
      <thead>
        <tr className="mono" style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'left' }}>
          <th style={{ padding: 8 }}>Name</th>
          <th style={{ padding: 8 }}>Category</th>
          <th style={{ padding: 8 }}>Status</th>
          <th style={{ padding: 8 }}>Clicks</th>
          <th style={{ padding: 8 }}>Visible</th>
          <th style={{ padding: 8 }}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {tools.map((t) => (
          <tr key={t._id} style={{ borderTop: '1px solid var(--border)' }}>
            <td style={{ padding: 8 }}>{t.name}</td>
            <td className="mono" style={{ padding: 8 }}>{t.category}</td>
            <td className="mono" style={{ padding: 8 }}>{t.status}</td>
            <td className="mono" style={{ padding: 8 }}>{t.clicks ?? 0}</td>
            <td style={{ padding: 8 }}>
              <button className="btn ghost" onClick={() => onToggleVisible(t)}>
                {t.isVisible ? 'ON' : 'OFF'}
              </button>
            </td>
            <td style={{ padding: 8, display: 'flex', gap: 6 }}>
              <button className="btn ghost" onClick={() => onEdit(t)}>Edit</button>
              {confirmId === t._id ? (
                <>
                  <button className="btn" onClick={() => onDelete(t._id)}>Confirm</button>
                  <button className="btn ghost" onClick={() => setConfirmId(null)}>Cancel</button>
                </>
              ) : (
                <button className="btn ghost" onClick={() => setConfirmId(t._id)}>Del</button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}