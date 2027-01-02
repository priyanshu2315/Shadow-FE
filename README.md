# Shadow – web app

Schedule Bridge meetings that a cloud assistant attends. Every call has its own result and an optional summary.

- What it does: [docs/PRODUCT.md](docs/PRODUCT.md) (working name there: MeetPilot)
- How the code is organised: [docs/FRONTEND_ARCHITECTURE.md](docs/FRONTEND_ARCHITECTURE.md)
- The API it uses: [docs/FRONTEND_API.md](docs/FRONTEND_API.md), for photo galleries [docs/PHOTO_AVATAR.md](docs/PHOTO_AVATAR.md). Both are copies from the backend.

**Two modes.** The backend decides with `BRIDGE_MODE`, and the app follows `GET /bridge/config`:

- **Simulation:** all calls and summaries are invented. The app says so on every page and offers the simulation tools.
- **Live:** real meetings are joined with the agent token of the user. The simulation tools and everything about the demo are hidden.

| Answer of `/bridge/config` | What the app does |
|---|---|
| `browserConfigured: false` (live only) | “Bridge setup pending”: tokens and new schedules are locked |
| `executionEnabled: false` | “Scheduling is switched off”: new schedules are locked |
| `capabilities.….available: false` | Locks the switch and shows `reason` |

## Setup

You need Node.js 22.12 or newer and the running Shadow backend (API **and** worker).

1. `npm install`
2. Copy `.env.example` to `.env`.
3. `npm run dev`, then open http://localhost:5173

| Variable | Meaning |
|---|---|
| `VITE_API_URL` | Address of the API including `/api`, for example `http://localhost:4000/api`. Live updates use the same server without `/api` |

The backend must know the address of this app: `CORS_ORIGINS` (requests) and `FRONTEND_URL` (links in emails). Both default to `http://localhost:5173`.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server on port 5173 |
| `npm run lint` | Code checks |
| `npm test` | Unit tests. `npm test -- tests/time.test.js` runs one file |
| `npm run build` | Production files in `dist/`. Needs `VITE_API_URL` |
| `npm run preview` | Serves `dist/` on port 5173 |

Hosting: serve `dist/` as static files and answer every unknown path with `index.html`.

## First try (simulation)

1. Create an account and connect Bridge: choose **Use Demo Token**, then **Save Connection**.
2. Create a schedule. The link field shows an example of an accepted link. It depends on `BRIDGE_MEETING_LINKS` of the backend.
3. Open **Simulation tools** and move the demo clock past the call. The result and the summary appear by themselves.

**Load demo data** on the same page fills the account with examples. It deletes everything in the account first.

## How data flows

`Page → useFetch → thunk → service → api.js → axiosClient`

- **Lists** keep their state (page, sorting, search, filters) only in the address. `useTableQuery` reads and writes it; `ResourceList` does the rest.
- **Live updates:** a Socket.IO event or a successful change raises `state.live.version`. `useFetch` then reloads quietly whatever is visible.
- **Errors** are turned into `{ status, code, message }` and shown in `axiosClient.js`. Requests sent with `silent` show the message on the screen instead.
- **Bridge agent token:** it exists only in the form of the Bridge page. Thunks receive a function that reads it, because their arguments are visible in Redux DevTools. Never put the token itself into an action, the store, an address or a log.
- **Time:** meetings use the demo clock of the user. Take the current time from `useNow()`, never from `new Date()`.
- **Actions** are shown according to `allowedActions` of each record.
- **Schedule form:** create and edit share the sections in `ScheduleFields.jsx` and their `ScheduleLayout`: inputs on the left, media, summary and alerts on the right, preview and buttons below. All inputs of a new schedule must fit on a 1366×768 screen without scrolling, so keep hints short.

## Photo galleries

On **Photo Galleries** the user takes or uploads 5 to 7 photos and saves them under a name, for example Office or Home. A scheduler then offers the galleries under **Camera**, and the agent plays the chosen one as its video, always with the label “AGENT”.

- Browsers open the camera only on `https://` and on localhost. On a plain `http://` address the page says so and offers only the upload.
- `src/utils/photoPlayer.js` is a copy of the player of the backend. Change both together, or the preview no longer shows what the others see.
- The field `photoGalleryId` is sent only when a gallery is chosen, and the choice appears only when `capabilities.photoAvatar` is available. So the app still works with a backend without galleries.

## Choices where the documents differ

- PRODUCT.md suggests TypeScript, TanStack Query, Zustand and shadcn/ui. FRONTEND_ARCHITECTURE.md asks for JavaScript, Redux Toolkit and own Tailwind components. PRODUCT.md gives the architecture document priority for tooling, so that one is followed.
- FRONTEND_ARCHITECTURE.md was written for an admin panel. Its rules are used; its features that have no counterpart here are left out: roles and permissions, rich text, charts and the separate preview page (`sid` drafts). The API has no roles; `allowedActions` takes their place. The schedule form shows its preview below the fields.
- Additional libraries, approved: `socket.io-client`, `lucide-react`, `react-datepicker`, `vitest`.
- React Router stays on version 6 as required. `npm audit` reports advisories that are fixed only in version 7. They concern server rendering and redirects to addresses from user input. This app has neither: never pass an address from user input to `<Link>` or `navigate()`.

## Not available yet

Microphone, a real camera (only photo galleries) and mobile notifications. AI summaries and name alerts depend on the server: summaries need a Groq API key, both need their speech model. The app disables what is missing and shows the reason from the API.
