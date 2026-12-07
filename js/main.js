import { addRoute, startRouter } from './router.js';
import { renderLeagueSelector } from './components/leagueSelector.js';
import { homeView } from './views/homeView.js';

const placeholder = (title) => async (root) => {
    root.innerHTML = `<h2>${title}</h2><p>Coming in week 6.</p>`;
};

renderLeagueSelector(document.querySelector('#league-selector'));
addRoute('/', homeView);
addRoute('/standings', placeholder('Standings'));
addRoute('/fixtures', placeholder('Fixtures'));
addRoute('/teams', placeholder('Teams'));
startRouter(document.querySelector('#app'));