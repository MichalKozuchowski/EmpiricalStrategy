# Data notes (verified facts, Nov 27, 2026)

## Source
**Iowa Liquor Sales**, Iowa Department of Revenue, Alcoholic Beverages Division (ABD), CC BY 4.0.
- **Coverage:** every spirits order by every Class E licensee (private liquor stores, groceries, convenience stores) from the state wholesaler, 2012 to now.
- **Download:** one dataset per year at `https://idh-be.iowa.gov/api/v1/datasets/<id>/rows.csv`. It returns a **ZIP of part CSVs** (about 550 MB per year; it downloads in seconds). `code/01_download.py` has the year → id map.
- **Size:** about 2.4–2.6M order lines per year, about 2,100 stores, about 5,200 items, 44 categories.

**Columns:** `invoice_id, ordered_on, store_no, store_name, store_address, store_city, store_zip_code, county_fips_code, county_name, category_code, category_name, vendor_number, vendor_name, item_no, im_desc, pack, bottle_volume_ml, state_bottle_cost, state_bottle_retail, sales_bottles, sales_dollars, sales_liters, sales_gallons`

## Facts that drive the design
| Fact | Evidence | Implication |
|---|---|---|
| **`state_bottle_cost` and `state_bottle_retail` are blank in every row** on the new portal | 100% missing in 2019, 2023 and 2024 | Price per bottle = `sales_dollars / sales_bottles` (what the store paid the state) |
| **State price = 1.5 × supplier cost** | Current product list (dataset 1029, 14,040 items, as of 2026-11-01): retail/cost = 1.500 for 99.9% | Cost = price / 1.5. The state's margin = price / 3. That's Iowa Code §123.24's 50% markup |
| **Prices are uniform statewide** | Same item, same day, different stores → different unit price in only **0.03%** of item-days (2024) | Geography gives no price variation; the price effect is identified from **changes over time** (as at Zappos and in Pennsylvania) |
| **Prices change rarely** | In 2024, only **15%** of items (≥ 50 orders) changed price; 1.16 distinct prices per item. Top sellers (e.g. Black Velvet 1.75L at $6.45 → $6.54 in Oct) were flat most of the year | We need several years, and identification will lean on discrete list-price changes plus tariff shocks |
| **The product list has characteristics** | Dataset 1029: `proof, age, bottle_volume_ml, pack, list_on, upc, state_bottle_cost, state_bottle_retail` (current snapshot only) | Characteristics for rival-product instruments and controls. Discontinued items are missing from the current list |

## Data problems found and fixed (Nov 27)
- **Duplicate rows.** The portal files repeat exact copies of order lines.
  - **2025:** about 518k duplicates in Jul–Oct; every Aug 2025 line appears twice. That made Aug–Sep 2025 look like 2× normal volume.
  - **2020–2022:** about 0.5M duplicates a year. That inflated the "COVID spike" from about +11% to +34%.
  - **Fix:** `02_build_panel.py` drops exact duplicate rows (`SELECT DISTINCT`). Before Jul 2025, `invoice_id` is unique per line, so an exact duplicate can't be a real order.
- **New ordering system from about Sep–Oct 2025.**
  - `invoice_id` becomes one ID per order (not per line), and `store_no` changes format (e.g. `010622`).
  - From Nov 2025 a few odd adjustment lines (e.g. 1 bottle at $1.00) create extra unit prices.
  - The **posted price** (the price with the most bottles in the month) is unaffected.
  - The first-pass demand model stops at Oct 2025; store-level work would need an old → new store ID crosswalk.
- **After cleaning:** 25–31M bottles and $334–448M a year to the state (state margin $111–149M a year). 2020 is +11% over 2019 (COVID at-home drinking).

## Price-change facts (2018–2025, `output/descriptives.md`)
- **Frequency:** about **3% of items change posted price in a given month** (9,059 changes, 2018-2026).
  - **2018–2023:** increases outnumber decreases (2022–23: 2.6% up vs 0.5% down; inflation).
  - **2024:** balanced.
- **Size:** the median change is +0.7%; the 10th–90th percentile is −13% to +14%.
- **Timing:** changes cluster in Jan, Apr–May, Jul–Aug and Oct, with very few in Mar/Jun/Sep. That looks like a quarterly cost-review cycle, as in Pennsylvania. Nov 2025 (11%) is the system change.

## Results (v3, after two independent reviews; see `review_log.md`)
**2019 Airbus tariffs** (`04`; item + month FE, $-weighted, regular-price items, Jul 2018 – Dec 2023):
- **Single malts (97 items vs 582 untariffed whiskies):** Iowa price **+5.4% (0.052 log points, SE 0.009)** while the tariff was on, **+5.7%** in Mar–Dec 2021 after the suspension.
- **Covered DE/IE/IT/ES/UK liqueurs (61 items vs 235 US liqueurs):** **+6.5% (0.063 log points, SE 0.023)** on, **+7.6%** after; **+4.4%** in 2022–23.
- **Placebo, Republic of Ireland whiskey (EU, not covered; 44 items):** +1.3% $-weighted (SE 0.5), −0.4% unweighted. Near zero, so the jump is not a general "European spirits" shock.
- **Pre-trends are flat.** The jump comes one quarter after Oct 2019, matching the quarterly price-review lag.
- **After the suspension:** single-malt prices stayed up and drift higher from late 2022 (+9.8% in 2022–23), a separate single-malt trend (premiumization, aged-stock costs) that we do not attribute to the tariff. The liqueur gap shrank (+7.6% in Mar–Dec 2021, +4.4% in 2022–23), so liqueurs partly reversed.
- **Timing and robustness (`12`):** the monthly single-malt gap is ~0 through Jan 2020 and +4.7% (SE 1.4) in Feb 2020, before Iowa's first COVID case (Mar 8 2020): stores sold pre-tariff stock first. Dropping bourbon/Tennessee/rye controls (EU/UK retaliation from 2018): +5.5% vs +5.4%.
- **The tariff as a price instrument (`12`):** 2SLS of log bottles on log price, instrumented by treated × tariff-in-force, item + month FE: single malt −0.56 (SE 1.05; $-weighted, cluster F 33.8), liqueurs −0.93 (SE 1.23), pooled −0.83 (SE 0.91, F 20.6). Supplier cost is not a usable instrument: Iowa's price is exactly 1.5 × cost.
- **Pass-through, exact (`11`):** Census import data split by rate provision. Only single malt paid the tariff, so the dutiable UK whisky lines (rate provision 69) are single malt.
  - **Customs value:** $21.72 per proof liter, about $14 per 750 ml bottle at 86 proof. That's 49% of Iowa's supplier cost.
  - **Effective rate:** 24.5%.
  - **Pass-through to Iowa's supplier cost: 45% (95% CI 30–61%).** Covered liqueurs: 49% (CI 12–86%).
  - **Per bottle:** $3.43 duty → supplier cost +$1.55 → Iowa price +$2.32 (×1.5). So the state earned +$0.77 a bottle *from* the tariff.
  - **Caveat:** these are US-wide customs values; Iowa's single-malt mix may differ.
- **Bottles:** no detectable change.

**2025–26 UK/EU tariffs** (`06`; origin by brand, base Apr 2024 – Mar 2025, items sold before and after):
- **Panel:** 2,611 items.
- **Price effect vs US + Mexico/Canada spirits:**
  - UK whisky: −0.4%.
  - UK gin: +0.5% to +0.9%.
  - EU: −0.9% to −1.6%.
  - The same holds across all regimes: 10%, 15%, back to 10%, and UK whisky at 0%.
- **Robustness, group-specific linear trends** (from Jan 2023; the EU gap was drifting down about −1.9%/yr before the tariff):
  - EU: −0.1% (10%), +1.2% (15%, SE 1.0), +2.5% (10% from Mar 2026, SE 1.2).
  - UK whisky: +0.2%; UK gin: +1.4%.
  - The trend version extrapolates a downward drift, so it gives an **upper bound**. Even then, pass-through is small. Full pass-through of a 15% tariff on a customs value of about 40% of the supplier price would be about +6%.
- **Re-numbered products** (a new item number for the same vendor, bottle size and brand name, e.g. Hennessy VS 48106 → 48241): after Apr 2025, the 10 tariffed re-listings averaged **+1.1%** vs **+5.3%** for 57 control re-listings. No hidden pass-through through re-listing.
- **No pass-through through Oct 2026.** New 700 ml SKUs are only 0.5% of treated dollars.
- **Why 2019 and 2025 differ (interpretation):**
  - the 2025 tariffs were smaller (10–15% vs 25%), legally contested from the start (struck down Feb 2026, refunds possible) and changed four times;
  - the big importers (Diageo, Pernod, LVMH, Bacardi) price nationally through US subsidiaries during a weak spirits market;
  - the euro strengthened in 2025, which makes absorbing the tariff costlier, so the null is more striking.
  - The pass-through difference is a contrast between two episodes, not a causal estimate of what drives it.
- **Liters:**
  - UK whisky: −5.7% (SE 2.5, $-weighted) during the 10% period.
  - EU: no consistent effect.
  - EU vodka gained share within vodka.

**Own price changes** (`07`; 2,811 changes of at least 3% that held at least 2 months and are at most 0.5 log points; up to 20 same-nest controls each; SE clustered by item):
- **Increases (the cleaner estimate):** +8.8% average price change; bottles **+3.0% in the month before** (stores stock up ahead of announced increases); implied elasticity **−0.2 to −0.4**, depending on the pre-period used.
- **Decreases:** elasticity −0.6 to −0.8. But sales were already falling before the cut (pre-trend +3.4% vs t−2), so cuts partly *respond* to weak demand, and this number is biased away from zero.

**Demand:**
- **Logit (item + month + nest × season FE, log price):** elasticity **−0.63** (`05`).
- **Nested logit is invalid in both versions:**
  - our nest-count instruments (σ > 1, `05`);
  - the class-20 spec with rival-vendor instruments, liter shares and zero months filled (price coefficient > 0, λ = 0.94, partial R² ≤ 0.8%, `08`).

**Counterfactuals** (`09`; calibrated nested logit; fans over elasticity −0.4 / −0.63 / −1.0, σ ∈ {0, .5, .8}, M ∈ {1.5, 2, 3} × liters; baseline Nov 2025 – Oct 2026, state margin $139M/yr):
- **HF 830 minimum unit price** binds on 14% of items but **48% of liters** (cheap vodka and whiskey handles: Black Velvet 1.75 L $17.24 → $29.17).
- **Pure alcohol:** −1.8% to −10.7% at elasticity −0.63 (−2.6% to −15.3% at −1.0). The cheapest quartile drinks −12% while pricier tiers *gain* +9–11% (substitution up).
- **Who gets the money depends on suppliers:**
  - **A1, suppliers keep their prices:** state margin +$44–60M/yr (upper bound $68M with no quantity response).
  - **A2, suppliers raise their price to the floor** (the bill computes the 50% markup on max(cost, floor), so this is what a profit-maximizing supplier does): state +$13–26M, suppliers **+$27–53M**. Upper bound for the state: $23M.
- **Revenue-neutral alcohol-content markup (B):** pure alcohol −1.2% to −6.9% at zero cost to the state; suppliers gain +$13–24M from higher volume of pricier products.
- **Border leakage:** the floor-bound volume in border counties carries $30M of post-floor margin; 10/25/50% leakage costs $3.0/7.6/15.1M/yr.
- Price changes of +60–160% are far outside the estimation range; treat the drinking effects as extrapolation and the fans as the honest range.

## What we observe vs what we don't
- **Observed:** what stores buy from the state and the price they pay. That's the **wholesale market the state controls**.
- **Not observed:** retail shelf prices. Stores set their own markups.
- **Interpretation:** we estimate demand faced by the state wholesaler (derived from consumer demand, through the stores). The state's pricing decision, the markup, acts exactly at this level, so it's the right level for the policy question.

## Natural experiments in the window: verified tariff timeline (CBP CSMS, EOs 14257/14326/14345, USTR, Fed. Reg.)
| Origin / product | Rate path | Notes |
|---|---|---|
| **2019 Airbus (Section 301):** UK single malt Scotch (+ N. Irish single malt); liqueurs/cordials from UK, DE, IE, IT, ES | 25% from **Oct 18 2019**; suspended **Mar 4 2021** (UK) / **Mar 11 2021** (EU); 5-year suspension from Jul 2021 | Republic of Ireland whiskey and French liqueurs **not** covered; French/German cognac 25% only Jan 12 – Mar 11 2021 |
| **EU** spirits | 10% from **Apr 5 2025** (EO 14257) → 15% all-in from **Aug 7 2025** (EO 14326) → 10% Section 122 from **Feb 24 2026** → 10% Section 301 from **Jul 24 2026** | No wine/spirits carve-out. The Supreme Court (*Learning Resources v. Trump*, Feb 20 2026) struck down the IEEPA tariffs, so refunds are possible |
| **UK** spirits | 10% from Apr 5 2025 (the May 8 2025 deal left spirits at 10%) → 10% (Section 122) Feb 24 2026 → **whisky 0%**, gin 10% from **Jul 24 2026** | |
| **Mexico, Canada** | 25% IEEPA from Mar 4 2025, but **USMCA-qualifying goods exempt from Mar 7 2025** | Tequila and Canadian whisky effectively tariff-free → control group |
| Japan, other | 10% → 15% (Japan from Aug 7 2025) | Small in Iowa; excluded |

## Open data questions
- Border counties: is demand more elastic near Illinois/Missouri/Nebraska/Minnesota/Wisconsin/South Dakota (cross-border leakage would cap any markup)?

## The 50% markup: law and arithmetic (added Dec 7, `13`)
- **Iowa Code §123.24(2)(b)** (2026 Code, checked at legis.iowa.gov): the price includes "A markup of up to fifty percent of the wholesale price paid by the department for the alcoholic liquor. The department may increase the markup on selected kinds of alcoholic liquor sold by the department if the average return to the department on all sales of alcoholic liquor does not exceed the wholesale price paid by the department and the fifty percent markup." So category markups within a 50% average need no new law; raising the average does.
- **Lerner rule:** a 50% markup means (p − c)/p = 1/3, revenue-maximizing only at elasticity −3. Revenue-maximizing markup = 1/(|e| − 1): 200% at −1.5, 500% at −1.2; none at |e| ≤ 1.
- **Elasticity by spirit type** (05 logit with log price × type): brandy −1.1, gin −0.85, rum −0.79, vodka −0.71, liqueurs −0.70, other −0.57, whiskey −0.56, tequila **+0.94** (wrong sign; treated as average in simulations).
- **Uniform markup (central case):** 40% → state −$27M/yr, pure alcohol +1.1%; 60% → +$26M, −1.0%; 75% → +$64M, −2.5%; 100% → +$126M, −4.6%. Buyers' cost (rule of a half) moves almost one-for-one with the state's gain.
- **Who pays under the alcohol-content markup (central case):** cheapest quarter by price per liter +36% price, buyers +$36M/yr; the other three quarters −5% to −26%, buyers −$39M/yr. Average return on supplier cost 46–48%.
- **Control states:** 17 (NABCA counts 18 control jurisdictions, including Maryland counties).
