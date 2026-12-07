import { API_FOOTBALL_KEY } from '../config.js';
import { getCache, setCache, getRequestCount, incrementRequestCount } from './storage.js';

const BASE_URL = 'https://v3.football.api-sports.io';
export const DAILY_LIMIT = 100;

async function apiFetch(endpoint, params = {}, maxAgeMs = 0) {
    const query = new URLSearchParams(params).toString();
    const cacheKey = `api:${endpoint}?${query}`;

    const fresh = maxAgeMs ? getCache(cacheKey, maxAgeMs) : null;
    if (fresh) return fresh;

    if (getRequestCount() >= DAILY_LIMIT) {
        const stale = getCache(cacheKey);
        if (stale) return stale;
        throw new Error('Daily request limit reached. Try again tomorrow.');
    }

    incrementRequestCount();
    const res = await fetch(`${BASE_URL}/${endpoint}?${query}`, {
        headers: { 'x-apisports-key': API_FOOTBALL_KEY },
    });
    if (!res.ok) throw new Error(`API error ${res.status}`);

    const json = await res.json();
    if (Object.keys(json.errors ?? {}).length) {
        throw new Error(Object.values(json.errors).join(', '));
    }

    setCache(cacheKey, json.response);
    return json.response;
}

export async function getLiveFixtures(leagueId) {
    const fixtures = await apiFetch('fixtures', { live: 'all' });
    return fixtures.filter((f) => f.league.id === leagueId);
}