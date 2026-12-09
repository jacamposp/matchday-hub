import { getStandings } from '../services/apiFootball.js';
import { currentLeague } from '../components/leagueSelector.js';
import { LEAGUES, SEASON } from '../data/leagues.js';
import { loadingState, errorState, emptyState } from '../utils.js';

const teamCard = (team) => `
  <li>
    <a href="#/team/${team.id}" class="team-card">
      <img src="${team.logo}" alt="" width="48" height="48" loading="lazy">
      <span>${team.name}</span>
    </a>
  </li>`;

export async function teamsView(root) {
  const leagueId = currentLeague();
  const league = LEAGUES.find((l) => l.id === leagueId);

  root.innerHTML = `
    <section class="teams">
      <div class="section-header">
        <h2>Teams</h2>
        <p class="meta">${league?.name ?? ''} · Season ${SEASON}</p>
      </div>
      <div id="teams-content">${loadingState()}</div>
    </section>`;

  const content = root.querySelector('#teams-content');

  try {
    const standings = await getStandings(leagueId);
    const teams = standings
      .map((row) => row.team)
      .sort((a, b) => a.name.localeCompare(b.name));

    content.innerHTML = teams.length
      ? `<ul class="teams-grid">${teams.map(teamCard).join('')}</ul>`
      : emptyState('No teams available for this league.');
  } catch (err) {
    content.innerHTML = errorState(err.message);
  }
}
