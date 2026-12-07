# Matchday Hub ⚽

Soccer fixtures, live scores and stats for Europe's top five leagues, all in one place.

**Live site:** https://jacamposp.github.io/matchday-hub/
**Project board:** https://trello.com/b/GzTRn9t0/matchday-hub-wdd-330-final-project

> Final project for **WDD 330 – Web Frontend Development II** (BYU-Idaho).
> 🚧 Work in progress. See [Roadmap](#roadmap).

---

## About

There's a lot of soccer information out there, but it's scattered across many sites and the data doesn't always match. Matchday Hub puts the important information in one clean, accessible app. It's built for casual fans who want a quick look at scores and standings, and for dedicated fans who follow specific teams and leagues.

## Features

| Feature | Description |
| --- | --- |
| **Live Scores** | Matches being played right now, with minute and score. Auto-refreshes every 5 minutes while the tab is visible, plus a manual refresh button. |
| **League Selector** | Switch between Premier League, La Liga, Serie A, Bundesliga and Ligue 1. The last league you picked is remembered. |
| **Standings** | Full 2024 league table with points, goal difference and recent form (W/D/L badges). |
| **Fixtures & Results** | 2024 season results filtered by matchday or date. |
| **Match Details** | Goals, cards and lineups for a single match. |
| **Team Profile** | Team crest, banner and squad grouped by position. |
| **Top Scorers** | Leading goal scorers of the selected league. |
| **Favorite Teams** | Star your teams so their matches show up first on Home. Saved on your device with no account needed. |

## Tech Stack

- **HTML, CSS and vanilla JavaScript** (ES modules, no framework, no build step)
- **Hash-based router** for a single-page experience
- **localStorage** for preferences, favorites and cached API responses
- **ESLint** (flat config) for code quality
- **GitHub Actions** to deploy to GitHub Pages

### APIs

| API | Used for | Free-plan limits |
| --- | --- | --- |
| [API-Football](https://www.api-football.com/) | Live fixtures, standings, results, lineups, squads, top scorers | 100 requests/day; seasons 2022–2024 only |
| [TheSportsDB](https://www.thesportsdb.com/) | Team crests and banners | Public key, limited results |

Because the free plan doesn't cover the current season, **Live Scores use live data** and **every other view uses the 2024 season**, labeled clearly in the UI.

## Project Structure

```
matchday-hub/
├── index.html                 # Single-page shell: header, nav, <main>, bottom nav
├── css/
│   ├── styles.css             # Global styles, layout, components, breakpoints
│   └── animations.css         # LIVE pulse, fade-in, skeletons (reduced-motion aware)
├── js/
│   ├── main.js                # Entry point: wires everything together
│   ├── router.js              # Maps URL hashes to views
│   ├── config.example.js      # API key template (copy to config.js)
│   ├── utils.js               # Shared helpers: loading/error/empty states, formatting
│   ├── data/
│   │   └── leagues.js         # The five fixed leagues and season
│   ├── services/
│   │   ├── apiFootball.js     # All API-Football requests
│   │   ├── sportsDb.js        # Crests and banners from TheSportsDB
│   │   └── storage.js         # localStorage: preferences, cache, request counter
│   ├── components/
│   │   └── leagueSelector.js  # League dropdown
│   └── views/                 # One file per page (home, standings, fixtures, match, team)
├── eslint.config.js
└── .github/workflows/deploy.yml
```

## Getting Started

### Prerequisites

- A free API key from [API-Football](https://dashboard.api-football.com/) (api-sports.io, **not** RapidAPI)
- Node.js (only needed for ESLint and the local server)

### Run locally

```bash
git clone https://github.com/jacamposp/matchday-hub.git
cd matchday-hub
cp js/config.example.js js/config.js   # then paste your API key into config.js
npx serve .
```

Open the URL it prints (usually `http://localhost:3000`).

> ES modules don't load over `file://`, so the app must be served from a local server.

### Lint

```bash
npm install
npm run lint
```

## Deployment

The site deploys to GitHub Pages through GitHub Actions on every push to `main`.

1. Add the key as a repository secret: **Settings → Secrets and variables → Actions → `API_FOOTBALL_KEY`**.
2. Set **Settings → Pages → Source** to **GitHub Actions**.
3. The workflow generates `js/config.js` from the secret, then publishes the site.

## Working Within the API Limits

- Responses from the finished 2024 season are cached in localStorage with a timestamp and reused for several days.
- Live scores are always fetched fresh, but only every 5 minutes and only while the tab is visible.
- A daily request counter shows saved data and a notice once the limit is reached.
- The five leagues are hard-coded so no requests are spent loading them.

### About the API key

This is a vanilla front-end app with no backend, so the API key is always visible in the browser's network requests. The key is kept out of the repository and injected at deploy time. It's a free-plan key with no billing attached, so this is an accepted risk for this project.

## Accessibility

- WCAG AA color contrast across the palette
- W/D/L badges always show a letter, never color alone
- Visible focus outlines on every interactive element
- Keyboard navigable
- Animations disabled under `prefers-reduced-motion: reduce`

## Roadmap

- [ ] **Week 5:** Project setup, router, league selector, Home with Live Scores
- [ ] **Week 6:** Standings, Top Scorers, Fixtures, Match Details, Team Profile, Favorite Teams, caching
- [ ] **Week 7:** Responsive layouts, graphic identity, animations, accessibility pass, final deploy

Progress is tracked on the [Trello board](https://trello.com/b/GzTRn9t0/matchday-hub-wdd-330-final-project).

## Credits

- Soccer data by [API-Football](https://www.api-football.com/)
- Team images by [TheSportsDB](https://www.thesportsdb.com/)
- Fonts: [Montserrat](https://fonts.google.com/specimen/Montserrat) and [Inter](https://fonts.google.com/specimen/Inter) from Google Fonts

## Author

**Yoel Alberto Campos Porras (Joel Campos)**
[GitHub](https://github.com/jacamposp) · [LinkedIn](https://www.linkedin.com/in/joelcamposp/) · [Portfolio](https://joecpdev.vercel.app/)