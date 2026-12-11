# Apoorva Handlooms

Launch workspace for a medium-size handloom shop in Mangalagiri, target 1 March 2027.

The dashboard is organised around six goals: **Knowledge, Budget, Quality, Profit, Marketing, Competition**. Each goal tab opens a live dashboard computed from the CSVs, followed by its notes.

| Goal | Dashboard | Edit these |
|---|---|---|
| Knowledge | Flashcards, study topics | `knowledge/`, `knowledge-te/`, `data/flashcards.csv` |
| Budget | Checks, planned vs spent, stock mix, scenarios | `data/budget.csv`, `data/budget_scenarios.csv`, `data/inventory_plan.csv` |
| Quality | Reject rate, colour tests, shrinkage | `plan/quality-standards.md`, `data/quality_log.csv` |
| Profit | Break-even calculator, 12-month projection, price sheet | `data/pricing.csv`, `data/operating_costs.csv`, `data/quotes.csv`, `data/sales_log.csv` |
| Marketing | Calendar, spend by month | `plan/marketing-plan.md`, `data/marketing_calendar.csv` |
| Competition | Price bands vs our plan, visit list | `plan/competition.md`, `data/competitors.csv` |

Tasks for all goals live in `data/tasks.csv` (column `goal`). Decisions are in `docs/decisions/`.

- Build and preview: `python3 scripts/build_site.py --serve`, then open http://localhost:8000
- The build prints data-check warnings (budget totals, 15% reserve, inventory plan vs stock line, task dates).
- Deploy: push to `main`; GitHub Pages rebuilds the site.
- The repo is public: keep private contacts and sensitive numbers out of it.
