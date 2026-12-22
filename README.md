# AquaLoop-Planner-Product-Planning-and-Pricing-Tool
**Product:** AquaLoop, a self-cleaning UV-C water bottle that sterilises water and its own cap.
Plain HTML, CSS and JavaScript. No backend, no dependencies. Works on phone and laptop.
Made by:Tanya Tazeen Khan

## Features
| Requirement | Where |
|---|---|
| Idea board (add, edit, delete) | Ideas |
| Weighted scorecard that Ranks ideas | Scorecard (weights 1–5, scores 1–10) |
| 7-stage tracker | Stages |
| Pricing calculator vs competitor | Pricing |
| Internal and external pricing factors checklist | Factors |
| Break-even chart (SVG) | Break-even |
| Direct / indirect / dual distribution picker | Distribution |
| Print-friendly One-page summary | Summary + "Print summary" (print hides everything else) |
| localStorage + JSON export | Automatic save; "Export JSON" button |

## Formulas
- Weighted score % = Σ(weight × score) / (Σweights × 10) × 100
- Profit per unit = price − unit cost; margin = profit / price
- Break-even units = fixed costs / profit per unit (rounded up)

## Run locally
Open `index.html` in a browser.

## Deploy (live link)
Push to GitHub, then Settings → Pages → deploy from the `main` branch root.

## Demo video outline (2 min)
1. Add, edit and delete an idea (20s)
2. Change scores and show ranking (20s)
3. Move the stage tracker (10s)
4. Change prices and show break-even chart (30s)
5. Tick factors, pick distribution (15s)
6.  Print summary and export JSON (25s)
