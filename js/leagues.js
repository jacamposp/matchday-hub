// Five fixed leagues. apiId = API-Football, dbId = TheSportsDB
export const LEAGUES = [
  { apiId: 39, dbId: 4328, name: 'Premier League', country: 'England' },
  { apiId: 140, dbId: 4335, name: 'La Liga', country: 'Spain' },
  { apiId: 135, dbId: 4332, name: 'Serie A', country: 'Italy' },
  { apiId: 78, dbId: 4331, name: 'Bundesliga', country: 'Germany' },
  { apiId: 61, dbId: 4334, name: 'Ligue 1', country: 'France' },
];

// Free API-Football plan only gives access to past seasons
export const SEASON = 2024;

export const getLeague = (apiId) => LEAGUES.find((l) => l.apiId === Number(apiId));
