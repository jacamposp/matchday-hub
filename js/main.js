import { addRoute, startRouter } from './router.js';
import { homeView } from './views/homeView.js';
import { qs, renderMessage } from './utils.js';

const comingSoon = (name) => (app) => renderMessage(app, `${name} – coming soon.`);

addRoute('home', homeView);
addRoute('fixtures', comingSoon('Fixtures'));
addRoute('standings', comingSoon('Standings'));
addRoute('favorites', comingSoon('Favorites'));

// Mobile menu
const toggle = qs('.menu-toggle');
const nav = qs('#main-nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
});

qs('#year').textContent = new Date().getFullYear();

startRouter();
