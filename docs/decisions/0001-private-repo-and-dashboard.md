# 0001: Private repo with a CSV-driven dashboard

- Date: 2026-12-11
- Decision: Keep plans and numbers in a private GitHub repo. Data lives in `data/*.csv` and `research/`, `plan/` markdown; `scripts/build_site.py` builds a static dashboard published to GitHub Pages, as in ai-stock-market.
- Why: Work from any device with no build step; business numbers stay private.
- Caveat: Pages on a private repo needs a paid GitHub plan. Fallback is `python3 -m http.server` on the built `site/`.
