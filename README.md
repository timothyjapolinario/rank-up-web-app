# RankUp Public Website

The RankUp public frontend is a read-only leaderboard and official match history. It is built with React, TypeScript, TanStack Router, and Tailwind CSS. Public data is fetched at runtime from `https://data.timothy-apolinario.com/public.json`; the pages do not call the RankUp API.

## Run locally

```bash
npm install
npm run dev
```

Routes:

- `/` — hub leaderboard
- `/matches` — official match history, filterable by hub and player
- `/matches/:matchId` — match score and player rating changes
- `/sessions` — upcoming and other sessions for the selected hub

## Run the stack with Docker Compose

Keep this repository, `rank-up-admin-webapp`, and `rank-up-api` in the same parent directory. Start Docker Desktop in Linux container mode, then run these commands in PowerShell from this repository:

```powershell
Set-Location ../rank-up-api
Copy-Item .env.example .env
```

Set a strong local `MSSQL_SA_PASSWORD` in `.env`. If you already have a Compose SQL Server volume, use its existing password.

```powershell
docker compose up -d --build
```

For a fresh local database, apply the schema before using API-backed features:

```powershell
docker compose run --rm -e Database__Migrate=true api
```

An existing database may need a migration review before running this command.

- Public site with bundled sample data at http://localhost:3000
- Admin and its API proxy at http://localhost:3001
- API at http://localhost:8080/api/v1/hubs
- SQL Server at `localhost,1433`

Run `docker compose down` from `rank-up-api` to stop the stack. The SQL Server volume persists.

## Separate local admin app

The admin workspace is a separate project in `../rank-up-admin-webapp` and runs at [http://127.0.0.1:3001](http://127.0.0.1:3001). It stores admin data in the browser and does not require the API. After verifying results, export the public ZIP and publish its `public.json` to the data URL above.

## Public data

The remote JSON includes hubs, players with current records, and completed match results with team assignments and rating snapshots. The data host must allow browser requests from `https://rank-up.timothy-apolinario.com` by returning an appropriate `Access-Control-Allow-Origin` response header.

The async `HubService`, `LeaderboardService`, and `MatchService` contracts and their remote JSON implementation are defined in `src/services/publicDataService.ts`.

Sessions use the same public JSON. Add a top-level `sessions` array with `id`, `hubId`, `name`, `scheduledAt` (ISO 8601), and `status` (`1` scheduled, `2` completed, `3` cancelled). Older exports without this array show empty session lists. The admin exporter needs to include the array before its exports can populate the public Sessions page.

## Build

```bash
npm run build
```

## Deploy to GitHub Pages

The `Deploy to GitHub Pages` workflow builds and publishes this public website when changes are pushed to `master`. It does not deploy the separate admin app. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

The workflow builds for the custom domain at `https://rank-up.timothy-apolinario.com/` and statically prerenders the public routes. Match details are loaded from the remote dataset at runtime.
