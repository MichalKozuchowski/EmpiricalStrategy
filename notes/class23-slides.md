# Class 23 slides: Machine Learning Day 2 (Thu Dec 3, 2026)

Source: `ML_Day_2.html` (Kevin Williams; reveal.js deck that runs entirely offline).
- It has **two decks in one file**:
  - a **30-slide lecture**: penalties on job postings, then trees, forests and boosting on customer spending;
  - a **30-slide review + guided lab** that runs the same ideas on supplied files, plus extra tracks on handwritten digits and Shakespeare text.
- Follows ML Day 1 (prediction, train/validation/test, overfitting).
- The customer data come from the same process as the Dec 1 tree exercise (`trees_2026-12-01/`): **y = 85 + 0.6x + 24 sin(x/6) + noise (SD 10)**, x = months as a customer.
- **All prompts are in `class23-prompts.md`, word for word:**
  - the 4-stage page-building prompt and the job simulation;
  - the 33 lab steps C1–C10, H1–H10, D1–D5 and S1–S8, each with its check question.

**One-line summary:** *pick settings on validation, test once at the end. Lasso drops words, ridge shrinks them all, elastic net does both. A tree splits where the squared error falls most. A forest averages many trees; boosting adds small corrections one after another. And a good prediction is never a causal effect.*

---

# Part 1: Lecture

## 1. Predict salary from the words in a job posting (slides 2–3)
- **The data:**
  - One row = one posting. Outcome: advertised salary in $ thousands.
  - Each word is a 0/1 column (1 if the word appears).
  - 4,000 development rows, with up to **5,000 word columns**.
- Coefficients are **predictive associations**, not the effect of rewriting an ad.
- **Penalties** give up a little training fit to become less sensitive to noisy inputs. A memory hook for each:

  | Method | Penalty on coefficients | Hook | What it does |
  |---|---|---|---|
  | **Ridge** | squared slopes (b²) | a *ridge* is smooth | shrinks every coefficient; none hit exactly 0 |
  | **Lasso** | absolute slopes (\|b\|) | a *lasso* ropes some out | shrinks, and sets many exactly to **0** (drops words) |
  | **Elastic net** | both, mixed by `l1_ratio` | stretches between the two | shrinks and selects |

- **Rules:**
  - Standardize the inputs using the **fitting rows only**.
  - Leave the **intercept unpenalized**.
  - A λ value from one package doesn't carry over to another, because packages scale the penalty differently.

## 2. Train → validation → test (slide 4)
1. **Fit:** for each candidate penalty, fit on 3,000 rows.
2. **Compare:** predict the same 1,000 validation rows and compare RMSE.
3. **Evaluate:** refit the chosen setting on all 4,000 rows, then score **once** on 1,000 fresh test rows.
- Validation chooses the settings. The test only reports the final result; it never chooses anything.

## 3. Irrelevant words make OLS worse (slide 5)
- In the truth, only 20 words affect salary and every added word has zero effect. The irreducible noise is $5k (the dashed line).
- Test RMSE ($k) as more word columns are added:

  | Word inputs | 20 | 1,000 | 2,000 | 3,000 | 3,500 | 3,900 | 5,000 |
  |---|---|---|---|---|---|---|---|
  | OLS | 5.1 | 5.8 | 7.0 | 10.1 | 14.2 | **31.8** | not unique* |
  | Lasso | 5.06 | 5.06 | 5.10 | 5.08 | 5.15 | 5.10 | 5.10 |

  - *With 5,000 columns and 4,000 rows, OLS has **no unique solution**. The software's "minimum-norm" pick gives a test RMSE of $11.9k.
- Lasso keeps all 20 real words, plus some junk words with small coefficients. **Being selected is not being causal.**

## 4. The best penalty depends on the truth (slide 6)
- Test RMSE ($k), averaged over five repetitions. "Wins" = how many of the 5 runs each method won.

  | True structure | Ridge | Lasso | Elastic net | Wins (R/L/EN) |
  |---|---|---|---|---|
  | 20 large effects (the other 4,980 words do nothing) | 8.9 | **5.09** | **5.09** (pure lasso picked) | 0/5/5 |
  | 5,000 small effects (no word dominates) | **8.05** | 8.64 | 8.08 | 4/0/1 |
  | 1,200 related clues (40 sets of related words) | 6.23 | 6.23 | **5.69** | 0/0/5 |

- **Why:**
  - With a few large effects, lasso throws out the junk.
  - With many small effects, ridge keeps the small contributions that lasso would drop.
  - With related words, elastic net keeps whole groups while shrinking the junk.
- **No method wins everywhere.** Choose on validation.

## 5. Near-duplicate words get unstable coefficients (slide 7)
- "machine learning" and "ML" almost always appear together. The same model was refit on 8 new samples:
  - **Lasso** swings: (3.4, 1.3), (4.5, **0**), (**0**, 5.2)…
    - It credits one word and zeroes the other, but the **sum stays about the same** (≈ 4.5–5).
  - **Ridge** splits it evenly: about (1.9, 1.9) every time.
- **Takeaway:** if lasso zeroes a word, the topic can still matter, because its twin carries it.

## 6. Self-contained exercise: compare penalties on data you generate (slide 8)
- **The setup:**
  - 4,000 postings × 5,000 binary words, a $70k intercept, noise SD $5k, word frequencies 0.5–60%.
  - Two truths: 20 words with ±$5–20k effects, or all words with small effects.
- **The workflow:**
  - Choose the penalty and the elastic-net mix on validation.
  - Refit on 4,000 rows, then test on 5,000 new rows. Repeat with several seeds.
- CPU only, and sparse matrices are fine. Full prompt: `class23-prompts.md`, Part A.

## 7. One split replaces one prediction with two (slides 9–11)
- **Six customers** (months, spend): (10, 40) (20, 60) (30, 50) (50, 110) (60, 90) (70, 130).
  - No split: predict the mean **80** for everyone. Loss = sum of squared misses = **6,400**.
  - Cut at 40 months: left mean **50**, right mean **110**. Loss = **1,000**.
- **How the computer picks the cut:**
  - Try every midpoint between neighboring x values.
  - Refit both means each time, sum the squared gaps, and keep the **lowest**.
  - Moving the cut *within* the same gap changes nothing, because no customer switches sides.
- A mean minimizes squared error inside a fixed group, which is why each leaf predicts its mean.

## 8. Growing the tree: best-first (slide 12)
- Keep the first cut at 40, then search **each branch separately**, using only its own customers:
  - splitting the right branch at 65 saves **600**;
  - splitting the left branch at 15 saves only **150**.
- So add the right split first: **one branch per step**.
- **Vocabulary:**
  - **root** = the first question;
  - **leaves** = the final groups;
  - **depth** = the number of successive splits along one path.

## 9. A perfect fit can predict worse (slide 13)
- Three **new** customers: (25, 55), (45, 95), (65, 105). They score the trees; they don't choose the cuts.

  | Tree | Training loss | New-customer loss |
  |---|---|---|
  | One cut at 40 | 1,000 | **275** |
  | Every customer in its own leaf | **0** | 475 |

- At a cutoff, a customer exactly on the line goes **left** (≤).

## 10. In-class page build, Stages 1–4 (slides 14, 16, 19, 24)
- One single-file HTML page, built up in four prompts. The full text is in `class23-prompts.md`.
- **The 30 customers** (in the prompt itself, so there is nothing to upload):
  - mean = **103**;
  - best first cut = **38.6** months, with means **96.1** (24 customers) and **130.7** (6 customers);
  - loss **6,153**.

  | Stage | Adds |
  |---|---|
  | 1 | Scatter, slider cutoff, live squared-miss score, loss-vs-cutoff chart, "Let the computer search" animation, draggable points, the JS split function with comments |
  | 2 | "Split again" (best-first), tree diagram, 500 new customers (fixed seed, same process), training vs new-customer RMSE by number of splits, "Grow until every leaf has 1 customer" |
  | 3 | Forest tab: depth slider; add 1/10/100 bootstrap trees; grey tree lines and a thick average; dots for drawn twice vs never drawn; a scoreboard comparing one tree with the forest |
  | 4 | Boosting tab: start at the mean; fit a small tree to the mistakes; add step × tree; panels for forecast, mistakes and RMSE vs rounds; mark the best round |

## 11. Choose tree size with separate customers (slides 15, 17)
- The training customers choose the **cuts**. Held-out customers choose **how far to grow** (the number of splits); those are the **validation** errors.
- Training error keeps falling with more splits, while validation error falls and then rises.
- A real final **test** needs yet another set of untouched rows.

## 12. Random forest: different trees, averaged (slides 17–18)
- **Each tree:**
  - draw a bootstrap sample (rows drawn with replacement, so a customer can appear twice or not at all);
  - grow a full tree on it.
- **The forest prediction** = the **average** of the trees' predictions for the same input.
  - With one input, this is "bagging". A true random forest also limits which inputs each split may consider, which only matters when there are several inputs.
- **Two separate dials:**
  - **Tree depth** controls what each tree can fit.
  - **The number of trees** mostly just steadies the average.
  - Averaging can't fix a missing predictor that every tree lacks.
- **Averaging guarantee (appendix):** for the same observation with equal weights, the squared error of the average equals the mean squared error of the members **minus** their disagreement.
  - Example: a customer at 30 months. Members' MSE = 108.2, disagreement = 3.8, so forest MSE = **104.4**.
  - So the forest is never worse than the *average* member, but it isn't guaranteed to beat the *best* member.

## 13. Boosting: fit the leftover errors, one correction at a time (slides 20–23)
1. **Start:** every customer's forecast = the mean, **103**.
2. **Target for tree 1** = actual − current forecast (the *remaining error*). The input is still months.
3. **Fit a one-split tree to those errors:**
   - the best cut is again **38.6**;
   - the mean error is **−166/24 ≈ −6.9** on the left and **+166/6 ≈ +27.7** on the right.
4. **Only after the whole tree is fitted**, add **0.3 ×** its prediction (the learning rate):
   - left forecasts become **100.925**;
   - right forecasts become **111.3**.
5. Recompute each customer's own error. The next stump fits *those* errors (best cut **45.2**).
   - **Never reset to a shared mean.** Each customer keeps their own running forecast.
- **When to stop:** more rounds first fit the real pattern, then start fitting noise.
  - 30-customer demo: best around **round 56** with depth 1. With depth 2 at rate 0.3, best around **round 9**.
- Small steps limit each correction, but they don't guarantee protection from overfitting.

## 14. Forest vs boosting at 45 months (slide 25)
- **Forest:** each tree predicts *spending*, and you take the **average**. The trees are independent draws.
- **Boosting:** each tree predicts *remaining error*. Scale each correction and **add** it to the starting mean, in order.
- **What you tune:**

  | Model | What you tune |
  |---|---|
  | Penalized regression | penalty strength; elastic-net mix |
  | Single tree | depth or minimum leaf size |
  | Forest | tree size; enough trees to stabilize |
  | Boosting | tree size; learning rate; number of corrections |

## 15. Compare models on the same held-out rows (slide 26)
- Choose settings and the model on validation, refit on all development data, then evaluate an **untouched** test once.
- Always keep a simple baseline, and the **same outcome, rows and loss** for every model.
- A predictive word coefficient or spending pattern **does not identify** the effect of changing a job title or running a promotion.

## 16. Appendix (slides 27–30)
- **References:**
  - Tibshirani (1996), lasso;
  - Zou & Hastie (2005), elastic net;
  - Breiman (2001), random forests;
  - Friedman (2001), gradient boosting.
- **Penalty objectives:** minimize squared error + λ × penalty:
  - ridge: λ Σ b²;
  - lasso: λ Σ |b|;
  - elastic net: a mix of the two.
- **Why lasso hits exactly zero:** the lasso's constraint region is a diamond with corners *on the axes*. The loss contour often touches a corner first, and a corner means one coefficient = 0.
- **Averaging guarantee:** the identity above. It is not a promise to beat the best model, nor a promise that adding more trees always helps.

---

# Supplied data files (ingested Dec 3)

Saved locally in `notes/class23_ml/data/`. They are **not in git** (the `.gitignore` blocks `*.csv`/`*.json`), so keep the copies in Downloads or re-download them for the cluster.

| File | Rows | Columns | Notes |
|---|---|---|---|
| `tree_lab_customers.csv` | 30 | `months_as_customer`, `monthly_spend` | The 30 customers from the Stage 1 prompt. Matches the deck exactly; mean **103** |
| `customer_spend.csv` | 5,000 | `customer_id` (C00001…), `split`, `months_as_customer`, `monthly_spend` | Split = 3,000 train / 1,000 validation / 1,000 test; no missing values; IDs unique. Months 0–50; spend $52–170, mean $103.85 (not rounded) |
| `DATA_MANIFEST.json` | — | — | Where each file came from: seeds (customers 63423, jobs 300), row counts, sha256. It also lists `jobs_A/B/C.parquet`, which **were not in this download** |

**Checked against the deck:**
- The sha256 matches the manifest.
- Train mean = **104.05**.
- Validation RMSE: mean forecast **21.01**, straight-line OLS **19.76**.
- `DecisionTreeRegressor(max_depth=1, random_state=634)` root cut = **38.21**.

All four match the deck's numbers, so lab step C1 will reproduce the professor's results.

---

# Part 2: Review + guided lab on supplied files

Same ideas, now on full data files using scikit-learn on CPU with one worker.
- **Supplied files:**
  - `customer_spend.csv`: 5,000 customers, labeled **3,000 train / 1,000 validation / 1,000 test**;
  - `tree_lab_customers.csv`: the 30-row teaching sample;
  - `jobs_A/B/C.parquet`: 5,000 rows × 5,003 columns (5,000 words + ID, split and salary).
- **Read the real inputs first:**
  - don't paste 5,000 columns into the AI;
  - don't accept made-up rows if the AI can't open a file; give it the actual path.

## 17. Job postings: three predictor structures, the same script (review slides 2–10)
- **What the three files are:**
  - **A:** a few large effects;
  - **B:** many small effects;
  - **C:** correlated word sets.
- Only the file changes, never the scoring rule or the split.
- **Full OLS** gets a training RMSE of **≈ 0**, but much worse on validation: it memorizes the training rows.
- Best validation RMSE ($k) per method:

  | Method | A | B | C |
  |---|---|---|---|
  | Mean baseline | 11.81 | 10.22 | 29.58 |
  | Full OLS (train ≈ 0) | 8.64 | 9.78 | 8.11 |
  | OLS on 20 words screened by correlation | **5.07** | 10.26 | 28.32 |
  | Ridge (α = 1000) | 9.76 | **8.81** | 6.41 |
  | Lasso | 5.23 (α 0.2, 138 nonzero) | 9.51 (α 0.05) | 6.53 (α 0.2) |
  | Elastic net | 5.28 (α 0.2, l1 0.9) | 8.89 (α 0.2, l1 0.1) | **5.79** (α 1, l1 0.1) |
  | **Chosen on validation → test RMSE** | OLS + senior×Python interaction → **5.08** | Ridge → **8.26** | Elastic net → **6.03** |

- **Notes:**
  - In A, the interaction model ties the 20-word OLS at two decimals. Keep more decimals, and **don't claim a decisive ranking from a tiny gap**.
  - Report convergence warnings; don't hide them.

## 18. Customers: full-file trees, forest, boosting (review slides 11–21)
- **Tree:** reproduce the first cut on the 3,000 training rows (it comes out at 38.2) and check it against `DecisionTreeRegressor(max_depth=1)`.
  - Grid: depth 2/4/6/8/unlimited × min leaf 1/10/50. Chosen: **depth 6, leaf ≥ 50**.
- **Forest:** 200 trees, `n_jobs=1`. Chosen: **depth 8, leaf 50**.
  - Validation RMSE by number of trees: 1 → 10.40, 10 → 10.22, 50 → 10.21, 200 → 10.22. More trees steady the average; they don't keep improving it.
- **Boosting:** chosen setting **141 depth-1 trees at rate 0.3**. This is not the 56 from the 30-row demo: fitting sample size changes the answer.
  - `staged_predict` gives the validation curve, one score per round.
- **Results (validation RMSE, $):**

  | Model | Train | Validation |
  |---|---|---|
  | Mean | 20.73 | 21.01 |
  | Straight-line OLS | 19.52 | 19.76 |
  | **Polynomial, degree 9** | 10.03 | **10.18** (chosen) |
  | Tree (depth 6, leaf 50) | 9.91 | 10.27 |
  | Forest (200 trees) | 9.86 | 10.22 |
  | Boosting (141 stumps) | 9.87 | 10.23 |
  | Average of polynomial + forest + boosting | 9.90 | 10.18 |

- **Final test (refit on 4,000 rows):** polynomial **9.82** vs mean 20.24 and OLS 19.15.
  - Everything flexible lands at about 10, which is the **noise SD** (the best any model can do).
- **On averaging:** the slide "Averaging these models does not improve the best forecast" used the straight line as one component. The average is dragged down by that weak member, while the forest and boosting are close to each other.
  - Lesson: averaging in an inaccurate model can hurt a strong forecast.
- Line up predictions **by customer ID** before averaging or comparing.

## 19. The frozen-choice workflow (review slides 22–25)
1. Write a **selection record**: model, settings, inputs and validation score, *before* you look at the test.
2. Refit the frozen spec on train + validation (redo the scaling and screening on those rows).
3. Score the test **once**. If you change the choice after seeing the test, it is no longer a test.
4. Save predictions with IDs so anyone can check them.
- The chosen model doesn't have to be the best on test after the fact. The point is that the test didn't choose it.

## 20. Extra lab tracks (lab steps only; numbers from the deck)
- **Digits (D1–D5):** UCI 8×8 handwritten digits, 64 pixel inputs from 0 to 16. Split 1,077 / 360 / 360.
  - **Classification:** a leaf predicts **10 class probabilities**, not an averaged digit label. Accuracy and log loss can rank models differently.
  - **Validation:**

    | Model | Validation accuracy | Validation log loss |
    |---|---|---|
    | Tree, depth 8 | 0.819 | 3.94 |
    | **Forest, 150 trees** | **0.961** | 0.369 |
    | Boosting, 100 rounds | 0.953 | 0.170 |
    | Average of forest + boosting | 0.958 | 0.226 |

  - **Chosen:** forest-150, on accuracy.
  - **Test:** **98.6%** (355/360). Shift every image **one pixel right** and accuracy falls to **52.8%**: good accuracy on centered images doesn't transfer.
- **Shakespeare (S1–S8):** predict the next character from the previous 8.
  - **Setup:** split the text into contiguous blocks *before* making windows, so no window crosses a split.
  - **Model:** a random forest with 80 trees on one-hot characters.
  - **Results:**
    - The selected model (30,000 windows, 8 characters) gets **42.0%** test accuracy, with log loss 2.08. A frequency-only baseline gets 15%.
    - Generated text still repeats itself ("with the with the"). A good prediction score doesn't mean coherent writing.
  - **Later steps:**
    - a known-word mask and a fixed sentence grammar change the *sampling*, not the model;
    - a word n-gram model: longer contexts raise accuracy but **worsen** log loss (they become overconfident);
    - keyword retrieval for questions like "What does Portia say about mercy?" This is **not** an LLM or a transformer.

## 21. What the comparisons tell us (review slide 26)
- **Jobs:** too many columns, choosing which columns to keep, interactions, shrinkage, and coefficient instability.
- **Customers:** curvature, fitting noise, and when combining models helps.
- In both, **successful prediction ≠ a causal effect**.
- Reuse the saved script with checked inputs and a sensible split. With time-series data you'd split by time instead.
