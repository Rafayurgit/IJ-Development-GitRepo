import { useState } from 'react';

const EMPTY = {
  name: '',
  slug: '',
  category: 'photo',
  tagline: '',
  url: 'https://',
  openMode: 'new_tab',
  status: 'wip',
  order: 0,
  isVisible: true,
};

export default function ToolDrawerForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <form className="drawer" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2 style={{ marginTop: 0 }}>{initial ? 'Edit Tool' : 'Add Tool'}</h2>
        {error && <p className="mono" style={{ color: 'var(--accent)' }}>{error}</p>}

        <label className="field">
          <span>Name</span>
          <input required value={form.name} onChange={(e) => set('name', e.target.value)} />
        </label>
        <label className="field">
          <span>Slug</span>
          <input required value={form.slug} onChange={(e) => set('slug', e.target.value)} />
        </label>
        <label className="field">
          <span>Category</span>
          <input required value={form.category} onChange={(e) => set('category', e.target.value)} />
        </label>
        <label className="field">
          <span>Tagline</span>
          <input value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
        </label>
        <label className="field">
          <span>HTTPS URL</span>
          <input required value={form.url} onChange={(e) => set('url', e.target.value)} />
        </label>
        <label className="field">
          <span>Status</span>
          <select value={form.status} onChange={(e) => set('status', e.target.value)}>
            <option value="live">live</option>
            <option value="beta">beta</option>
            <option value="wip">wip</option>
            <option value="maintenance">maintenance</option>
          </select>
        </label>
        <label className="field">
          <span>Open Mode</span>
          <select value={form.openMode} onChange={(e) => set('openMode', e.target.value)}>
            <option value="new_tab">new_tab</option>
            <option value="redirect">redirect</option>
            <option value="embed">embed</option>
          </select>
        </label>
        <label className="field">
          <span>Order</span>
          <input type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} />
        </label>
        <label style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <input
            type="checkbox"
            checked={form.isVisible}
            onChange={(e) => set('isVisible', e.target.checked)}
          />
          <span>Visible on public dashboard</span>
        </label>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button className="btn ghost" type="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}