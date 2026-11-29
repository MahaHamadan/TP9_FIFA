# FOOTBALL HUB

A complete football federation management application built with **React 18**, **classic Redux**, **Redux Thunk**, **React Router 6** and **Bootstrap 5**. No backend, database or Redux Toolkit is used: every championship, club, player, match, user and favourite is stored in the Redux store.

The first page is a full-screen football-themed landing page. The management area is protected and only available after login.

![Football Hub landing page](docs/landing-preview.png)

---

## 1. Demo accounts

| Role | E-mail | Password |
|---|---|---|
| Super Admin | `admin@footballhub.ma` | `admin123` |
| Responsable compétitions | `manager@footballhub.ma` | `manager123` |

The login screen also contains a one-click **“Utiliser le compte de démonstration”** button. Registration creates a new session immediately and redirects to `/dashboard`.

> These credentials are intentionally stored in the local demo data. This project is a client-side academic project and is not intended for production authentication.

---

## 2. Installation & running

Requirements: **Node.js 18+** and npm.

```bash
npm install
npm run dev
```

Open the URL printed by Vite (by default `http://localhost:5173`).

Production build:

```bash
npm run build
npm run preview
```

Alternative local preview of the generated `dist/` folder:

```bash
npm run build
npm run serve:dist
```

Redux/data-integrity checks:

```bash
npm run verify:store
```

The store test verifies the seeds, every relationship, the standings calculation, all CRUD thunks, login/logout/registration and the favourite feature.

---

## 3. Main routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing page — “MANAGE THE GAME.” |
| `/login` | Public | Login |
| `/register` | Public | Registration |
| `/dashboard` | Protected | Statistics, standings, top scorers, fixtures, favourites |
| `/championnats` | Protected | Championships list |
| `/championnats/add` | Protected | Add championship |
| `/championnats/:id` | Protected | Championship details |
| `/championnats/edit/:id` | Protected | Edit championship |
| `/clubs` | Protected | Clubs list, championship filter, squad-size filter, search |
| `/clubs/add` | Protected | Add club |
| `/clubs/:id` | Protected | Club profile, squad and match history |
| `/clubs/edit/:id` | Protected | Edit club |
| `/joueurs` | Protected | Players list, search and filters |
| `/joueurs/add` | Protected | Add player |
| `/joueurs/:id` | Protected | Player profile and statistics |
| `/joueurs/edit/:id` | Protected | Edit player |
| `/matches` | Protected | Match list, calendar and filters |
| `/matches/add` | Protected | Schedule a match |
| `/matches/:id` | Protected | Match details and quick score update |
| `/matches/edit/:id` | Protected | Edit a match |
| `*` | Public | Styled 404 page |

Authentication redirects:
- Unauthenticated access to a protected route → `/login`, preserving the requested route.
- Successful login/registration → `/dashboard` (or the originally requested protected route).
- Logout → landing page `/`.

---

## 4. Included features

### Landing experience
- Full-screen original stadium illustration.
- Original **FOOTBALL HUB** identity and crests (no official FIFA branding).
- Hero title, live next-fixture card, animated ticker and feature sections.
- Public navigation to login and registration.
- Responsive layout and motion-reduced accessibility support.

### Authentication
- Registration, login, logout and validation messages.
- Redux-managed session (`authReducer`).
- Protected and public-only route guards.
- Authentication errors and loading states.
- Simulated latency through Redux Thunk.

### Dashboard
- Five statistics cards: clubs, players, championships, matches, upcoming matches.
- Next-match spotlight.
- League standings computed from finished matches.
- Top scorers.
- Upcoming matches and latest results.
- Favourite clubs.
- Quick actions.

### Championships
- Full list, details, add, edit and guarded delete.
- Country and season, club/player/match counts.
- Championship standings and top scorer.
- Clubs and calendar for each competition.

### Clubs
- Full list with search.
- Filter by championship.
- Filter by number of players (`0`, `1–2`, `3+`).
- Favourites filter.
- Sorting by name, squad size or city.
- Club profile with logo, league, city, standings position, squad table, top scorer and match history.
- Add/edit with championship affiliation and logo preview.
- Guarded deletion when players or matches are still linked.

### Players
- Full list with search and filters by club and position.
- Sorting by name, goals, age or shirt number.
- Player profile with personal details, club, statistics, performance bars, teammates and club matches.
- Add/edit with club assignment, duplicate shirt-number validation and statistics.
- Delete confirmation.

### Matches
- Match list with search, championship filter, club filter and status tabs.
- Interactive month calendar; selecting a date shows its matches.
- Schedule add and edit forms with two club selectors, date, stadium, status and score.
- Match details with scoreboard, information, recent form and quick score management.
- Scores update the championship standings immediately.
- Delete confirmation.

### UX details
- All deletes require a custom confirmation modal.
- Empty states, loading feedback, validation messages and error boundary.
- Responsive sidebar, mobile overlay and top bar.
- Bootstrap 5 grids/utilities and custom CSS.
- Hover animations, football-themed colour palette and consistent typography.

---

## 5. Redux (classic) architecture

```
src/redux/
  actions/
    actionUtils.js
    authActions.js
    leagueActions.js
    clubActions.js
    playerActions.js
    matchActions.js
    types.js
  reducers/
    authReducer.js
    leagueReducer.js
    clubReducer.js
    playerReducer.js
    matchReducer.js
    index.js          ← combineReducers
  initialData.js
  selectors.js
  store.js            ← createStore + applyMiddleware(thunk, loggerMiddleware)
src/middlewares/
  loggerMiddleware.js
```

- **No Redux Toolkit.** The store uses `createStore`, `combineReducers`, `applyMiddleware`, classic action creators and plain reducers.
- `redux-thunk` powers the asynchronous CRUD and authentication actions with a small simulated delay.
- The custom logger middleware prints the previous state, dispatched action and next state for every action in the browser console.
- `useSelector` and `useDispatch` are used across all pages.
- All domain state lives in Redux. Local `useState` is only used for temporary form controls, search fields and UI state such as “sidebar open”.
- A club’s players are derived from `player.clubId`, which keeps the association normalised and prevents duplicated/inconsistent lists. The club profile displays this derived squad.
- Deleting a championship or club is blocked while dependants exist. Deleting a match updates the computed standings and results.

### Initial data

- 4 championships: Botola Pro, Ligue 1, LaLiga, Premier League.
- 10 clubs including Raja Casablanca, Wydad AC, AS FAR, RS Berkane, Paris Saint-Germain, Olympique Lyonnais, Real Madrid, FC Barcelone, Manchester City and Arsenal.
- 23 players with positions, shirt numbers, nationalities and statistics.
- 12 matches (finished and scheduled) with consistent club relationships.
- 2 seeded demo users, plus any account created through the registration form.

Match dates are generated relative to the current date when the app starts, so upcoming fixtures and recent results always make sense for a demo.

---

## 6. Project structure

```text
football-hub/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── docs/
│   └── landing-preview.png
├── public/
│   ├── favicon.svg
│   └── assets/
│       ├── stadium-hero.svg
│       └── clubs/
│           ├── raja.svg
│           ├── wydad.svg
│           ├── far.svg
│           ├── berkane.svg
│           ├── psg.svg
│           ├── lyon.svg
│           ├── real.svg
│           ├── barca.svg
│           ├── city.svg
│           ├── arsenal.svg
│           └── default.svg
├── scripts/
│   ├── serve-dist.mjs
│   └── verify-store.mjs
└── src/
    ├── index.js
    ├── App.js
    ├── styles.css
    ├── styles/
    │   ├── base.css
    │   ├── landing.css
    │   ├── auth.css
    │   ├── shell.css
    │   ├── dashboard.css
    │   ├── modules.css
    │   ├── matches.css
    │   └── responsive.css
    ├── components/
    │   ├── AlertBanner.jsx
    │   ├── AppShell.jsx
    │   ├── AuthLayout.jsx
    │   ├── Brand.jsx
    │   ├── ClubLogo.jsx
    │   ├── ConfirmModal.jsx
    │   ├── EmptyState.jsx
    │   ├── EntityNotFound.jsx
    │   ├── ErrorBoundary.jsx
    │   ├── LoadingScreen.jsx
    │   ├── MatchCalendar.jsx
    │   ├── MatchListItem.jsx
    │   ├── MatchStatusBadge.jsx
    │   ├── PageHeader.jsx
    │   ├── PlayerAvatar.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── PublicOnlyRoute.jsx
    │   ├── ScrollToTop.jsx
    │   ├── StandingsTable.jsx
    │   ├── StatCard.jsx
    │   └── TopScorers.jsx
    ├── middlewares/
    │   └── loggerMiddleware.js
    ├── pages/
    │   ├── LandingPage.jsx
    │   ├── LoginPage.jsx
    │   ├── RegisterPage.jsx
    │   ├── DashboardPage.jsx
    │   ├── NotFoundPage.jsx
    │   ├── championships/
    │   │   ├── ChampionshipsPage.jsx
    │   │   ├── ChampionshipDetailPage.jsx
    │   │   └── ChampionshipFormPage.jsx
    │   ├── clubs/
    │   │   ├── ClubsPage.jsx
    │   │   ├── ClubDetailPage.jsx
    │   │   └── ClubFormPage.jsx
    │   ├── players/
    │   │   ├── PlayersPage.jsx
    │   │   ├── PlayerDetailPage.jsx
    │   │   └── PlayerFormPage.jsx
    │   └── matches/
    │       ├── MatchesPage.jsx
    │       ├── MatchDetailPage.jsx
    │       └── MatchFormPage.jsx
    ├── redux/
    │   ├── actions/ (6 files)
    │   ├── reducers/ (6 files)
    │   ├── initialData.js
    │   ├── selectors.js
    │   └── store.js
    └── utils/
        └── football.js
```

---

## 7. How the main flows work

1. **Login:** `LoginPage` dispatches `loginUser` (thunk). The thunk validates credentials against `auth.users`, dispatches request/success/failure actions and returns the safe user. `ProtectedRoute` reads `state.auth.currentUser`.
2. **CRUD:** Each list/form dispatches a thunk from `redux/actions`. The thunk simulates latency, generates a consistent id and dispatches a plain success action; the matching reducer updates its slice immutably.
3. **Standings:** `utils/football.js → getStandings` filters finished matches for the championship, applies 3/1/0 points and sorts by points, goal difference, goals scored and name.
4. **Delete safety:** The page checks associated clubs, players or matches before opening the confirmation modal. Related data cannot be orphaned.
5. **Logger:** Open the browser console; each action is grouped with previous state, action and next state.

---

## 8. Notes

- The project uses JavaScript and `.jsx` files for React components; there is no TypeScript.
- Bootstrap 5 and Bootstrap Icons provide the base system; the custom visual identity lives in `src/styles/`.
- Original stadium and club crest SVGs were created for this project to avoid using copyrighted federation or FIFA assets.
- Data resets when the page is reloaded, because the brief specifies a backend-free Redux-only store. Registration, login and favourites are maintained for the current Redux session.
