import { getCache, setCache } from './storage.js';

const BASE_URL = 'https://www.thesportsdb.com/api/v1/json/3'; // free public key
const ONE_WEEK = 60 * 24 * 7;

async function request(path) {
  const cached = getCache(`tsdb:${path}`);
  if (cached) return cached;

  const res = await fetch(`${BASE_URL}/${path}`);
  if (!res.ok) throw new Error(`TheSportsDB error: ${res.status}`);
  const data = await res.json();

  setCache(`tsdb:${path}`, data, ONE_WEEK);
  return data;
}

export async function getLeagueArt(dbId) {
  const data = await request(`lookupleague.php?id=${dbId}`);
  const league = data.leagues?.[0];
  return { badge: league?.strBadge ?? null, banner: league?.strBanner ?? null };
}

export async function getTeamArt(teamName) {
  const data = await request(`searchteams.php?t=${encodeURIComponent(teamName)}`);
  const team = data.teams?.[0];
  return { badge: team?.strBadge ?? null, banner: team?.strBanner ?? null };
}
