import { getFixture } from '../services/apiFootball.js';
import { loadingState, errorState, emptyState, roundLabel } from '../utils.js';

// Maps an API event to the badge shown in the wireframe (only goals and cards are shown)
const EVENT_BADGES = {
  'Normal Goal': { label: 'GOAL', className: 'goal' },
  Penalty: { label: 'PEN', className: 'goal' },
  'Own Goal': { label: 'OG', className: 'goal' },
  'Yellow Card': { label: 'YELLOW', className: 'yellow' },
  'Red Card': { label: 'RED', className: 'red' },
  'Second Yellow card': { label: 'RED', className: 'red' },
};

const eventMinute = ({ elapsed, extra }) => (extra ? `${elapsed}+${extra}'` : `${elapsed}'`);

const matchHeader = (f) => {
  const { home, away } = f.teams;
  const details = [f.fixture.status.long, roundLabel(f.league.round), f.fixture.venue?.name]
    .filter(Boolean)
    .join(' · ');

  return `
    <header class="match-header">
      <a href="#/team/${home.id}" class="match-header__team">
        <img src="${home.logo}" alt="" width="72" height="72">
        <span>${home.name}</span>
      </a>
      <div class="match-header__center">
        <p class="match-header__score">${f.goals.home ?? '-'} – ${f.goals.away ?? '-'}</p>
        <p class="meta">${details}</p>
      </div>
      <a href="#/team/${away.id}" class="match-header__team">
        <img src="${away.logo}" alt="" width="72" height="72">
        <span>${away.name}</span>
      </a>
    </header>`;
};

const eventRow = (e) => {
  const badge = EVENT_BADGES[e.detail];
  return `
    <li class="event-row">
      <span class="event-row__minute">${eventMinute(e.time)}</span>
      <span class="badge badge--${badge.className}">${badge.label}</span>
      <span class="event-row__player">${e.player.name ?? 'Unknown player'}</span>
      <span class="meta">${e.team.name}</span>
    </li>`;
};

const eventsSection = (events = []) => {
  const shown = events.filter((e) => EVENT_BADGES[e.detail]);
  return shown.length
    ? `<ul class="event-list">${shown.map(eventRow).join('')}</ul>`
    : emptyState('Events aren’t available for this match.');
};

const lineupCard = (lineup) => `
  <div class="lineup">
    <div class="lineup__header">
      <strong>${lineup.team.name}</strong>
      <span class="meta">${lineup.formation ?? ''}</span>
    </div>
    <ol class="lineup__players">
      ${lineup.startXI
        .map(({ player }) => `<li><span class="lineup__number">${player.number ?? ''}</span>${player.name}</li>`)
        .join('')}
    </ol>
  </div>`;

const lineupsSection = (lineups = []) =>
  lineups.length
    ? `<div class="lineups">${lineups.map(lineupCard).join('')}</div>`
    : emptyState('Lineups aren’t available for this match.');

export async function matchView(root, fixtureId) {
  root.innerHTML = `
    <a href="#/fixtures" class="back-link">‹ Back to fixtures</a>
    <div id="match-content">${loadingState()}</div>`;

  const content = root.querySelector('#match-content');

  if (!fixtureId) {
    content.innerHTML = emptyState('No match selected.', '<a href="#/fixtures">Browse fixtures →</a>');
    return;
  }

  try {
    const fixture = await getFixture(fixtureId);
    if (!fixture) {
      content.innerHTML = emptyState('Match not found.', '<a href="#/fixtures">Browse fixtures →</a>');
      return;
    }

    content.innerHTML = `
      ${matchHeader(fixture)}
      <div class="match-body">
        <section>
          <h2>Match events</h2>
          ${eventsSection(fixture.events)}
        </section>
        <section>
          <h2>Lineups</h2>
          ${lineupsSection(fixture.lineups)}
        </section>
      </div>`;
  } catch (err) {
    content.innerHTML = errorState(err.message);
  }
}
