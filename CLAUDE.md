# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Planning workspace for launching "Apoorva Handlooms", a medium-size handloom shop in Mangalagiri, Andhra Pradesh, targeting 2027-03-01. Research, planning and execution tracking all live here and are published as a dashboard on GitHub Pages (modelled on `~/Documents/ai-stock-market`). Not an application; no tests or linter.

## Commands

- Build dashboard: `python3 scripts/build_site.py` (writes gitignored `site/`)
- Build and serve on localhost:8000: `python3 scripts/build_site.py --serve`
- Deploy: push to `main`; `.github/workflows/pages.yml` rebuilds and publishes

## Architecture

- `data/*.csv` is the source of truth for tasks, budget, suppliers, inventory plan and competitors. Edit the CSVs (not the site) to update the dashboard.
- `research/*.md`, `plan/*.md` and `knowledge/*.md` (saree study notes) and `knowledge-te/*.md` (their Telugu translation, same filenames) are rendered under the Research, Plan, Knowledge and తెలుగు nav groups; the CSV files sit under Data.
- `scripts/build_site.py` copies `site_src/` plus the above into `site/` and writes `manifest.json`; `site_src/app.js` builds a tab per manifest entry (Chart.js, PapaParse, marked from cdnjs, no bundler).
- Dashboard logic expects `tasks.csv` columns `status` (`done` marks completion) and `budget.csv` columns `category`, `planned`, `actual`.
- Decisions are logged as numbered files in `docs/decisions/`.
- Repo is public (Pages on private repos needs a paid GitHub plan), so keep sensitive numbers out of it.
