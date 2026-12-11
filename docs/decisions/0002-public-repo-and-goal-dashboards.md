# 0002: Public repo and goal-based dashboard

- Date: 2026-12-11
- Supersedes the "private repo" part of 0001: the repo is public because Pages on a private repo needs a paid plan. Keep personal details, contacts and negotiated prices that should stay private out of the repo; planning assumptions are fine.
- Decision: organise the dashboard around six goals (Knowledge, Budget, Quality, Profit, Marketing, Competition). Each goal tab opens a computed dashboard, followed by its plan notes and CSVs. Tasks carry a `goal` column so each goal shows its own progress.
- New data: `budget_scenarios.csv`, `pricing.csv`, `operating_costs.csv`, `sales_log.csv`, `quality_log.csv`, `marketing_calendar.csv`, `flashcards.csv`; `budget.csv` gains a `kind` column (stock, deposit, setup, running, reserve).
- `scripts/build_site.py` checks the CSVs (columns, task goals and dates, budget totals, the 15% reserve rule, inventory plan vs stock line) and prints warnings, which the Overview also shows.
