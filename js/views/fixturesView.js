import { getRounds, getFixturesByRound, getFixturesByDate } from '../services/apiFootball.js';
import { currentLeague } from '../components/leagueSelector.js';
import { SEASON } from '../data/leagues.js';
import { getItem, setItem } from '../services/storage.js';
import { loadingState, errorState, emptyState } from '../utils.js';

const SEASON_START = '2024-08-01';
const SEASON_END = '2025-06-01';


const roundLabel = (round) =>
  round.startsWith('Regular Season') ? `Matchday ${round.split(' - ').pop()}` : round;

const formatDay = (iso) =>
  new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const groupByDay = (fixtures) =>
  fixtures.reduce((groups, f) => {
    const key = new Date(f.fixture.date).toDateString();
    (groups[key] ??= []).push(f);
    return groups;
  }, {});

const fixtureRow = (f) => {
  const { home, away } = f.teams;
  return `
    <li class="fixture-row">
      <span class="fixture-row__status">${f.fixture.status.short}</span>
      <span class="fixture-row__team fixture-row__team--home">
        ${home.name}
        <img src="${home.logo}" alt="" width="24" height="24" loading="lazy">
      </span>
      <span class="fixture-row__score">${f.goals.home ?? '-'} – ${f.goals.away ?? '-'}</span>
      <span class="fixture-row__team">
        <img src="${away.logo}" alt="" width="24" height="24" loading="lazy">
        ${away.name}
      </span>
      <a href="#/match/${f.fixture.id}" class="fixture-row__details"
         aria-label="Details: ${home.name} vs ${away.name}">Details ›</a>
    </li>`;
};

const fixturesList = (fixtures, emptyMessage) => {
  if (!fixtures.length) return emptyState(emptyMessage);
  return Object.values(groupByDay(fixtures))
    .map(
      (day) => `
        <h3 class="fixture-day">${formatDay(day[0].fixture.date)}</h3>
        <ul class="fixture-list">${day.map(fixtureRow).join('')}</ul>`,
    )
    .join('');
};

const roundControls = (rounds, current) => {
  const index = rounds.indexOf(current);
  return `
    <button type="button" class="btn btn--icon" data-step="-1"
            aria-label="Previous matchday" ${index === 0 ? 'disabled' : ''}>‹</button>
    <label for="round-select" class="visually-hidden">Matchday</label>
    <select id="round-select">
      ${rounds
        .map((r) => `<option value="${r}" ${r === current ? 'selected' : ''}>${roundLabel(r)}</option>`)
        .join('')}
    </select>
    <button type="button" class="btn btn--icon" data-step="1"
            aria-label="Next matchday" ${index === rounds.length - 1 ? 'disabled' : ''}>›</button>`;
};

const dateControls = (date) => `
  <label for="date-input" class="visually-hidden">Date</label>
  <input type="date" id="date-input" min="${SEASON_START}" max="${SEASON_END}" value="${date}">`;

export async function fixturesView(root) {
  const leagueId = currentLeague();
  // Each league remembers its own tab, matchday and date
  const stateKey = `fixturesState:${leagueId}`;
  const state = getItem(stateKey, { mode: 'round', round: null, date: '' });

  root.innerHTML = `
    <section class="fixtures">
      <div class="section-header">
        <h2>Fixtures &amp; Results</h2>
        <p class="meta">Season ${SEASON}</p>
      </div>
      <div class="fixtures-toolbar">
        <div class="tabs" role="group" aria-label="Browse fixtures by">
          <button type="button" class="tab" data-mode="round">Matchday</button>
          <button type="button" class="tab" data-mode="date">Date</button>
        </div>
        <div id="fixtures-controls" class="fixtures-controls"></div>
      </div>
      <div id="fixtures-content">${loadingState()}</div>
    </section>`;

  const controls = root.querySelector('#fixtures-controls');
  const content = root.querySelector('#fixtures-content');

  let rounds;
  try {
    rounds = await getRounds(leagueId);
  } catch (err) {
    content.innerHTML = errorState(err.message);
    return;
  }
  if (!rounds.length) {
    content.innerHTML = emptyState('No fixtures available for this league.');
    return;
  }
  // First visit (or a round that doesn't exist in this league): show the last matchday
  if (!rounds.includes(state.round)) state.round = rounds.at(-1);

  async function loadList() {
    content.innerHTML = loadingState();
    try {
      if (state.mode === 'round') {
        const fixtures = await getFixturesByRound(leagueId, state.round);
        content.innerHTML = fixturesList(fixtures, 'No matches for this matchday.');
      } else if (state.date) {
        const fixtures = await getFixturesByDate(leagueId, state.date);
        content.innerHTML = fixturesList(fixtures, 'No matches for this date.');
      } else {
        content.innerHTML = emptyState('Pick a date to see its matches.');
      }
    } catch (err) {
      content.innerHTML = errorState(err.message);
    }
  }

  async function update() {
    setItem(stateKey, state);
    root.querySelectorAll('.tab').forEach((tab) =>
      tab.setAttribute('aria-pressed', String(tab.dataset.mode === state.mode)),
    );
    controls.innerHTML =
      state.mode === 'round' ? roundControls(rounds, state.round) : dateControls(state.date);
    await loadList();
  }

  // Event delegation: one listener per container survives every re-render of its contents
  root.querySelector('.tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (!tab || tab.dataset.mode === state.mode) return;
    state.mode = tab.dataset.mode;
    update();
  });

  controls.addEventListener('click', (e) => {
    const arrow = e.target.closest('[data-step]');
    if (!arrow) return;
    state.round = rounds[rounds.indexOf(state.round) + Number(arrow.dataset.step)];
    update();
  });

  controls.addEventListener('change', (e) => {
    if (e.target.id === 'round-select') state.round = e.target.value;
    if (e.target.id === 'date-input') state.date = e.target.value;
    update();
  });

  await update();
}
