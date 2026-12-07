const routes = {};

export const addRoute = (path, view) => {
  routes[path] = view;
};

export function startRouter(root) {
  const render = async () => {
    const path = location.hash.slice(1) || '/';
    const view = routes[path] ?? routes['/'];
    await view(root);
    document.querySelectorAll('nav a').forEach((a) =>
      a.classList.toggle('active', a.getAttribute('href') === `#${path}`),
    );
  };
  window.addEventListener('hashchange', render);
  window.addEventListener('leaguechange', render);
  render();
}