import { getCache, setCache } from './storage.js';
import { getStandings } from './apiFootball.js';
import { LEAGUES } from '../data/leagues.js';

const BASE_URL = 'https://www.thesportsdb.com/api/v1/json/123';
const MAP_CACHE_MS = 7 * 24 * 60 * 60 * 1000;

const IGNORED_WORDS = /\b(fc|cf|afc|ac|as|ssc|sc|club|calcio|football)\b/g;

export const normalizeName = (name = '') =>
    name
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(IGNORED_WORDS, '')
        .replace(/[^a-z0-9]/g, '');

async function fetchLeagueTeams(sportsDbName) {
    const res = await fetch(`${BASE_URL}/search_all_teams.php?l=${encodeURIComponent(sportsDbName)}`);
    if (!res.ok) throw new Error(`TheSportsDB error ${res.status}`);
    const json = await res.json();
    return json.teams ?? [];
}

async function getTeamImageMap(leagueId) {
    const cacheKey = `sportsdb:map:${leagueId}`;
    const cached = getCache(cacheKey, MAP_CACHE_MS);
    if (cached) return cached;

    const league = LEAGUES.find((l) => l.id === leagueId);
    if (!league) return {};

    const [sportsDbTeams, standings] = await Promise.all([
        fetchLeagueTeams(league.sportsDbName),
        getStandings(leagueId),
    ]);

    const byName = new Map();
    sportsDbTeams.forEach((t) => {
        [t.strTeam, ...(t.strTeamAlternate ?? '').split(',')].forEach((name) => {
            const key = normalizeName(name);
            if (key) byName.set(key, t);
        });
    });

    const map = {};
    standings.forEach(({ team }) => {
        const match = byName.get(normalizeName(team.name));
        if (match) {
            map[team.id] = { badge: match.strBadge, banner: match.strBanner ?? match.strFanart1 };
        }
    });

    setCache(cacheKey, map);
    return map;
}

export async function getTeamImages(team, leagueId) {
    try {
        const map = await getTeamImageMap(leagueId);
        const found = map[team.id];
        return { badge: found?.badge ?? team.logo, banner: found?.banner ?? null };
    } catch {
        return { badge: team.logo, banner: null };
    }
}
