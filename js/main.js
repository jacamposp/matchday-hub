import { addRoute, startRouter } from './router.js';
import { renderLeagueSelector } from './components/leagueSelector.js';
import { homeView } from './views/homeView.js';
import { standingsView } from './views/standingsView.js';
import { teamsView } from './views/teamsView.js';
import { fixturesView } from './views/fixturesView.js';
import { matchView } from './views/matchView.js';
import { teamView } from './views/teamView.js';

document.querySelector('.skip-link').addEventListener('click', (e) => {
  e.preventDefault();
  document.querySelector('#app').focus();
});

renderLeagueSelector(document.querySelector('#league-selector'));
addRoute('/', homeView);
addRoute('/standings', standingsView);
addRoute('/fixtures', fixturesView);
addRoute('/teams', teamsView);
addRoute('/match', matchView);
addRoute('/team', teamView);
startRouter(document.querySelector('#app'));