const PREFIX = 'mh:';

export function getItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function setItem(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // storage full or blocked — ignore
  }
}

// Cache with TTL (minutes) to protect the daily API limit
export function getCache(key) {
  const entry = getItem(`cache:${key}`);
  if (!entry) return null;
  if (Date.now() > entry.expires) {
    localStorage.removeItem(`${PREFIX}cache:${key}`);
    return null;
  }
  return entry.data;
}

export function setCache(key, data, ttlMinutes = 60) {
  setItem(`cache:${key}`, { data, expires: Date.now() + ttlMinutes * 60_000 });
}
