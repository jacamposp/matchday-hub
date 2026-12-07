import { LEAGUES, DEFAULT_LEAGUE } from '../data/leagues.js';
import { getSelectedLeague, setSelectedLeague } from '../services/storage.js';

export const currentLeague = () => getSelectedLeague(DEFAULT_LEAGUE);

export function renderLeagueSelector(container) {
    const selected = currentLeague();
    container.innerHTML = `
    <label for="league">League</label>
    <select id="league">
      ${LEAGUES.map(
        (l) => `<option value="${l.id}" ${l.id === selected ? 'selected' : ''}>${l.name}</option>`,
    ).join('')}
    </select>`;

    container.querySelector('select').addEventListener('change', (e) => {
        setSelectedLeague(Number(e.target.value));
        window.dispatchEvent(new CustomEvent('leaguechange'));
    });
}