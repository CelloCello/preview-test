# PR Preview To‑Do (React + Vite + MSW)

A minimal example of PR previews on GitHub Pages with a fully interactive React UI and no backend. API requests are mocked at runtime via MSW and an in‑memory DB when running under the PR preview URL.

## Highlights
- Per‑PR previews automatically deployed to GitHub Pages under `gh-pages/pr-preview/pr-<PR#>/`.
- Full UI + interaction demo: To‑Do CRUD works entirely in the browser using MSW + mockDB.
- Zero backend and zero cloud config; merge does not overwrite production because each PR has its own URL.
- Automatic cleanup: when a PR is closed or merged, its preview is removed.

## Tech Stack
- React 18 + TypeScript + Vite
- MSW v2 (service worker) with an in‑memory mock DB
- GitHub Actions + `rossjrw/pr-preview-action` (with a fallback deploy step)

## How It Works
1. When a PR is opened/updated, CI builds the app and deploys the build output to `gh-pages/pr-preview/pr-<PR#>/`.
2. The client detects if it’s running on a PR preview URL and starts MSW with handlers that mock `https://examples.com/api/*` requests.
3. The To‑Do app performs normal fetch calls to `https://examples.com/api/todos`, which are intercepted in preview to read/write from an in‑memory DB.
4. When the PR is closed (including merged), CI removes the corresponding preview directory.

Detection details:
- MSW is enabled when the URL path contains `/pr-preview/` (see `src/main.tsx`).
- You can also force mocks locally by setting `VITE_FORCE_PREVIEW=true`.

## Quick Start
Prerequisites: Node.js 20+

1) Install dependencies
```
npm install
```

2) Initialize MSW worker (generates `public/mockServiceWorker.js`)
```
npm run msw:init
```

3) Start the dev server
```
npm run dev
```

Optional: Force mocks locally
```
VITE_FORCE_PREVIEW=true npm run dev
```

Build and preview locally
```
npm run build
npm run preview
```

## CI / CD (PR Preview)
- Workflow: `.github/workflows/pr-preview.yml`
- Triggers: PR `opened`, `synchronize`, `reopened`, and `closed`.
- On open/update: install → `msw init` → build → deploy to `gh-pages/pr-preview/pr-<PR#>/`.
- On close/merge: skip build and remove the corresponding preview via `rossjrw/pr-preview-action`.

GitHub Pages setup:
- Settings → Pages → Branch: `gh-pages`. No custom domain needed.

Preview URL format:
```
https://<owner>.github.io/<repo>/pr-preview/pr-<PR_NUMBER>/
```

## Mock API
- Base URL used by the app: `https://examples.com/api`
- Endpoints mocked by MSW (in preview):
  - `GET    /todos` — list all
  - `POST   /todos` — create
  - `PUT    /todos/:id` — update title/completed
  - `DELETE /todos/:id` — delete
- Data is stored in memory and resets on page reload.

Key files:
- App bootstrap + preview detection: `src/main.tsx`
- To‑Do UI: `src/ui/App.tsx`
- API client: `src/utils/api.ts`
- MSW worker: `src/mocks/browser.ts` (note MSW v2 import: `msw/browser`)
- MSW handlers: `src/mocks/handlers.ts`
- In‑memory DB: `src/mocks/db.ts`
- Vite config (relative base for Pages): `vite.config.ts`

## Scripts
- `npm run dev` — start Vite dev server
- `npm run build` — type‑check + Vite build
- `npm run preview` — preview the production build
- `npm run msw:init` — generate `public/mockServiceWorker.js`

## Troubleshooting
- MSW v2 import error for `setupWorker`:
  - Ensure `src/mocks/browser.ts` imports from `msw/browser`, not `msw`.
- Service worker 404 under preview path:
  - `worker.start({ serviceWorker: { url: './mockServiceWorker.js' } })` and Vite `base: './'` ensure relative paths.
- Missing `public/mockServiceWorker.js`:
  - Run `npm run msw:init` locally or let CI do it before build.
- Preview URL 404:
  - Confirm GitHub Pages is enabled on the `gh-pages` branch and that the workflow completed successfully.

## Notes
- The app calls a placeholder API host (`examples.com`). In PR preview, MSW intercepts and serves responses from the in‑memory DB.
- No server or database is deployed; everything runs statically on GitHub Pages.
