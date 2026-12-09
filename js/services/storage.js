export function getItem(key, fallback = null) {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
}

export function setItem(key, value) {
    return localStorage.setItem(key, JSON.stringify(value));
}

// Cache
export function getCache(key, maxAgeMs = Infinity) {
  const entry = getItem(key);
  if (!entry || Date.now() - entry.savedAt > maxAgeMs) return null;
  return entry.data;
}
export const setCache = (key, data) => setItem(key, { data, savedAt: Date.now() });

// Selected league
export const getSelectedLeague = (fallback) => getItem('selectedLeague', fallback);
export const setSelectedLeague = (id) => setItem('selectedLeague', id);

// Daily request counter (API-Football resets at 00:00 UTC)
const today = () => new Date().toISOString().slice(0, 10);

export function getRequestCount() {
  const counter = getItem('requestCount', { date: today(), count: 0 });
  return counter.date === today() ? counter.count : 0;
}
export const incrementRequestCount = () =>
  setItem('requestCount', { date: today(), count: getRequestCount() + 1 });
export const setRequestCount = (count) => setItem('requestCount', { date: today(), count });

export const getFavorites = () => getItem('favorites', []);

export const isFavorite = (teamId) => getFavorites().some((t) => t.id === teamId);

export function toggleFavorite(team) {
  const favorites = getFavorites();
  const updated = isFavorite(team.id)
    ? favorites.filter((t) => t.id !== team.id)
    : [...favorites, { id: team.id, name: team.name, logo: team.logo }];
  setItem('favorites', updated);
  return updated.some((t) => t.id === team.id);
}
