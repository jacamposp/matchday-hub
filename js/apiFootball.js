import { getCache, setCache } from './storage.js';
import { SEASON } from './leagues.js';

const BASE_URL = 'https://v3.football.api-sports.io';

// config.js is git-ignored; don't break the app if it's missing
const { API_FOOTBALL_KEY } = await import('./config.js').catch(() => ({}));

async function request(endpoint, params = {}, ttlMinutes = 60) {
  const query = new URLSearchParams(params).toString();
  const cacheKey = `${endpoint}?${query}`;

  const cached = getCache(cacheKey);
  if (cached) return cached;

  if (!API_FOOTBALL_KEY) throw new Error('Missing API key. Create js/config.js from config.example.js.');

  const res = await fetch(`${BASE_URL}/${endpoint}?${query}`, {
    headers: { 'x-apisports-key': API_FOOTBALL_KEY },
  });
  if (!res.ok) throw new Error(`API-Football error: ${res.status}`);

  const json = await res.json();
  const errors = json.errors && Object.values(json.errors);
  if (errors?.length) throw new Error(errors.join(', '));

  setCache(cacheKey, json.response, ttlMinutes);
  return json.response;
}

// Live matches for the given league ids (short TTL: scores change)
export const getLiveFixtures = (leagueIds) =>
  request('fixtures', { live: leagueIds.join('-') }, 1);

export const getFixturesByLeague = (leagueId, season = SEASON) =>
  request('fixtures', { league: leagueId, season }, 720);

export const getStandings = (leagueId, season = SEASON) =>
  request('standings', { league: leagueId, season }, 720);

export const getTopScorers = (leagueId, season = SEASON) =>
  request('players/topscorers', { league: leagueId, season }, 720);
