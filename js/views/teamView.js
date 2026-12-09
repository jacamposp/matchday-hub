import { getTeam, getSquad } from '../services/apiFootball.js';
import { getTeamImages } from '../services/sportsDb.js';
import { currentLeague } from '../components/leagueSelector.js';
import { isFavorite, toggleFavorite } from '../services/storage.js';
import { loadingState, errorState, emptyState } from '../utils.js';

// Squad sections in the order of the wireframe
const POSITION_GROUPS = [
  ['Goalkeeper', 'Goalkeepers'],
  ['Defender', 'Defenders'],
  ['Midfielder', 'Midfielders'],
  ['Attacker', 'Attackers'],
];

const playerCard = (p) => `
  <li class="player-card">
    <img src="${p.photo}" alt="" width="40" height="40" loading="lazy">
    <div>
      <strong>${p.name}</strong>
      ${p.number ? `<span class="meta">#${p.number}</span>` : ''}
    </div>
  </li>`;

const squadSection = (players) => {
  if (!players?.length) return emptyState('The squad isn’t available for this team.');
  return POSITION_GROUPS.map(([position, label]) => {
    const group = players.filter((p) => p.position === position);
    return group.length
      ? `<h4 class="squad-group">${label}</h4><ul class="squad-grid">${group.map(playerCard).join('')}</ul>`
      : '';
  }).join('');
};

const favoriteLabel = (active) => (active ? '★ In favorites' : '☆ Add to favorites');

const teamHeader = ({ team, venue }, images) => {
  const details = [team.country, venue?.name, team.founded && `Founded ${team.founded}`]
    .filter(Boolean)
    .join(' · ');
  // Default gradient when TheSportsDB has no banner for this team
  const bannerStyle = images.banner ? `style="background-image: url('${images.banner}')"` : '';

  return `
    <div class="team-banner ${images.banner ? '' : 'team-banner--default'}" ${bannerStyle}></div>
    <div class="team-profile__header">
      <img src="${images.badge}" alt="${team.name} crest" width="96" height="96" class="team-profile__crest">
      <div>
        <h2>${team.name}</h2>
        <p class="meta">${details}</p>
      </div>
      <button type="button" class="btn favorite-btn" aria-pressed="${isFavorite(team.id)}">
        ${favoriteLabel(isFavorite(team.id))}
      </button>
    </div>`;
};

export async function teamView(root, teamId) {
  root.innerHTML = `
    <a href="#/teams" class="back-link">‹ All teams</a>
    <div id="team-content">${loadingState()}</div>`;

  const content = root.querySelector('#team-content');

  if (!teamId) {
    content.innerHTML = emptyState('No team selected.', '<a href="#/teams">Browse teams →</a>');
    return;
  }

  try {
    // The squad can fail on its own without hiding the team header
    const [teamData, squad] = await Promise.all([
      getTeam(teamId),
      getSquad(teamId).catch(() => null),
    ]);

    if (!teamData) {
      content.innerHTML = emptyState('Team not found.', '<a href="#/teams">Browse teams →</a>');
      return;
    }

    const images = await getTeamImages(teamData.team, currentLeague());

    content.innerHTML = `
      <section class="team-profile">
        ${teamHeader(teamData, images)}
        <section class="squad">
          <h3>Squad</h3>
          ${squadSection(squad)}
        </section>
      </section>`;

    const favoriteBtn = content.querySelector('.favorite-btn');
    favoriteBtn.addEventListener('click', () => {
      const active = toggleFavorite(teamData.team);
      favoriteBtn.setAttribute('aria-pressed', String(active));
      favoriteBtn.textContent = favoriteLabel(active);
    });
  } catch (err) {
    content.innerHTML = errorState(err.message);
  }
}
