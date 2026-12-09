import { API_FOOTBALL_KEY } from '../config.js';
import { getCache, setCache, getRequestCount, incrementRequestCount, setRequestCount } from './storage.js';
import { SEASON } from '../data/leagues.js';

const BASE_URL = 'https://v3.football.api-sports.io';
export const DAILY_LIMIT = 100;

const SEASON_CACHE_MS = 3 * 24 * 60 * 60 * 1000;

const notify = (eventName) => window.dispatchEvent(new CustomEvent(eventName));

async function apiFetch(endpoint, params = {}, maxAgeMs = 0) {
    const query = new URLSearchParams(params).toString();
    const cacheKey = `api:${endpoint}?${query}`;

    const fresh = maxAgeMs ? getCache(cacheKey, maxAgeMs) : null;
    if (fresh) return fresh;


    if (getRequestCount() >= DAILY_LIMIT) {
        notify('quotalimit');
        const stale = getCache(cacheKey);
        if (stale) return stale;
        throw new Error('Daily request limit reached. New data will be available after midnight UTC.');
    }

    incrementRequestCount();
    notify('requestcount');
    const res = await fetch(`${BASE_URL}/${endpoint}?${query}`, {
        headers: { 'x-apisports-key': API_FOOTBALL_KEY },
    });
    if (!res.ok) throw new Error(`API error ${res.status}`);

    const json = await res.json();
    if (Object.keys(json.errors ?? {}).length) {
        if (json.errors.requests) {
            setRequestCount(DAILY_LIMIT);
            notify('quotalimit');
            const stale = getCache(cacheKey);
            if (stale) return stale;
        }
        throw new Error(Object.values(json.errors).join(', '));
    }

    setCache(cacheKey, json.response);
    return json.response;
}

export async function getLiveFixtures(leagueId) {
    const fixtures = await apiFetch('fixtures', { live: 'all' });
    return fixtures.filter((f) => f.league.id === leagueId);
}

export async function getStandings(leagueId) {
    const data = await apiFetch('standings', { league: leagueId, season: SEASON }, SEASON_CACHE_MS);
    return data[0]?.league?.standings?.[0] ?? [];
}

export async function getTopScorers(leagueId) {
    const data = await apiFetch('players/topscorers', { league: leagueId, season: SEASON }, SEASON_CACHE_MS);
    return data
        .map(({ player, statistics: [stats] }) => ({
            id: player.id,
            name: player.name,
            photo: player.photo,
            team: stats.team,
            goals: stats.goals.total ?? 0,
        }))
        .sort((a, b) => b.goals - a.goals);
}

export function getRounds(leagueId) {
    return apiFetch('fixtures/rounds', { league: leagueId, season: SEASON }, SEASON_CACHE_MS);
}

const byKickoff = (a, b) => a.fixture.timestamp - b.fixture.timestamp;

export async function getFixturesByRound(leagueId, round) {
    const fixtures = await apiFetch('fixtures', { league: leagueId, season: SEASON, round }, SEASON_CACHE_MS);
    return fixtures.sort(byKickoff);
}

export async function getFixturesByDate(leagueId, date) {
    const fixtures = await apiFetch('fixtures', { league: leagueId, season: SEASON, date }, SEASON_CACHE_MS);
    return fixtures.sort(byKickoff);
}

export async function getFixture(fixtureId) {
    const data = await apiFetch('fixtures', { id: fixtureId }, SEASON_CACHE_MS);
    return data[0] ?? null;
}

export async function getTeam(teamId) {
    const data = await apiFetch('teams', { id: teamId }, SEASON_CACHE_MS);
    return data[0] ?? null;
}

export async function getSquad(teamId) {
    const data = await apiFetch('players/squads', { team: teamId }, SEASON_CACHE_MS);
    return data[0]?.players ?? [];
}
