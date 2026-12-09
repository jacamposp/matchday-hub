import { getStandings, getTopScorers } from '../services/apiFootball.js';
import { currentLeague } from '../components/leagueSelector.js';
import { SEASON } from '../data/leagues.js';
import { loadingState, errorState, emptyState } from '../utils.js';

const formBadges = (form) =>
  (form ?? '')
    .split('')
    .map((result) => `<span class="badge badge--${result}">${result}</span>`)
    .join('');

const formatGoalDiff = (diff) => (diff > 0 ? `+${diff}` : `${diff}`);

const standingRow = (t) => `
  <tr>
    <td>${t.rank}</td>
    <td>
      <a href="#/team/${t.team.id}" class="team-cell">
        <img src="${t.team.logo}" alt="" width="24" height="24" loading="lazy">
        ${t.team.name}
      </a>
    </td>
    <td>${t.all.played}</td>
    <td>${t.all.win}</td>
    <td>${t.all.draw}</td>
    <td>${t.all.lose}</td>
    <td>${formatGoalDiff(t.goalsDiff)}</td>
    <td><strong>${t.points}</strong></td>
    <td class="form">${formBadges(t.form)}</td>
  </tr>`;

const standingsTable = (teams) => `
  <div class="table-wrapper">
    <table class="standings-table">
      <caption class="visually-hidden">League table, season ${SEASON}</caption>
      <thead>
        <tr>
          <th scope="col">#</th>
          <th scope="col">Team</th>
          <th scope="col" title="Played">P</th>
          <th scope="col" title="Won">W</th>
          <th scope="col" title="Drawn">D</th>
          <th scope="col" title="Lost">L</th>
          <th scope="col" title="Goal difference">GD</th>
          <th scope="col" title="Points">Pts</th>
          <th scope="col">Form</th>
        </tr>
      </thead>
      <tbody>
        ${teams.map(standingRow).join('')}
      </tbody>
    </table>
  </div>`;

const TOP_SCORERS_LIMIT = 10;

const scorerItem = (p, index) => `
  <li class="scorer">
    <span class="scorer__rank">${index + 1}</span>
    <img src="${p.photo}" alt="" width="40" height="40" loading="lazy" class="scorer__photo">
    <div class="scorer__info">
      <strong>${p.name}</strong>
      <a href="#/team/${p.team.id}" class="meta">${p.team.name}</a>
    </div>
    <span class="scorer__goals" aria-label="${p.goals} goals">${p.goals}</span>
  </li>`;

async function loadStandings(container) {
  try {
    const teams = await getStandings(currentLeague());
    container.innerHTML = teams.length
      ? standingsTable(teams)
      : emptyState('No standings available for this league.');
  } catch (err) {
    container.innerHTML = errorState(err.message);
  }
}

async function loadTopScorers(container) {
  try {
    const scorers = await getTopScorers(currentLeague());
    container.innerHTML = scorers.length
      ? `<ol class="scorers-list">${scorers.slice(0, TOP_SCORERS_LIMIT).map(scorerItem).join('')}</ol>`
      : emptyState('No top scorers available for this league.');
  } catch (err) {
    container.innerHTML = errorState(err.message);
  }
}

export async function standingsView(root) {
  root.innerHTML = `
    <div class="standings-layout">
      <section class="standings">
        <div class="section-header">
          <h2>Standings</h2>
          <p class="meta">Season ${SEASON}</p>
        </div>
        <div id="standings-content">${loadingState()}</div>
      </section>
      <aside class="top-scorers">
        <div class="section-header">
          <h2>Top scorers</h2>
          <p class="meta">Season ${SEASON}</p>
        </div>
        <div id="scorers-content">${loadingState()}</div>
      </aside>
    </div>`;

  await Promise.all([
    loadStandings(root.querySelector('#standings-content')),
    loadTopScorers(root.querySelector('#scorers-content')),
  ]);
}
