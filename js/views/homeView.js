import { LEAGUES } from '../leagues.js';
import { getLiveFixtures } from '../apiFootball.js';
import { getLeagueArt } from '../sportsDb.js';
import { getItem, setItem } from '../storage.js';
import { qs, escapeHTML, renderMessage } from '../utils.js';

async function renderLeagueSelector(container, selectedId, onSelect) {
  const arts = await Promise.all(LEAGUES.map((l) => getLeagueArt(l.dbId).catch(() => ({}))));

  container.innerHTML = [{ apiId: 'all', name: 'All' }, ...LEAGUES]
    .map((l, i) => {
      const badge = i > 0 && arts[i - 1]?.badge;
      return `
        <button type="button" data-id="${l.apiId}" aria-pressed="${String(l.apiId) === String(selectedId)}">
          ${badge ? `<img src="${badge}/tiny" alt="" loading="lazy">` : ''}
          ${escapeHTML(l.name)}
        </button>`;
    })
    .join('');

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (btn) onSelect(btn.dataset.id);
  });
}

function matchCard(f) {
  const { teams, goals, fixture } = f;
  return `
    <li class="match-card">
      <div class="team home">
        <img src="${teams.home.logo}" alt="" loading="lazy">
        <span>${escapeHTML(teams.home.name)}</span>
      </div>
      <div class="score">
        ${goals.home ?? 0} - ${goals.away ?? 0}
        <span class="minute">${fixture.status.elapsed ?? 0}'</span>
      </div>
      <div class="team away">
        <span>${escapeHTML(teams.away.name)}</span>
        <img src="${teams.away.logo}" alt="" loading="lazy">
      </div>
    </li>`;
}

async function renderLiveScores(container, selectedId) {
  renderMessage(container, 'Loading live scores…', 'loading');
  const ids = selectedId === 'all' ? LEAGUES.map((l) => l.apiId) : [selectedId];
  const fixtures = await getLiveFixtures(ids);

  if (!fixtures.length) {
    renderMessage(container, 'No live matches right now.');
    return;
  }
  container.innerHTML = `<ul class="match-list">${fixtures.map(matchCard).join('')}</ul>`;
}

export async function homeView(app) {
  let selected = getItem('selectedLeague', 'all');

  app.innerHTML = `
    <h1>Live Scores</h1>
    <div class="league-selector" role="group" aria-label="Select league"></div>
    <section id="live-scores" aria-live="polite"></section>`;

  const selector = qs('.league-selector', app);
  const scores = qs('#live-scores', app);

  await renderLeagueSelector(selector, selected, async (id) => {
    selected = id;
    setItem('selectedLeague', id);
    selector.querySelectorAll('button').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    await renderLiveScores(scores, id).catch((err) => renderMessage(scores, err.message, 'error'));
  });

  await renderLiveScores(scores, selected);
}
