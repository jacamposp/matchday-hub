import { getStandings } from '../services/apiFootball.js';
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

export async function standingsView(root) {
  root.innerHTML = `
    <section class="standings">
      <div class="section-header">
        <h2>Standings</h2>
        <p class="meta">Season ${SEASON}</p>
      </div>
      <div id="standings-content">${loadingState()}</div>
    </section>`;

  const content = root.querySelector('#standings-content');

  try {
    const teams = await getStandings(currentLeague());
    content.innerHTML = teams.length
      ? standingsTable(teams)
      : emptyState('No standings available for this league.');
  } catch (err) {
    content.innerHTML = errorState(err.message);
  }
}
