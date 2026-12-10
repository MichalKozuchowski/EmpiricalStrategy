# Is Iowa's 50% liquor markup the right price?

MGT 634 (Empirical Strategy with AI), final project, Fall 2026.
- **Deadlines:** all materials due **before class Thu Dec 10**; 15-minute presentations Dec 10 / Dec 15.
- The brief and our approved Nov 17 proposal are summarized in `docs/project_plan.md`.

## The question (as approved)
Iowa is the **sole wholesaler of spirits**. It buys from suppliers and resells to about 2,200 private stores at the supplier's price **plus a 50% markup**, the same price everywhere (Iowa Code §123.24). **Is 50% the right markup?** We ask it three ways:
1. **Right for revenue?** How much do buyers react to price, and what markup would bring in the most money (the textbook inverse-elasticity rule)?
2. **Right for drinking?** Could the same revenue be raised in a way that cuts drinking? Bill **HF 830 (2025)** proposes a **minimum unit price** ($0.50 per 18 ml of alcohol) under the 50% markup; the alternative is a markup per liter of alcohol.
3. **Right when costs change?** Tariffs raised suppliers' costs in 2019 (25%) and 2025–26 (10–15%). A percentage markup multiplies any cost increase that reaches Iowa. Who paid?

This follows Seim & Waldfogel's (AER 2013) question for Pennsylvania's liquor monopoly, profit vs welfare (`docs/literature.md`), applied to pricing rather than store locations.

**What changed since the proposal:** we planned to estimate the revenue-maximizing markup from a nested-logit substitution model. That model could not be identified (`08`, review 1), so the answer uses the markup rule with every elasticity estimate we have (`13`) plus simulations reported as ranges. Supplier cost cannot instrument price, as proposed, because Iowa's price is exactly 1.5 × cost (the first stage is an identity); the 2019 tariff is used as the price instrument instead (`12`).

## Headline
> **50% is a choice to keep liquor cheap, not a revenue maximum.** Iowa buyers react little to price (elasticity −0.2 to −0.9), while a 50% markup maximizes revenue only at −3. Each extra 10 points of markup would raise about $26M a year, paid almost entirely by buyers. If Iowa wants less drinking at the same revenue, the state agency can tilt markups toward strong, cheap liquor within the 50% average it already has (§123.24(2)(b)); a minimum price as written in HF 830 would hand suppliers $27–53M a year.

## Headline findings so far (details in `output/`, `docs/data_notes.md`)
| Result | Evidence |
|---|---|
| **2019 tariffs: about half reached Iowa.** Single-malt Scotch **+5.4%** (0.052 log points) and covered EU/UK liqueurs **+6.5%** (0.063) vs untariffed products; flat pre-trends; **single malt stayed up** after the 2021 suspension (the liqueur gap shrank to +4.4% by 2022–23); **placebo** (Irish whiskey, not covered) +1.3% $-weighted (−0.4% unweighted). The step lands in Feb 2020 (+4.7%), before Iowa's first COVID case, and is unchanged (+5.5%) without bourbon/Tennessee/rye controls (`12`). Using US customs values (Census, dutiable lines): **pass-through 45% (95% CI 30–61%) for single malt, 49% for liqueurs**. Per 750 ml bottle: $3.43 duty → Iowa supplier cost +$1.55 → **Iowa price +$2.32**, of which $0.77 is extra state margin | `04`, `11`, `fig_tariff2019_event_study.png`, `customs_passthrough.md` |
| **2025–26 tariffs were not passed on** through Oct 2026: UK/EU prices moved −1.6% to +0.9% vs US/Mexico/Canada spirits across all five tariff regimes. With group-specific trends, at most +1–2.5% (full pass-through: about +6%). There was no hidden pass-through through re-numbered products | `06`, `fig_tariff2025_event_study.png` |
| **Iowa demand is inelastic:** own-price elasticity **−0.63** (within-item logit), **−0.2 to −0.4** around 2,116 list-price increases (of 2,811 events), and **−0.83 (SE 0.91)** with the 2019 tariff as the price instrument. **Stores stock up** about +3% the month before an increase. By spirit type −0.56 (whiskey) to −1.1 (brandy); tequila comes out wrong-signed (+0.94), a sign that price rises coincided with demand growth | `05`, `07`, `12`, `13`, `fig_elasticity_summary.png` |
| **The 50% markup is far below the revenue maximum.** Lerner rule: 50% is revenue-maximizing only if the elasticity is −3; at |e| < 1 a higher price always raises revenue. Central case: 60% → +$26M/yr for the state (range $21–27M), −1.0% pure alcohol, buyers pay $28M more. Different markups by spirit type (Ramsey) barely matter (≤ $1.1M) because spirit types react alike | `13`, `markup_policy.md`, `fig_markup_arithmetic.png` |
| **HF 830 minimum unit price** binds on **48% of liters** (cheap handles +60–160%). Pure alcohol falls **−2% to −11%**: the cheapest quartile −12%, pricier tiers *gain*. Scotland's MUP cut sales about 3%, near our low end | `09`, `counterfactuals.md` |
| **Who gets the HF 830 money depends on suppliers.** If they keep their prices, the state gains **+$44–60M/yr** (on $139M). If they raise prices to the floor, as the bill's formula lets them, the state gains only **+$13–26M** and suppliers **+$27–53M**. Border leakage costs $3–15M | `09` |
| **A revenue-neutral alcohol-content markup** (about $18 per liter of pure alcohol) cuts pure alcohol **1–7% at zero revenue cost** to the state. It is regressive: the cheapest quarter of bottles (by price per liter) gets +36% dearer and their buyers pay about $36M/yr more, while buyers of pricier bottles save about $39M. The average return on cost falls to 46–48%, within §123.24(2)(b)'s 50% average | `09`, `13`, `fig_who_pays_tiers.png` |
| Nested logit: neither our nest-count instruments nor the professor's class-20 spec (rival-vendor characteristics) gives valid estimates (price coefficient > 0). **Reported as a negative result**; σ is a sensitivity parameter | `05`, `08`, `docs/review_log.md` |

## Methods (second half of the course)
| Method | Where | Course reference |
|---|---|---|
| DiD / event studies: two tariff episodes, own price changes; customs-value pass-through | `04`, `06`, `07`, `11` | class 14 |
| IV / 2SLS: the 2019 tariff as a price instrument (Wald/2SLS); nested logit with BLP-style rival instruments; weak/invalid instrument diagnostics | `12`, `05`, `08` | class 15, class 20 lab |
| Logit / nested logit demand (Berry inversion), elasticities | `05`, `08`, `09` | classes 18–19 |
| Markup rule (Lerner / inverse elasticity, Ramsey by spirit type) and counterfactual simulation: uniform markups, HF 830, alcohol-based markup, who pays by price tier | `09`, `13` | classes 18–19, Seim & Waldfogel |

## How to run (laptop or cluster)
- Everything uses `uv`; run from `project/iowa_liquor/`.
- Data go **outside the repo**: set `IOWA_DATA_DIR`, or use the default `~/mgt634_data/iowa_liquor`.
- **Space:** about 5 GB raw + 1 GB built.
- **Speed:** DuckDB streams all heavy steps (4 GB memory cap, spills to disk), and the estimation code is plain numpy (`code/econ.py`). Every step runs in seconds to a few minutes on a laptop or one cluster core.

```
uv run --with requests python code/01_download.py                     # 2018-2026 sales + price list (~2 min)
uv run --with duckdb --with pandas --with pyarrow python code/02_build_panel.py   # dedupe + panels (~5 min)
uv run --with duckdb --with pandas --with matplotlib --with tabulate python code/03_descriptives.py
uv run --with duckdb --with pandas --with numpy --with matplotlib --with tabulate python code/04_tariff_2019_scotch.py
uv run --with duckdb --with pandas --with numpy --with tabulate python code/05_demand_first_pass.py
uv run --with duckdb --with pandas --with numpy --with matplotlib --with tabulate python code/06_tariff_2025.py
uv run --with duckdb --with pandas --with numpy --with matplotlib --with tabulate python code/07_price_change_events.py
uv run --with duckdb --with pandas --with numpy --with tabulate python code/08_nested_logit.py
uv run --with duckdb --with pandas --with numpy --with scipy --with tabulate python code/09_counterfactuals.py
uv run --with pandas --with matplotlib python code/10_slide_figures.py                 # slide charts from 09 output
uv run --with duckdb --with pandas --with numpy --with matplotlib --with requests --with tabulate python code/11_customs_passthrough.py   # needs a free Census API key
uv run --with duckdb --with pandas --with numpy --with matplotlib --with tabulate python code/12_tariff2019_iv_robustness.py
uv run --with duckdb --with pandas --with numpy --with scipy --with matplotlib --with tabulate python code/13_markup_policy.py
uv run --with matplotlib python code/14_elasticity_summary_fig.py     # needs 12's output
```
Only step 11 needs the Census API key (env `CENSUS_API_KEY` or `census_api_key.txt` in the data folder); all other steps run without it.
**On the Yale cluster (no `uv`):**
1. Install once: `python -m pip install --user duckdb pyarrow pandas numpy scipy matplotlib tabulate requests`.
2. Run everything in order with `python code/run_all.py`. To run only some steps, list them, e.g. `python code/run_all.py 06 09`.

## Folder
```
code/     01-14 numbered steps; econ.py (fast exact FE + 2SLS); nests.py (spirit-type nests, country of origin)
docs/     project_plan.md, data_notes.md (verified facts + results), literature.md, review_log.md (three reviews), slides_outline.md
output/   results (.md) and figures (.png)
slides/   Iowa_Liquor_Final.pptx (the deck, 14 slides + 4 backup, with source lines and a sources slide) and build_deck.js (rebuilds it from output/; needs node + pptxgenjs)
```
