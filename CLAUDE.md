# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Planning workspace for launching "Apoorva Handlooms", a medium-size handloom shop in Mangalagiri, Andhra Pradesh, targeting 2027-03-01. Research, planning and execution tracking all live here and are published as a dashboard on GitHub Pages (modelled on `~/Documents/ai-stock-market`). Not an application; no tests or linter.

## Commands

- Build dashboard: `python3 scripts/build_site.py` (writes gitignored `site/`)
- Build and serve on localhost:8000: `python3 scripts/build_site.py --serve`
- Deploy: push to `main`; `.github/workflows/pages.yml` rebuilds and publishes

## Architecture

- `data/*.csv` is the source of truth (tasks, budget, budget scenarios, inventory plan, pricing, operating costs, quotes, sales log, quality log, marketing calendar, competitors, suppliers, weaver interviews, flashcards). Edit the CSVs (not the site) to update the dashboard. Quote any CSV field that contains a comma.
- `research/*.md`, `plan/*.md` and `knowledge/*.md` (saree study notes) and `knowledge-te/*.md` (their Telugu translation, same filenames) are rendered under the Research, Plan, Knowledge and తెలుగు nav groups; the CSV files sit under Data.
- `scripts/build_site.py` copies `site_src/` plus the above into `site/`, writes `manifest.json` (file list, repo slug, last-updated dates) and prints data-check warnings. `site_src/app.js` (Chart.js, PapaParse, marked from cdnjs, no bundler) uses hash routes `#Group/item`.
- Navigation is goal-based: Overview, Knowledge, Budget, Quality, Profit, Marketing, Competition (each opens a computed dashboard, then its docs and CSVs), then Plan, Research, తెలుగు, Data. Group membership is the `buildGroups()` list in `app.js`; add new docs there if they belong to a goal.
- Dashboard logic expects: `tasks.csv` `id, task, phase, goal, due, status` (`done` marks completion; goal is one of the six goals or `Setup`); `budget.csv` `category, item, kind, planned, actual` (kind: stock, deposit, setup, running, reserve); `pricing.csv` `product, landed_cost, markup_pct, discount_pct` with product names matching `quotes.csv`; `operating_costs.csv` `item, monthly`; `marketing_calendar.csv` `date, event, action, channel, budget, phase, status`; `competitors.csv` price columns `cotton_saree_low/high`, `silk_saree_low/high` and `status` (`visited`).
- Knowledge topics must stay paired: a new `knowledge/NN-x.md` needs `knowledge-te/NN-x.md`.
- Decisions are logged as numbered files in `docs/decisions/`.
- Repo is public (Pages on private repos needs a paid GitHub plan), so keep sensitive numbers out of it.
