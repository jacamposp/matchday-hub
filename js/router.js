const NAV_PARENT = { team: 'teams', match: 'fixtures' };
const PAGE_TITLES = {
  '': 'Home',
  standings: 'Standings',
  fixtures: 'Fixtures & Results',
  teams: 'Teams',
  team: 'Team profile',
  match: 'Match details',
};
const routes = {};

export const addRoute = (path, view) => {
  routes[path] = view;
};

export function startRouter(root) {
  const render = async ({ moveFocus = false } = {}) => {
    const path = location.hash.slice(1) || '/';
    const [, page, param] = path.split('/');

    const section = NAV_PARENT[page] ?? page;
    document.querySelectorAll('nav a').forEach((a) => {
      const isActive = a.getAttribute('href') === `#/${section}`;
      a.classList.toggle('active', isActive);
      if (isActive) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    document.title = `${PAGE_TITLES[page] ?? 'Home'} · Matchday Hub`;

    if (moveFocus) {
      window.scrollTo(0, 0);
      root.focus({ preventScroll: true });
    }

    const view = routes[`/${page}`] ?? routes['/'];
    await view(root, param);
  };

  window.addEventListener('hashchange', () => render({ moveFocus: true }));
  window.addEventListener('leaguechange', () => render());

  render();
}
