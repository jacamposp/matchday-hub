import { getLiveFixtures } from '../services/apiFootball.js';
import { currentLeague } from '../components/leagueSelector.js';
import { loadingState, errorState, emptyState, timeAgo } from '../utils.js';

const REFRESH_MS = 5 * 60 * 1000;
let timer = null;
let lastUpdated = null;

const matchCard = (f) => `
  <article class="match-card">
    <span class="badge badge--live">${f.fixture.status.short === 'HT' ? 'HT' : `${f.fixture.status.elapsed}'`}</span>
    <div class="team"><img src="${f.teams.home.logo}" alt="" width="24" height="24">${f.teams.home.name}<strong>${f.goals.home}</strong></div>
    <div class="team"><img src="${f.teams.away.logo}" alt="" width="24" height="24">${f.teams.away.name}<strong>${f.goals.away}</strong></div>
  </article>`;

async function loadLive(list, meta) {
    list.innerHTML = loadingState();
    try {
        const fixtures = await getLiveFixtures(currentLeague());
        lastUpdated = Date.now();
        meta.textContent = `Updated ${timeAgo(lastUpdated)}`;
        list.innerHTML = fixtures.length
            ? fixtures.map(matchCard).join('')
            : emptyState('No matches are live right now.', '<a href="#/fixtures">See latest results →</a>');
    } catch (err) {
        list.innerHTML = errorState(err.message);
    }
}

export async function homeView(root) {
    root.innerHTML = `
    <section class="live">
      <div class="section-header">
        <h2>Live now</h2>
        <p class="meta" id="live-meta"></p>
        <button type="button" id="refresh" class="btn btn--secondary">↻ Refresh</button>
      </div>
      <div id="live-list" class="match-grid"></div>
    </section>`;

    const list = root.querySelector('#live-list');
    const meta = root.querySelector('#live-meta');
    root.querySelector('#refresh').addEventListener('click', () => loadLive(list, meta));

    clearInterval(timer);
    timer = setInterval(() => {
        const onHome = (location.hash.slice(1) || '/') === '/';
        if (document.visibilityState === 'visible' && onHome) loadLive(list, meta);
    }, REFRESH_MS);

    await loadLive(list, meta);
}