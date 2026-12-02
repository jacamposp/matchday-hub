import { qs, qsa, renderMessage } from './utils.js';

const routes = new Map();

export function addRoute(path, view) {
  routes.set(path, view);
}

function parseHash() {
  // "#/team/33" -> { path: 'team', params: ['33'] }
  const [path = '', ...params] = location.hash.replace(/^#\/?/, '').split('/');
  return { path: path || 'home', params };
}

function setActiveLink(path) {
  qsa('.main-nav a').forEach((a) => a.classList.toggle('active', a.dataset.route === path));
}

async function render() {
  const app = qs('#app');
  const { path, params } = parseHash();
  const view = routes.get(path);

  setActiveLink(path);

  if (!view) {
    renderMessage(app, 'Page not found.', 'error');
    return;
  }

  renderMessage(app, 'Loading…', 'loading');
  try {
    await view(app, ...params);
  } catch (err) {
    console.error(err);
    renderMessage(app, err.message, 'error');
  }
  app.focus();
}

export function startRouter() {
  window.addEventListener('hashchange', render);
  render();
}
