const NAV_PARENT = { team: 'teams', match: 'fixtures' };
const routes = {};

export const addRoute = (path, view) => {
  routes[path] = view;
};

export function startRouter(root) {
  const render = async () => {
    const path = location.hash.slice(1) || '/';
    const [, page, param] = path.split('/');

    const view = routes[`/${page}`] ?? routes['/'];
    await view(root, param);

    const section = NAV_PARENT[page] ?? page;
    document.querySelectorAll('nav a').forEach((a) =>
      a.classList.toggle('active', a.getAttribute('href') === `#/${section}`),
    );
  };

  window.addEventListener('hashchange', render);
  window.addEventListener('leaguechange', render);

  render();
}