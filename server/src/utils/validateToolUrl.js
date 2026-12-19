function getAllowedHosts() {
  const raw = process.env.ALLOWED_TOOL_HOSTS || '';
  return raw
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

function validateToolUrl(rawUrl, status = 'live') {
  if (status === 'wip' && (!rawUrl || rawUrl.trim() === '')) {
    return 'https://indianjugaad.local/wip';
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL format');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Only https:// URLs are allowed');
  }

  if (parsed.username || parsed.password) {
    throw new Error('URLs must not contain credentials');
  }

  const allowedHosts = getAllowedHosts();
  if (allowedHosts.length > 0 && !allowedHosts.includes(parsed.hostname.toLowerCase())) {
    throw new Error(`Host "${parsed.hostname}" is not allowed`);
  }

  return parsed.toString().replace(/\/$/, '');
}

module.exports = { validateToolUrl };