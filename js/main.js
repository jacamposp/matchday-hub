import { addRoute, startRouter } from './router.js';
import { renderLeagueSelector } from './components/leagueSelector.js';
import { homeView } from './views/homeView.js';
import { standingsView } from './views/standingsView.js';
import { teamsView } from './views/teamsView.js';
import { fixturesView } from './views/fixturesView.js';
import { matchView } from './views/matchView.js';

const placeholder = (title) => async (root, id) => {
    root.innerHTML = `<h2>${title}${id ? ` ${id}` : ''}</h2><p>Coming in week 6.</p>`;
};

renderLeagueSelector(document.querySelector('#league-selector'));
addRoute('/', homeView);
addRoute('/standings', standingsView);
addRoute('/fixtures', fixturesView);
addRoute('/teams', teamsView);
addRoute('/match', matchView);
addRoute('/team', placeholder('Team'));
startRouter(document.querySelector('#app'));