import { getLiveFixtures } from '../services/apiFootball.js';
import { currentLeague } from '../components/leagueSelector.js';
import { getFavorites } from '../services/storage.js';
import { loadingState, errorState, emptyState, timeAgo } from '../utils.js';

const REFRESH_MS = 5 * 60 * 1000;
let timer = null;

const liveMinute = (f) => (f.fixture.status.short === 'HT' ? 'HT' : `${f.fixture.status.elapsed}'`);

const involves = (f, teamId) => f.teams.home.id === teamId || f.teams.away.id === teamId;

const matchCard = (f, isFavorite) => `
  <article class="match-card">
    <div class="match-card__top">
      <span class="badge badge--live">${liveMinute(f)}</span>
      ${isFavorite ? '<span class="tag">★ Your team</span>' : ''}
    </div>
    <div class="team"><img src="${f.teams.home.logo}" alt="" width="24" height="24">${f.teams.home.name}<strong>${f.goals.home}</strong></div>
    <div class="team"><img src="${f.teams.away.logo}" alt="" width="24" height="24">${f.teams.away.name}<strong>${f.goals.away}</strong></div>
  </article>`;


const favoriteStatus = (team, fixtures) => {
  const live = fixtures.find((f) => involves(f, team.id));
  if (!live) return 'View team →';
  const opponent = live.teams.home.id === team.id ? live.teams.away : live.teams.home;
  return `Live · ${live.goals.home}–${live.goals.away} vs ${opponent.name}`;
};

const favoriteCard = (team, fixtures) => `
  <li>
    <a href="#/team/${team.id}" class="favorite-card">
      <img src="${team.logo}" alt="" width="40" height="40">
      <div>
        <strong>${team.name}</strong>
        <span class="meta">${favoriteStatus(team, fixtures)}</span>
      </div>
      <span class="favorite-card__star" aria-hidden="true">★</span>
    </a>
  </li>`;

function renderFavorites(container, fixtures = []) {
  const favorites = getFavorites();
  container.innerHTML = favorites.length
    ? `<ul class="favorites-grid">${favorites.map((t) => favoriteCard(t, fixtures)).join('')}</ul>`
    : emptyState('Star a team to see its matches here first.', '<a href="#/teams">Browse teams →</a>');
}

async function loadLive({ list, meta, favorites }) {
  list.innerHTML = loadingState();
  try {
    const fixtures = await getLiveFixtures(currentLeague());
    meta.textContent = `Updated ${timeAgo(Date.now())} · your teams first`;

    // Matches with a favorite team go first
    const favoriteIds = new Set(getFavorites().map((t) => t.id));
    const isFavoriteMatch = (f) => favoriteIds.has(f.teams.home.id) || favoriteIds.has(f.teams.away.id);
    const sorted = [...fixtures].sort((a, b) => isFavoriteMatch(b) - isFavoriteMatch(a));

    list.innerHTML = sorted.length
      ? sorted.map((f) => matchCard(f, isFavoriteMatch(f))).join('')
      : emptyState('No matches are live right now.', '<a href="#/fixtures">See latest results →</a>');

    renderFavorites(favorites, fixtures);
  } catch (err) {
    list.innerHTML = errorState(err.message);
  }
}

export async function homeView(root) {
  root.innerHTML = `
    <section class="home-section">
      <div class="section-header">
        <h2>Your teams</h2>
        <p class="meta">Saved on this device</p>
      </div>
      <div id="favorites"></div>
    </section>
    <section class="home-section live">
      <div class="section-header">
        <h2>Live now</h2>
        <p class="meta" id="live-meta"></p>
        <button type="button" id="refresh" class="btn">↻ Refresh</button>
      </div>
      <div id="live-list" class="match-grid"></div>
    </section>`;

  const els = {
    list: root.querySelector('#live-list'),
    meta: root.querySelector('#live-meta'),
    favorites: root.querySelector('#favorites'),
  };

  renderFavorites(els.favorites);
  root.querySelector('#refresh').addEventListener('click', () => loadLive(els));

  clearInterval(timer);
  timer = setInterval(() => {
    const onHome = (location.hash.slice(1) || '/') === '/';
    if (document.visibilityState === 'visible' && onHome) loadLive(els);
  }, REFRESH_MS);

  await loadLive(els);
}
