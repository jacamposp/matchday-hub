import { addRoute, startRouter } from './router.js';
import { renderLeagueSelector } from './components/leagueSelector.js';
import { homeView } from './views/homeView.js';
import { standingsView } from './views/standingsView.js';
import { teamsView } from './views/teamsView.js';
import { fixturesView } from './views/fixturesView.js';
import { matchView } from './views/matchView.js';
import { teamView } from './views/teamView.js';
import { DAILY_LIMIT } from './services/apiFootball.js';
import { getRequestCount } from './services/storage.js';

document.querySelector('.skip-link').addEventListener('click', (e) => {
  e.preventDefault();
  document.querySelector('#app').focus();
});

const requestCounter = document.querySelector('#request-count');
const quotaNotice = document.querySelector('#quota-notice');

const resetTime = () => {
  const now = new Date();
  const nextReset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return nextReset.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

const updateRequestCount = () => {
  requestCounter.textContent = `API requests today: ${getRequestCount()}/${DAILY_LIMIT}`;
};

const showQuotaNotice = () => {
  quotaNotice.textContent = `Daily data limit reached. Showing saved data until it resets at ${resetTime()}.`;
  quotaNotice.hidden = false;
  updateRequestCount();
};

window.addEventListener('requestcount', updateRequestCount);
window.addEventListener('quotalimit', showQuotaNotice);
updateRequestCount();
if (getRequestCount() >= DAILY_LIMIT) showQuotaNotice();

renderLeagueSelector(document.querySelector('#league-selector'));
addRoute('/', homeView);
addRoute('/standings', standingsView);
addRoute('/fixtures', fixturesView);
addRoute('/teams', teamsView);
addRoute('/match', matchView);
addRoute('/team', teamView);
startRouter(document.querySelector('#app'));