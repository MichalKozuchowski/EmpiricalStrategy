# Slides outline (15 minutes; every team member presents)

**The deck:** `slides/Iowa_Liquor_Final.pptx`, 14 slides + 4 backup, with speaker notes on every slide (presenter, method detail, sources). Every content slide has a small source line on the footer row (Dec 9), and backup slide A3 lists full citations. Rebuild with `slides/build_deck.js`. Version 3 (Dec 7) follows review 3 (`docs/review_log.md`): back to the approved question, plain words on the slides, method detail in the notes and backup.

**Headline:** *50% is a choice to keep liquor cheap, not a revenue maximum. If Iowa wants less drinking at the same revenue, it can tilt markups toward strong, cheap liquor within its current 50% average; a minimum price as written would hand suppliers $27–53M a year.*

**Style rule for the talk:** say "how much sales fall when the price rises 10%" before saying "elasticity". Each slide has one takeaway, which is its title.

## Suggested presenter split (a suggestion; swap freely)
| Presenter | Slides | Part | Time |
|---|---|---|---|
| Laila Lapins | 1–3 | The setting, the question, the answer up front | ~3 min |
| Ray Chang | 4–5 | Data and why it's hard; the 2019 tariff as a natural experiment | ~2.5 min |
| Michal Kozuchowski | 6–7 | How much of the tariff reached Iowa (2019 vs 2025) | ~2.5 min |
| Sean Weller | 8–10 | How much buyers react; the markup arithmetic; what didn't work | ~3.5 min |
| Nick Giamalis | 11–14 | Minimum price (HF 830), who gets the money, the alcohol-content markup, recommendations | ~3.5 min |

## Slide by slide
| # | Title (the takeaway) | Key numbers | Source |
|---|---|---|---|
| 1 | Is Iowa's 50% liquor markup the right price? | | |
| 2 | Iowa buys every bottle and resells it to stores at cost + 50% | $139M/yr state margin; three ways to ask "right" (revenue, drinking, cost changes); what changed since the proposal | `09`, §123.24 |
| 3 | The answer up front | below the revenue maximum (+$26M per 10 points); $27–53M to suppliers under HF 830; 45% → 0% tariff pass-through; recommendation and its cost ($36M from cheapest-bottle buyers) | `13`, `09`, `11`, `06` |
| 4 | Data: every bottle Iowa sold to stores, 2018–2026 | 262M bottles; same price everywhere; 3% of products change price a month; why we need outside price shocks | `03` |
| 5 | The 2019 tariff raised single-malt prices about 5% | +5.4% single malt, +6.5% liqueurs; jump in Feb 2020 before COVID; +5.5% without bourbon controls; Irish placebo +1.3% | `04`, `12`, `fig_tariff2019_monthly.png` |
| 6 | Half the 2019 tariff reached Iowa, then Iowa added 50% | $3.43 → $1.55 → $2.32 ($0.77 to the state); 45% / 49% | `11` |
| 7 | 2025–26: 10–15% tariffs, and no change in Iowa prices | −1.6% to +0.9% | `06` |
| 8 | How much do Iowa buyers react to price? Not much | 2–9% fewer bottles per 10% price rise; logit −0.63, increases −0.2 to −0.4, tariff IV −0.83 (wide); Pennsylvania −1.2 to −1.5; −3 needed | `05`, `07`, `12`, `fig_elasticity_summary.png` |
| 9 | At these reactions, 50% is far below the revenue maximum | markup rule; 40/60/75% table (state, alcohol, buyers) | `13`, `fig_markup_arithmetic.png` |
| 10 | What didn't work, and what we learned from it | nested logit impossible estimates; spirit-type markups barely matter (≤ $1M); tequila wrong sign; next steps | `08`, `13` |
| 11 | A minimum price (bill HF 830) would hit cheap big bottles | 48% of liters below the floor; Hawkeye $11.24 → $29.17; −2% to −11% pure alcohol in spirits | `09` |
| 12 | HF 830's money goes to suppliers, unless the law stops them | state +$44–60M vs +$13–26M; suppliers +$27–53M; border $3–15M (assumed) | `09`, `10` |
| 13 | A cheaper fix: tilt the markup toward strong, cheap liquor | −1% to −7% pure alcohol at the same revenue; cheapest quarter +$36M, pricier −$39M; fits §123.24(2)(b) (avg return 46–48%) | `13`, `fig_who_pays_tiers.png` |
| 14 | What Iowa should do, and what it costs | four recommendations, each with who decides and who pays; limits | all |
| A1 | Likely questions | bias toward zero; why not cost as IV; COVID; bourbon controls; beer/border; "pure alcohol" | `12`, `13` |
| A2 | Assumptions behind the simulations | | `09`, `13` |
| A3 | Sources | data (Iowa Liquor Sales, Census trade API), law (Iowa Code §123.24, HF 830), tariff actions (USTR 2019, EOs 14257/14326), research (Seim & Waldfogel 2013, Public Health Scotland 2023) | `literature.md`, `data_notes.md` |
| A4 | How we used AI, and how we checked it | three review rounds | `review_log.md` |

## Q&A prep (everyone)
The likely questions from review 3 are on backup slide A1, with answers. Two more:
- *"Why not just estimate the revenue-maximizing markup?"* With buyers this unresponsive (|elasticity| < 1), the textbook answer has no finite maximum. Raising the markup always brings in more money until border shopping and switching to beer and wine kick in, which our data can't see. So we report what each step would do (slide 9) instead of a single optimum.
- *"Is the alcohol-content markup legal?"* §123.24(2)(b) allows higher markups "on selected kinds of alcoholic liquor" if the average return stays within 50%. Markups by spirit type and bottle size clearly fit. A per-liter formula probably does but needs a legal check. Raising the 50% average itself needs the legislature.
