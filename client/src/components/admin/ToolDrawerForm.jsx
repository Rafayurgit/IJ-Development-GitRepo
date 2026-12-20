import { useState } from 'react';
import ToolIcon from '../ToolIcon';

const EMPTY = {
  name: '',
  slug: '',
  category: 'photo',
  tagline: '',
  url: 'https://',
  iconKey: 'wrench',
  openMode: 'new_tab',
  status: 'wip',
  order: 0,
  isVisible: true,
};

const ICON_OPTIONS = ['wrench', 'camera', 'play', 'globe', 'sparkles', 'link'];

const FIELD_LABELS = {
  name: 'Name',
  slug: 'Slug',
  category: 'Category',
  tagline: 'Tagline',
  url: 'HTTPS URL',
  iconKey: 'Icon',
  status: 'Status',
  openMode: 'Open Mode',
  order: 'Order',
};

function validateClient(form) {
  const fields = {};

  if (!form.name.trim()) fields.name = 'Name is required.';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
    fields.slug = 'Use lowercase letters, numbers, and hyphens only (e.g. photo-jugaad).';
  }
  if (!form.category.trim()) fields.category = 'Category is required.';

  const url = form.url.trim();
  const isBlankWip = form.status === 'wip' && (!url || url === 'https://');
  if (!isBlankWip) {
    if (!url || url === 'https://') {
      fields.url = 'Enter a full HTTPS URL (e.g. https://photo.indianjugaad.in).';
    } else if (!/^https:\/\//i.test(url)) {
      fields.url = 'URL must start with https://.';
    } else {
      try {
        const parsed = new URL(url);
        if (parsed.username || parsed.password) {
          fields.url = 'URL must not contain username or password credentials.';
        }
      } catch {
        fields.url = 'Enter a valid URL format (example: https://photo.indianjugaad.in).';
      }
    }
  }

  return fields;
}

export default function ToolDrawerForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k, v) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    setFieldErrors((prev) => {
      if (!prev[k]) return prev;
      const next = { ...prev };
      delete next[k];
      return next;
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    const clientErrors = validateClient(form);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setError('Please fix the highlighted fields before saving.');
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save tool.');
      if (err.fields && typeof err.fields === 'object') {
        setFieldErrors(err.fields);
      }
    } finally {
      setSaving(false);
    }
  };

  const invalidLabels = Object.keys(fieldErrors).map((k) => FIELD_LABELS[k] || k);

  const renderFieldError = (key) =>
    fieldErrors[key] ? (
      <small className="mono" style={{ color: 'var(--accent)', display: 'block', marginTop: 4 }}>
        {fieldErrors[key]}
      </small>
    ) : null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <form className="drawer" noValidate onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2 style={{ marginTop: 0 }}>{initial ? 'Edit Tool' : 'Add Tool'}</h2>

        {(error || invalidLabels.length > 0) && (
          <div
            role="alert"
            className="mono"
            style={{
              color: 'var(--accent)',
              border: '1px solid var(--accent)',
              padding: '8px 10px',
              marginBottom: 12,
              fontSize: 12,
            }}
          >
            <div>{error || 'Validation failed'}</div>
            {invalidLabels.length > 0 && (
              <div style={{ marginTop: 4 }}>Check: {invalidLabels.join(', ')}</div>
            )}
          </div>
        )}

        <label className="field">
          <span>Name</span>
          <input
            aria-invalid={Boolean(fieldErrors.name)}
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
          />
          {renderFieldError('name')}
        </label>

        <label className="field">
          <span>Slug</span>
          <input
            aria-invalid={Boolean(fieldErrors.slug)}
            value={form.slug}
            onChange={(e) => set('slug', e.target.value)}
          />
          {renderFieldError('slug')}
        </label>

        <label className="field">
          <span>Category</span>
          <input
            aria-invalid={Boolean(fieldErrors.category)}
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
          />
          {renderFieldError('category')}
        </label>

        <label className="field">
          <span>Tagline</span>
          <input value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
          {renderFieldError('tagline')}
        </label>

        <label className="field">
          <span>HTTPS URL</span>
          <input
            aria-invalid={Boolean(fieldErrors.url)}
            value={form.url}
            onChange={(e) => set('url', e.target.value)}
          />
          {renderFieldError('url')}
        </label>

        <label className="field">
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>Icon</span>
            <ToolIcon iconKey={form.iconKey} size={16} />
          </span>
          <select value={form.iconKey} onChange={(e) => set('iconKey', e.target.value)}>
            {ICON_OPTIONS.map((key) => (
              <option key={key} value={key}>
                {key}
              </option>
            ))}
          </select>
          {renderFieldError('iconKey')}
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
          <input
            type="number"
            value={form.order}
            onChange={(e) => set('order', Number(e.target.value))}
          />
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