# Budget scenarios (all figures are planning assumptions)

Range: Rs 15-20 lakh. The base plan in `data/budget.csv` is Rs 17.5 lakh. The three scenarios live in `data/budget_scenarios.csv` and are charted on the Budget dashboard.

| Scenario | Total | Opening stock | Reserve | Reserve share |
|---|---|---|---|---|
| Lean | 15.0L | 6.0L | 2.3L | 15.3% |
| Base | 17.5L | 7.0L | 2.75L | 15.7% |
| Stretch | 20.0L | 7.7L | 3.0L | 15.0% |

Change (2026-12-11): interiors trimmed from 3.0L to 2.75L in the base plan so the reserve meets the 15% rule, which the earlier split missed (2.5L was 14.3%).

## Where the money goes
- **Stock (40%)** turns back into cash as it sells. The rest does not.
- **Deposit** is mostly refundable but locked for the lease term.
- **Setup** (interiors, legal, launch) is spent once; profit must pay it back (see the Profit dashboard).
- **Running** covers staff and billing for the first 3 months.
- **Reserve** pays rent, electricity and other bills until monthly sales reach break-even.

## Rules of thumb
- Keep at least 15% of the total unspent as a buffer.
- Buy opening stock in tranches: about 60% at launch, the rest after 4-6 weeks of sales data.
- The reserve should cover at least 3 months of non-salary running costs (`data/operating_costs.csv`, about Rs 0.55L a month at the current assumptions) plus a slow first season.
- Replace every assumption with a real quote (`data/quotes.csv`) before committing money.
- Log every payment in the `actual` column of `data/budget.csv`; the dashboard shows planned vs spent.

## Funding questions (task 1)
- Own funds vs loan: Udyam registration helps with priority-sector loans; ask the bank about MUDRA and handloom-related schemes.
- If borrowing, add the EMI to `data/operating_costs.csv` so break-even includes it.
