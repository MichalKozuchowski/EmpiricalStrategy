# Class 23 prompts: ML Day 2 (Thu Dec 3, 2026)

Copied verbatim from `ML_Day_2.html` (the deck's `PROMPTS` and `STEPS` arrays). The slide content is summarized in `class23-slides.md`.
- **Part A:** the 5 prompts shown on the lecture slides: the 4-stage customer-spending page, plus the job-posting penalty simulation.
- **Part B:** the 33 lab steps on the supplied files, in 4 tracks: C = customers, H = high-dimensional jobs, D = digits, S = Shakespeare text. Each step has its goal, the check question, and the professor's note.

## Part A: lecture prompts

### Stage 1: one split (single-file HTML page, 30 customers)

```text
Build a single-file interactive web page (HTML + plain JavaScript + SVG). Use no external libraries and no machine-learning libraries: write every calculation yourself so I can read it. Purpose: teach a business-school class how a regression tree chooses ONE split.

Data: these 30 customers (x = months as a customer, y = spend last month in dollars):
(0.0,73) (4.5,114) (5.6,101) (9.2,113) (9.6,104) (9.9,117) (10.5,123) (11.1,101) (13.0,124) (17.0,101) (21.2,93) (21.5,89) (22.0,100) (22.1,83) (23.6,65) (30.3,72) (30.4,79) (31.5,88) (32.8,101) (33.6,100) (33.8,85) (34.9,92) (35.5,86) (38.1,102) (39.1,119) (42.7,118) (47.7,138) (47.9,140) (49.0,136) (49.6,133)

Use large fonts suitable for a projector.
1. Main chart: scatter of the 30 customers. Start with one horizontal line at the overall average and draw each customer's miss as a thin vertical line. Show the score = sum of squared misses, in big numbers.
2. A slider for a cutoff c from 0 to 50 months. Customers with x <= c are "left", the rest "right". Draw the left average and the right average as two horizontal segments, redraw each miss, and update the score live. Show both averages and how many customers are on each side.
3. Below it, a second chart: the score for every possible cutoff (midpoints between neighboring x values), with a marker at the current slider position and the no-split score as a dashed reference line.
4. A button "Let the computer search" that animates trying each cutoff from left to right (about 0.15 seconds each), then stops at the lowest score and highlights it.
5. Let me drag any point up or down with the mouse; everything updates.
6. A panel titled "The code that picks the split" that shows the actual JavaScript function you use to find the best cutoff (about 10-15 lines), with a plain-English comment on every line.
Axis labels: "Months as a customer", "Monthly spend ($)", "Score (sum of squared misses)".
```

### Stage 2: grow a full tree + 500 new customers

```text
Extend the same page. Keep everything that already works.
1. Add a "Split again" button. On each click: inside every current piece, find that piece's best cut using the same rule; then apply only the ONE cut (across all pieces) that lowers the total score the most. Show the forecast as a step line, with a dashed vertical line at each cut.
2. Draw the tree as a diagram that grows with each click: question boxes ("Months <= 38.6?"), yes/no branches, and leaf boxes showing each leaf's average spend and how many customers it holds.
3. Generate 500 "new customers" with a fixed random seed from the same process: x uniform from 0 to 50, y = 85 + 0.6x + 24*sin(x/6) + normal noise with standard deviation 10. A "Show new customers" toggle overlays them as small faint dots in a second color.
4. Add a chart: x-axis = number of splits, y-axis = typical miss (root mean squared error, in dollars), with two lines: training customers and new customers. Add a point to both lines every time I split.
5. Buttons: "Reset", and "Grow until every leaf has 1 customer" (animate one split at a time).
6. When I drag a point, regrow the tree with the same number of splits so I can see whether the tree changes.
```

### Stage 3: Forest tab

```text
Add a "Forest" tab to the same page; keep the tree tab working.
1. A "Tree depth" slider (1-8, plus "no limit"); default no limit.
2. Buttons "Add 1 tree", "Add 10 trees", "Add 100 trees", "Reset". Each new tree: draw a bootstrap sample (30 draws with replacement from the 30 training customers), grow a tree on it with the same split rule to the chosen depth, and draw its step line thin and semi-transparent grey.
3. Draw the forest forecast (the average of all trees so far) as a thick colored line.
4. For the most recent tree, show which customers it drew twice or more (bigger dots) and which it never drew (hollow dots).
5. A row of three mini charts showing the first three trees side by side, so I can see how different they are.
6. A scoreboard on the 500 new customers: typical miss (RMSE, dollars) for (a) one tree grown on all 30 customers at the same depth and (b) the forest so far, updated as trees are added.
```

### Stage 4: Boosting tab

```text
Add a "Boosting" tab; keep the other tabs working.
1. Start with every forecast = the average spend of the 30 training customers.
2. Each round: compute every customer's mistake (actual minus current forecast); grow a small tree that predicts the mistakes, using the same split rule (depth slider 1-3, default 2); add step size x that tree's predictions to the forecast. Step-size slider from 0.05 to 1.0, default 0.3.
3. Three panels side by side: (A) the data with the current forecast line; (B) the current mistakes as dots around zero, with the next tree's steps drawn on them; (C) typical miss (RMSE, dollars) on training customers and on the 500 new customers vs number of rounds.
4. Buttons "Next round", "+10 rounds", "+100 rounds", "Reset". Animate so I can watch panel B flatten.
5. Mark the round where the new-customer error was lowest.
```

### Job postings: compare penalties on data you generate

```text
Use CPU only. Generate 4,000 job postings with 5,000 binary word indicators and an advertised salary. Split the postings into 3,000 training and 1,000 validation rows; generate another 5,000 independent test rows. Use a fixed seed and document the process.

Compare two truths. First, only 20 words affect salary, with positive and negative effects from $5k to $20k. Second, all 5,000 words have small effects. Use word frequencies between 0.5% and 60%, an intercept of $70k, and independent salary noise with standard deviation $5k. Avoid a design that produces implausibly negative salaries; report the salary distribution before fitting.

Fit ridge, lasso and elastic net. Learn preprocessing on fitting rows only. Choose penalty strength and the elastic-net mix using validation RMSE. Refit the selected specifications on all 4,000 development rows and compare them on the untouched test rows. Keep the same splits across methods.

Show test RMSE, fitted coefficients and the number of nonzero coefficients. Repeat with several seeds. Explain why the preferred penalty can change when the true effects change, and why selecting a word is not evidence of a causal salary effect. Explain why OLS coefficients are not unique when there are more word columns than observations.
```

## Part B: lab steps on the supplied files

### Track C: Customers (`customer_spend.csv`, `tree_lab_customers.csv`)

#### C1. Inspect the customer data and fit baselines

- **Goal:** Check what the baseline forecasts miss.
- **Check question:** Can you identify the outcome, input, fitting rows and validation rows in your own output?
- **Professor's note:** Mean and OLS are baselines. The straight line misses the rise, decline and later rise in spending. Check outcome units and split labels before adding flexibility.

```text
Use the supplied customer_spend.csv. One row is one customer. Predict monthly_spend from months_as_customer; exclude customer_id and split from predictors. Inspect missingness and confirm the supplied 60/20/20 split: 3,000 train, 1,000 validation and 1,000 test rows. Do not generate replacement data.

Work in Python on CPU. Fit a training-mean forecast and a straight-line regression on train only. Predict validation rows and calculate each model's RMSE. Do not evaluate test outcomes.

Save a reusable analysis script, input audit, model-comparison table and validation predictions with customer IDs. Plot spending against months as a customer and overlay both fitted forecasts. Explain what one plotted point and one prediction error represent.
```

#### C2. Construct polynomial OLS and inspect its loss

- **Goal:** Adding powers changes columns, not the fitting rule.
- **Check question:** Can you explain which quantities are data and which coefficients OLS chooses?
- **Professor's note:** Known months and squared months are two regressors. A coefficient of zero for the new term reproduces the lower-degree model. Show the coefficient-loss slice next; fixing the intercept for the display does not mean OLS fixes it when fitting.

```text
Use tree_lab_customers.csv, the 30-customer construction sample. Define x as months and y as monthly spending. Create x squared as another input. Fit y = b0 + b1*x + b2*x squared by ordinary least squares. Compare with OLS on x alone.

Build a self-contained HTML view with the actual data and checked Python fits embedded. Plot observations, predictions and prediction errors. Add controls for b1 and b2, holding b0 at its fitted value. Show the sum of squared errors and a two-coefficient loss map; mark the OLS solution. Include Reset and Show OLS fit.

Display three actual rows with x and x squared. Explain why the model is linear in its coefficients. Reuse the straight-line coefficients and set b2 to zero; recover that same fitted line.
```

#### C3. Compare polynomial degree and sample size

- **Goal:** Training fit and prediction can move differently.
- **Check question:** Why can the minimum training error never rise when a power is added? Why can validation error rise?
- **Professor's note:** Use the exact 30-row teaching file and the full 3,000-row fitting sample, each scored on the same 1,000 validation customers. In the small sample, degree 9 improves training fit but worsens validation compared with degree 7. With 3,000 rows the leading fits are close. Select the full-data model for subsequent comparisons.

```text
Fit degrees 1, 2, 3, 5, 7 and 9 on the 30-customer file, then on the 3,000 training rows in customer_spend.csv. For each fit, use training-only StandardScaler, PolynomialFeatures(include_bias=False) and LinearRegression with an intercept.

Evaluate both fitting samples on the same 1,000 validation customers from customer_spend.csv. Extend your dashboard with a sample-size selector, degree selector, fitted curves, and training/validation error curves. Keep axes comparable. Leave test outcomes unused.

Explain why adding a term cannot raise the minimized training loss: its coefficient could be zero. Locate a case where training improves but validation worsens. Compare this tradeoff at 30 versus 3,000 fitting observations. Save the validation-selected full-data polynomial for later comparisons.
```

#### C4. Search the loss over every possible first cut

- **Goal:** A cutoff assigns rows, fits two means and produces a loss.
- **Check question:** What changes when you move a cutoff? What stays fixed while comparing candidates?
- **Professor's note:** The 30 observations remain fixed. At each midpoint, recompute both means and all squared gaps. The curve profiles out the leaf means: they are already the optimal means for that cutoff. A minimum exists among the candidate boundaries; movement within a gap changes no assignments.

```text
Add a tree view using the same 30 customers. Initially predict their overall average. Try each midpoint between distinct months. For each trial, assign rows left/right, calculate both means from sums and counts, and sum squared observed-minus-predicted errors.

Show the points, cutoff, mean forecasts and individual errors beside loss versus cutoff. A control must move through candidates; a search button must select the lowest loss. Explain why moving within a gap changes nothing. Do not choose a cut using validation outcomes.

Save the candidate-loss table. Verify the winning cutoff, both means and loss against a one-split DecisionTreeRegressor. Explain what was optimized and what remained fixed.
```

#### C5. Replace one leaf with two fitted leaves

- **Goal:** Keep the root fixed while searching within a branch.
- **Check question:** Can you calculate the loss reduction from splitting either existing leaf?
- **Professor's note:** Keep the root at 38.6. Left and right searches use only their own observations. The left child cut at 19.1 saves more loss than the right child cut at 45.2; adding only one cut therefore splits the left. Then show the loss surface when both child cuts are allowed. This is conditional on the greedy root, not a globally optimized entire tree.

```text
Keep the selected root cutoff fixed. In each existing leaf, repeat the cutoff search using only its observations. Show that branch's candidate losses and add the unchanged loss from the other branch to obtain total loss.

If you may add only one cut, which branch gives the greater loss reduction? Apply it, draw the resulting three-leaf tree and update its predictions. Save the branch losses and leaf means.

Then allow a cut in both root branches. Add a loss map over the two child cutoffs, with the root still fixed. Show why each branch can be optimized separately. Explain why two new leaves can reproduce one old leaf, why training loss cannot worsen, and why this does not guarantee better validation predictions.
```

#### C6. Construct and tune a tree on the full data

- **Goal:** Training chooses cuts; validation chooses tree size.
- **Check question:** Which observations choose cutoffs, and which choose allowed depth and leaf size?
- **Professor's note:** Move explicitly from the 30-row construction to 3,000 fitting observations. Verify a full-data root against standard software, then compare depth and minimum leaf size using separate validation outcomes. The selected size is depth 6, leaf at least 50.

```text
Return to customer_spend.csv with its 3,000 training and 1,000 validation customers. On training rows, reproduce the first-cut search from your small example and verify the result against DecisionTreeRegressor(max_depth=1, random_state=634).

Fit trees with maximum depths 2, 4, 6, 8 and unlimited, and minimum leaf sizes 1, 10 and 50. Draw the first two levels of a fitted tree and trace a validation customer's months through it to a prediction. Then use their observed spending to calculate the prediction error.

Save all candidate settings and training/validation RMSE. Choose tree size using validation; explain which data choose cuts and which choose size. Keep test outcomes unused.
```

#### C7. Trace individual trees and their average

- **Goal:** The forest averages forecasts for the same customer.
- **Check question:** Can you reproduce one forest prediction from its individual trees?
- **Professor's note:** Use the same query for every member. Each tree fits its own replacement sample; full data have one predictor, so feature subsampling adds no randomness here. Averaging can reduce differing errors; it does not guarantee beating the best tree. Keep the specified 200-tree model for the final comparison.

```text
Fit RandomForestRegressor on the full training sample: 200 trees, random_state=634, n_jobs=1. Compare depths 4, 8 and unlimited and minimum leaf sizes 1, 10 and 50 using validation RMSE.

At the selected size, forecast spending for a customer at 30 months. Extract every tree's forecast, show the first five, and verify that their all-200 average equals the forest forecast. Explain why the trees differ despite receiving the same prediction input. Here only one predictor is available.

Compare 1, 10, 50 and 200 trees at that size. Plot validation error and individual curves versus the average. Keep the 200-tree model for later comparisons. Explain what averaging helps and what it cannot fix. Leave test outcomes unused.
```

#### C8. Trace boosting updates before selecting tree count

- **Goal:** Each customer keeps a separate updated forecast.
- **Check question:** What is the target of Tree 2, and why do customers enter it with different forecasts?
- **Professor's note:** For squared-error boosting, a tree fits current remaining errors. Fit the whole tree before multiplying its predictions by the learning rate. Each row keeps its cumulative forecast. The following recap scores these cumulative predictions on validation, whose outcomes do not fit the trees.

```text
Fit squared-error GradientBoostingRegressor to the same full training data, random_state=634. Start with depth 1, learning rate 0.3 and 300 trees. Trace training customers near 8, 25 and 43 months through the first five rounds.

For each row and round, save actual spending, prior forecast, remaining error, tree correction and updated forecast. Show that the update is prior forecast plus 0.3 times the correction. Do not reset everyone to a common mean after Tree 1. Explain how the next tree uses the updated errors.

Compare depths 1 and 2 and rates 0.1 and 0.3. Score staged predictions on the same validation rows to choose size, rate and count. Save the curves and selected predictions. Explain why validation outcomes must not fit correction trees. Leave test outcomes unused.
```

#### C9. Compare the models and their average

- **Goal:** Check whether the average improves prediction.
- **Check question:** Is the difference between the best methods large enough to justify a strong practical claim?
- **Professor's note:** The average now includes polynomial regression, not the straight line. Recompute it from aligned predictions. The leading errors are close; a small numerical winner is not a large practical advantage.

```text
Use the saved validation predictions for the selected polynomial regression, tree, forest and boosting models. Confirm that every prediction refers to the same customer IDs.

Create an equal-weight average of the selected polynomial, forest and boosting predictions. Calculate its RMSE. Compare it with each individual model and the mean and straight-line baselines. Plot fitted curves and one validation-error comparison.

Select using validation only. Save the selected model, all settings, input columns and validation score in a selection record before inspecting test outcomes. Identify near ties. Explain why averaging need not outperform the best individual model. Keep test outcomes unused.
```

#### C10. Refit the frozen choice and evaluate it once

- **Goal:** Check the final prediction errors.
- **Check question:** Can you explain your complete analysis without reading AI's prose?
- **Professor's note:** Use 4,000 development rows for refitting and 1,000 test rows for final evaluation. Test performance evaluates the choice already made; it does not choose a new model.

```text
Use the customer model and settings recorded in the previous step. Refit that frozen specification on train plus validation, including any preprocessing. For a selected average, refit each selected component and then average its predictions.

Evaluate once on the supplied test rows. Compare the selected model's test RMSE with a mean forecast and straight-line regression refitted on the same development rows. Save predictions with customer IDs and a final comparison table. Do not change settings in response to test results.

Write a short account of the prediction question, your model choice, the evidence for that choice and the final prediction error. Distinguish forecasting spending from identifying a causal effect.
```

### Track H: High-dimensional job postings (`jobs_A/B/C.parquet`)

#### H1. Inspect the high-dimensional job data

- **Goal:** Count observations and coefficients before fitting.
- **Check question:** Why are 5,000 word columns different from one customer input?
- **Professor's note:** There are 3,000 training equations but 5,001 coefficients including the intercept. OLS can return a fitted solution; it cannot identify a unique coefficient vector from these rows. Binary powers duplicate columns.

```text
Start a separate Python analysis on CPU using jobs_A.parquet and its dictionary. Read the supplied files; do not generate replacements.

Identify salary_k, the 5,000 binary word inputs, posting_id and split. Confirm 3,000 training, 1,000 validation and 1,000 test rows. Exclude ID, split and salary from predictors.

Count coefficients including the intercept. Check constant training columns and verify that squaring any binary word column reproduces that column. Explain why adding powers of these inputs differs from adding powers of months in the customer exercise. Save the audit; do not fit models or inspect test outcomes yet.
```

#### H2. Find different OLS coefficients with the same training fit

- **Goal:** A fitted OLS solution need not be unique.
- **Check question:** Can different coefficients give the same prediction for every training posting?
- **Professor's note:** All displayed fits use the real 3,000 rows. The coefficient direction is in the null space of the training design; all coefficients change together. Python increases by the slider amount. Training predictions remain the same while validation predictions change. This slider diagnoses nonuniqueness; do not select a model by its validation minimum.

```text
Fit the mean-salary baseline and OLS using all 5,000 word columns. Report training and validation RMSE.

Construct another OLS solution with identical training predictions. Find the smallest combined coefficient change that raises the Python coefficient by 1 ($1,000), while preserving every training prediction; allow the intercept and other coefficients to change too.

Multiply that change by amounts from -20 to 20. Plot training and validation RMSE and report the Python coefficient for each fit. Verify identical training predictions numerically. Explain why software can return an answer even when the data do not determine unique coefficients. This is a diagnostic, not model selection. Keep test outcomes unused.
```

#### H3. Compare ways of dropping word inputs

- **Goal:** The rule for dropping columns changes the forecast.
- **Check question:** Does a common word necessarily predict salary? What information can screening lose?
- **Professor's note:** Compare nested subsets of 20, 100 and 500 words. Frequency uses only training X; salary screening uses training X and y. Both are estimated within training. Enough rows relative to columns is necessary but not sufficient: retain the rank check. Validation selects the rule and count.

```text
On jobs A, compare two rules for retaining 20, 100 or 500 words: highest training frequency, and largest absolute training correlation with salary. Exclude constant columns. Define screening as choosing inputs before fitting the joint regression.

Fit OLS with an intercept to each retained set. Report rank (independent word columns, excluding the intercept), retained words, training RMSE and validation RMSE. Plot both errors against the number retained, separately for each rule. Compare with full OLS and the mean baseline.

Choose rule and count using validation. All word ranking must use training rows only. Explain why having fewer columns than rows is not enough if columns duplicate each other, and why dropping words may discard salary information. Leave test outcomes unused.
```

#### H4. Construct word interactions and fit OLS

- **Goal:** One word's effect can depend on another.
- **Check question:** What changes when both words appear that a model with separate word effects cannot capture?
- **Professor's note:** Use senior and Python plus eighteen other training-screened words. The product is one only when both are present. Keep both main effects. Compare main effects, one interaction, and all pairs occurring in at least ten training postings. The ten-row cutoff is a chosen support rule, not a statistical guarantee. These added coefficients still use OLS.

```text
Keep senior and Python plus the 18 other words with the largest absolute training correlation with salary. Fit OLS using these 20 main effects.

Create senior × Python: it equals 1 only when both words appear. Count the four 0/1 combinations. Refit OLS including this product and both main effects. Show predicted salary for the four combinations, holding other words at zero. Explain the Python effect with and without senior.

Then add every pair among those 20 words that co-occurs in at least 10 training postings. Report how many columns were added, their rank, training RMSE and validation RMSE. Compare all three specifications. Never generate all pairs of 5,000 words. Keep test outcomes unused.
```

#### H5. Test a setting where an interaction matters

- **Goal:** A joint-word premium cannot be represented by separate effects.
- **Check question:** Why does an extra premium for both words require the product term?
- **Professor's note:** Explicit controlled outcome change on the existing rows, not a claim about the original job data. Hold the chosen twenty columns fixed. Add 20 thousand only to postings containing both senior and Python, on train and validation. The added interaction coefficient rises by exactly 20 in full-rank OLS; residuals of the interaction fit are unchanged. The additive model cannot represent the four-cell change.

```text
Keep the original files unchanged. In a separate experiment, define a new salary as original salary_k + 20 × senior × Python. Only postings containing both words receive the extra $20,000.

Keep the same 20 main columns chosen in H4. On the original and modified outcomes, fit OLS with those main effects and then OLS with the additional senior × Python term. Use the same training and validation rows.

Plot the four predicted word combinations and compare validation RMSE. Show the fitted interaction coefficient before and after the change. Explain why adding main effects cannot raise only the both-words prediction. Do not mix this modified outcome into the original salary-model comparison or use test outcomes.
```

#### H6. Keep all words and shrink their coefficients

- **Goal:** Ridge penalizes large coefficients instead of dropping columns.
- **Check question:** What extra rule selects coefficients when ordinary least squares has many solutions?
- **Professor's note:** A positive ridge penalty selects a unique penalized solution with an unpenalized intercept here, including when p exceeds n. Scaling determines how coefficient sizes are compared. It is not a cure for missing interactions or causal identification. Compare to the best screened OLS, not just full OLS.

```text
Return to original jobs_A salaries and all 5,000 word columns. Ridge adds a penalty for large coefficients; it need not drop words to fit when inputs outnumber observations.

Standardize using training rows only, preserve sparse inputs and leave the intercept unpenalized. Fit ridge penalties 0.1, 1, 10, 100, 1000 and 10000 using solver='lsqr', tol=0.000001 and one CPU worker.

Plot training and validation RMSE against penalty, select by validation, and compare with full OLS and the best reduced-column OLS. Save coefficients, settings and validation predictions with IDs. Explain what shrinking changes and why a smaller training error is not the selection rule. Do not use test outcomes.
```

#### H7. Let the penalty select and shrink words

- **Goal:** Lasso can remove inputs during the joint fit.
- **Check question:** How does lasso differ from ranking words separately and then running OLS?
- **Professor's note:** Lasso jointly fits and penalizes all inputs. Screening ranks each word separately; it is not equivalent. Compare all original-outcome A candidates, including reduced OLS and interaction models. Retaining or excluding a word is predictive, not causal evidence.

```text
Using original jobs A and all word inputs, fit lasso penalties 0.01, 0.05, 0.2 and 1. Fit elastic net at those penalties with l1_ratio 0.1, 0.5 and 0.9. Fit scaling on training only; leave the intercept unpenalized. Use max_iter=10000, tol=0.0001 and retain convergence warnings.

Save training/validation RMSE, nonzero counts, coefficients and aligned predictions. Compare the best settings with ridge, full OLS, reduced-column OLS and H4's interaction models.

Explain how lasso's joint fit differs from ranking individual word-salary correlations before OLS. Show what a zero coefficient does to a forecast. Keep the H5 modified outcome separate and test outcomes unused.
```

#### H8. Repeat the column and penalty comparisons on B and C

- **Goal:** Dropping columns has different costs across the three files.
- **Check question:** Which comparison changes when useful information is spread across many words?
- **Professor's note:** Apply the same frequency/correlation screening counts and penalty grids to B/C. Interaction construction remains an A exercise with named words; do not invent senior/Python columns for B/C. Selection now includes reduced-column OLS, so check actual results rather than forcing lasso/ridge/elastic-net winners.

```text
Repeat H3's frequency and salary-correlation screening, and H6-H7's ridge, lasso and elastic-net fits, on the supplied jobs_B and jobs_C files. Use their dictionaries, split labels and the same grids. Include mean and full OLS baselines.

A has a few large effects; B has many small effects; C has related word sets. Compare the best validation error for each model family and retained-word count. Identify which information dropping columns can lose in each case.

Freeze one original-outcome choice for each file using validation, including the reduced OLS candidates and A's H4 models. Save the chosen preprocessing rule, inputs or selection recipe, settings and predictions. Keep test outcomes unused.
```

#### H9. Check whether word coefficients are stable

- **Goal:** Related words can share predictive information.
- **Check question:** Would you trust one fitted coefficient as a stable salary premium?
- **Professor's note:** Choose the most correlated pair within the first family using original training inputs only. Fix the selected lasso/elastic-net penalties, bootstrap the training rows five times and refit scaling each time. Compare coefficient allocation and validation error without selecting a new model. Similar prediction is not proof of stable or causal word effects.

```text
On jobs C, find the most positively correlated pair among family_01 words using training inputs only. Display their joint frequencies and correlation.

Keep H7/H8's selected lasso and elastic-net penalties fixed. Make five bootstrap samples, each drawing 3,000 training postings with replacement (seed 634239). Refit scaling and each model on each sample.

Plot the two coefficients and their sum across refits. Score predictions on the same validation postings. Compare changes in coefficients with changes in prediction error; do not choose a new model from these refits.

Explain why related words can share information and why a retained word, a zero coefficient or even a stable coefficient does not identify the effect of changing a job title. Do not use test outcomes.
```

#### H10. Refit and test each frozen salary model

- **Goal:** Evaluate the frozen procedure on untouched postings.
- **Check question:** Did any test outcome affect your chosen words, interaction rule or penalty?
- **Professor's note:** Refit on all 4,000 development rows. Recompute training-derived screening/scaling using those rows; keep the chosen selection rule/count or interaction recipe/penalty fixed. This evaluates the complete selected procedure. Do not select a different method from test performance.

```text
For original jobs A, B and C, use the model and settings already selected on validation. Refit each frozen procedure on train plus validation: 4,000 postings.

If selected inputs came from screening, rerank on those development rows using the frozen rule and count. If interactions were selected, retain the frozen construction rule. Refit scaling and coefficients as needed. Do not use test outcomes in any of these operations.

Evaluate once on the 1,000 test postings, beside refitted mean and full OLS baselines. Save predictions with IDs and the final comparison. Explain what the job exercise adds: too many columns, column selection, interactions, shrinkage and coefficient stability. Do not change the choice after seeing test errors.
```

### Track D: Handwritten digits (`digits.csv`)

#### D1. Turn handwritten images into model inputs

- **Goal:** An image supplies 64 pixel inputs.
- **Check question:** Can you reconstruct an image from its input columns without using its label?
- **Professor's note:** This is the real UCI Digits subset bundled with scikit-learn, not MNIST. Use the fixed 1,077/360/360 image split. Values are counts of ink pixels in source-image blocks, from zero to sixteen. Reconstruct in row-major order; IDs, split and the label are excluded from X. The visible gallery uses training images only. The classroom random split does not establish performance on new writers.

```text
Use digits.csv and digits_dictionary.csv. Each row is one handwritten digit. The 64 pixel columns form an 8 by 8 image, in row order. Values run from 0 (background) to 16 (most ink); digit is the known label, 0-9. Exclude image_id, split and digit from model inputs.

Keep the supplied split: 1,077 training, 360 validation and 360 test images. Build a Python analysis on CPU. Confirm the dimensions, pixel range, labels and split counts.

Display training images with their labels. Build a self-contained HTML viewer: select an image, see its pixels and numeric values, and click a pixel to identify its input column. Show how flattening the image creates one row with 64 inputs. Save the audit and viewer. Do not fit models or inspect test outcomes yet.
```

#### D2. Fit classification trees and inspect a leaf

- **Goal:** Choose tree depth using classification accuracy.
- **Check question:** Why do we predict ten probabilities rather than average the digit labels?
- **Professor's note:** Classification is categorical prediction. A leaf predicts its training class proportions. Log loss penalizes assigning low probability to the true class; split selection reduces this loss. Accuracy counts largest-probability predictions that match labels. Do not use squared errors between digit numbers. Here depth eight beats unlimited depth on validation; min_samples_leaf is fixed at five. Zero-probability mistakes produce large log loss, so accuracy and probability quality can rank models differently.

```text
Continue with the same digit data. Fit a training-class-frequency baseline and DecisionTreeClassifier models with criterion='log_loss', max_depth=3, 8 and None, min_samples_leaf=5 and random_state=63423. Use training images only.

For each model, predict ten probabilities for each validation image. Choose the digit with the largest probability. Report training and validation accuracy, plus validation log loss. Accuracy is the fraction classified correctly; log loss penalizes low probability for the actual label.

Trace one image through a fitted tree's pixel questions. For its final leaf, count the training labels and reproduce its probabilities from those counts. Plot accuracy against allowed depth. Explain why predicting the average digit would be wrong. Keep test outcomes unused.
```

#### D3. Compare forests and boosted classifiers

- **Goal:** Choose ensemble settings on the same validation images.
- **Check question:** What does a forest average, and what changes across boosting rounds?
- **Professor's note:** The forest averages probability vectors, not the integer labels. Fit the largest forest once and compare prefixes to keep the underlying trees fixed. Feature subsampling draws eight of sixty-four pixel candidates at each node (sqrt). The histogram booster bins pixel values with max_bins sixteen, unlike the exact forest splitter. It optimizes multinomial log loss: updates class scores via loss gradients and curvature, then softmax converts scores to probabilities. It does not fit digit minus predicted digit. One round includes ten trees, one per class. Use staged prediction to score 20/50/100 rounds; early_stopping=False prevents a hidden internal validation split. All thread counts are one.

```text
Compare classifiers on the same training and validation images, using CPU and random_state=63423.

RandomForestClassifier: criterion='log_loss', max_features='sqrt', min_samples_leaf=1, n_jobs=1. Compare 10, 50 and 150 trees. For one image, average the trees' ten probability vectors and verify the forest prediction.

HistGradientBoostingClassifier: learning_rate=0.1, max_leaf_nodes=15, max_bins=16, early_stopping=False. Compare 20, 50 and 100 rounds. Here a round adds one small tree per digit class. Limit numerical-library threads to one.

Plot training and validation accuracy against tree count or rounds. Also report validation log loss. Within each family, select highest validation accuracy; break ties using lower log loss. Explain why this boosting classifier does not fit actual digit minus predicted digit. Leave test unused.
```

#### D4. Average probabilities and inspect mistakes

- **Goal:** Compare probabilities and chosen labels separately.
- **Check question:** Can two models rank differently on accuracy and log loss?
- **Professor's note:** Compare the selected tree, forest and booster with a simple average of the selected forest and booster probability vectors. Select accuracy first; use lower validation log loss only to break ties. Forest150 wins accuracy here while booster100 has lower log loss. The average is not guaranteed to improve either score. The next view is a selectable confusion matrix with actual validation images and probabilities. Empty cells cannot supply examples. No test outcome enters selection.

```text
Average the selected forest and boosting models' probability vectors for each validation image, then choose the largest entry. Do not average predicted digit labels.

Compare the selected tree, forest, boosting and probability average using validation accuracy and log loss. Select highest accuracy, breaking ties by lower log loss. Freeze that model and its settings.

Extend your HTML dashboard. Select a model and image; display the image, actual label, predicted label and ten probabilities. Add a confusion matrix: rows are actual digits, columns are predicted digits, cells count images. Clicking a cell should show matching examples.

Inspect several mistakes and confidently wrong predictions. Save aligned validation probabilities with image IDs, the comparison and your explanation. Keep test outcomes unused.
```

#### D5. Refit, test and change the image position

- **Goal:** A one-pixel shift can change the prediction.
- **Check question:** What does test accuracy establish, and what image changes remain untested?
- **Professor's note:** Freeze the chosen family and settings from validation; refit on 1,437 development images and evaluate once on 360 test images. A predeclared separate stress test shifts one pixel right, zero-fills the left column and drops the rightmost column. This may crop edge ink, so do not attribute all loss to translation alone. Both scores use the same final model and labels. No post-test retuning. The image examples are the first originally correct test images that become wrong after the shift, selected to illustrate failure; the overall scores use all 360 images. Data augmentation and models that exploit image neighborhoods are possible later extensions, not claimed to have been fitted here.

```text
Refit the frozen choice on the 1,437 training plus validation images. If you selected the average, refit both selected component models. Evaluate once on the 360 test images: accuracy, log loss and a confusion matrix. Save predictions with image IDs.

Then run a separate stress test on that same fitted model: move every test image one pixel to the right, fill the left column with zeros and discard the rightmost column. Do not wrap pixels or change labels. Some edge ink may be cropped.

Compare original and shifted accuracy. Show the same images side by side with their predictions and probabilities. Do not tune the model after seeing either test result. Explain why good accuracy on centered images may not transfer to differently positioned handwriting, and what new data would test that concern.
```

### Track S: Shakespeare text (`shakespeare_raw.txt`)

#### S1. Turn the book into prediction examples

- **Goal:** Use earlier characters to predict the next one.
- **Check question:** Explain what one row contains and why the book is split before windows are formed.
- **Professor's note:** Show an actual passage from the supplied text. A sliding window creates inputs and an observed next-character label. Split contiguous text before constructing windows to prevent adjacent overlapping windows from crossing train/validation/test. Learn vocabulary from training only; reserve unknown for later unseen characters. The raw archived copy omits Gutenberg wrappers. The cleaner removes 293 right-margin verse numbers, retains sonnet headings, punctuation and dialogue. One character is one token in this exercise.

```text
Use shakespeare_raw.txt, the plain-text Complete Works from Project Gutenberg. Keep the original file. Read it as UTF-8. This archived copy already omits the Gutenberg wrappers. Inspect its beginning and end. Remove verse line numbers at line ends when separated from the verse by multiple spaces; preserve sonnet numbers and numbers in the writing. Normalize line endings and Unicode to NFC; strip indentation and trailing spaces from each line; reduce runs of blank lines to one blank line. Preserve capitalization, punctuation and line breaks. Save the cleaned text and record its length.

Split the cleaned text into contiguous 60% training, 20% validation and 20% test portions BEFORE constructing examples. No window may cross a split boundary.

One observation is the previous eight characters and the next observed character. Show several consecutive examples from the book, moving one character each time. Mark spaces and line breaks visibly. Build a small HTML view that moves this window through an actual passage. Explain the inputs and label; do not fit a model yet.
```

#### S2. Fit and compare next-character forests

- **Goal:** More examples improve next-character predictions.
- **Check question:** Explain what information the frequency baseline ignores and why context length is chosen on validation.
- **Professor's note:** Four real CPU fits use the same target positions at each sample size and contexts of 4 or 8. Each position is one-hot encoded, so a tree can ask whether a position holds a particular character. With 98 classes including unknown, eight positions create 784 binary inputs. Settings cap each of 80 trees at 1,024 leaves, at least two fitting observations per leaf, and half the binary inputs are candidates at each node. 98% forest probabilities plus 2% training character frequencies are used throughout to avoid zero-probability labels. Counts have add-one smoothing. Score actual next characters on the same validation targets. Larger context is only marginally better by log loss here: do not claim a decisive advantage. Leave test untouched. The frozen fitted model is retained for generation and the final test; it is not refit on validation.

```text
Continue with the same text and split. Learn the character vocabulary from training; reserve an unknown symbol for unseen characters. Encode each position using 0/1 character indicators, not numerical letter rankings.

Use NumPy default_rng permutations with seed 63423 to sample 30,000 training target positions without replacement, leaving eight preceding characters. Take the first 3,000 as the smaller sample. Sample 10,000 validation positions with seed 63424. Compare contexts of four and eight characters on those same targets.

For each combination fit RandomForestClassifier on CPU: 80 trees, max_leaf_nodes=1024, min_samples_leaf=2, max_features=0.5, criterion='log_loss', random_state=63423, n_jobs=1. Compare with training character frequencies that ignore context. Add one to each frequency count; normalize. Blend each forest prediction with 2% of those frequencies to avoid zero probabilities.

Report training/validation accuracy and validation log loss. Select lowest validation log loss. Leave test unused. Save the fitted model, vocabulary, settings and aligned validation predictions.
```

#### S3. Generate text from the fitted probabilities

- **Goal:** Predict, append a character, then predict again.
- **Check question:** Explain the difference between most-likely generation and sampling, and identify the context used at each step.
- **Professor's note:** This is live exact inference from the exported selected forest, not playback of a stored continuation. Each split tests a one-hot indicator at threshold 0.5; average leaf class probabilities and retain the fixed frequency blend. Mask unknown only for generation and renormalize. The slide displays the input and probabilities used for the last added character, then the text including that character. Reset restores HAMLET followed by a newline and random seed 17. Most-likely and sampled generation use the same fitted model. The frequency baseline ignores context. Text_Lab.html also allows arbitrary seeds and temperature, which changes sampling only. The current model uses eight characters; earlier generated characters outside that window are unavailable.

```text
Use the selected fitted forest. Build a self-contained HTML generator with the fitted trees embedded; it must run offline without an AI API. Verify browser probabilities against Python for several contexts. Keep the frequency blend from S2.

Enter starting text such as HAMLET. followed by a line break. Display the current context, probabilities of likely next characters and generated text. Provide Generate one character, Play, Pause and Reset. Keep the context length equal to the fitted model's input length.

Compare choosing the most probable character with sampling from predicted probabilities. Append each chosen character, move the window and repeat. Exclude the unknown symbol from generation and renormalize. Include a fixed random seed for reproducibility.

Show the context and probabilities that produced each added character. Compare generation from the forest with the context-free frequency baseline. Explain how later predictions can depend on the model's own earlier mistakes.
```

#### S4. Evaluate prediction and inspect generated writing

- **Goal:** A useful prediction score does not ensure coherent writing.
- **Check question:** Explain why the test supplies real context but generation supplies its own previous characters.
- **Professor's note:** The selected forest predicts 41.97% of 10,000 held-out next characters correctly, with natural-log loss 2.0837. All preceding characters in test windows are actual book text. Generated text instead feeds its own characters back. The real greedy continuation repeats with the with the. Do not imply a short matching phrase proves memorization: inspect longer matches, exclude the seed, and compare with common phrases. The companion matcher reports its longest checked match up to 120 characters. An RF character language model illustrates the generation loop but is not a transformer or a large language model. No neural network, API, GPU or pretrained model is used.

```text
Freeze the selected fitted model. Sample 10,000 test target positions using a NumPy default_rng permutation with seed 63425, with eight preceding characters available. Evaluate accuracy and log loss using the actual preceding book characters. Do not change the model after seeing test results.

Generate 160 characters from the same starting text in both most-likely and sampling modes. Inspect spelling, speaker formatting, repetition and meaning. Search the training portion for matching stretches of the generated continuation; exclude the starting text from this check. A short common phrase alone does not establish memorization.

Explain the difference between predicting the next character after real text and continuing after generated text. Why can a useful held-out prediction score coexist with incoherent generation?

Optional: add a temperature control. Lower values favor high-probability characters more strongly; higher values flatten the sampling distribution. Show that this changes how probabilities are sampled, not the fitted forest.
```

#### S5. Restrict generation to known words

- **Goal:** A word rule changes sampling, not the forest.
- **Check question:** Can you show a forbidden character losing probability while the fitted forest stays unchanged?
- **Professor's note:** Keep the original forest, source split and fitted probabilities. Build a lowercase lexicon from training words occurring at least three times, retaining one-letter a/i/o. Unicode letters and internal apostrophes are supported. Prefix masks allow only extensions leading toward a vocabulary word. Word-ending punctuation/whitespace is allowed only for complete words; sentence punctuation is followed by a space. Renormalize allowed choices. On this recap temperature is 1, so the plotted before/after probabilities isolate the hard mask. Generated partial final words do not count as completed words. Initial prefixes outside the lexicon stop with a clear error. This is constrained decoding, not refitting. It enforces vocabulary membership, not grammatical sentences or a consistent topic. Valid rare or new words are excluded. The original unconstrained models remain available.

```text
Keep the fitted character forest. Change only how its next-character probabilities are sampled.

From the training text, collect lowercase words occurring at least three times. Include internal apostrophes; allow one-letter words only if they are a, i or o. Build a list of their prefixes.

At each character, mask choices that cannot extend the current word toward a vocabulary word. Permit a space or punctuation only after a complete word. Insert a space after sentence punctuation. Renormalize the remaining probabilities before sampling. Show an error if a supplied starting prefix has no legal continuation; do not silently remove the constraint.

Add Constraint off/on to the dashboard. Show the original and restricted probabilities side by side. Compare 300 generated characters using the same starting text, temperature 1 and random seed 17. Exclude the unfinished final word when counting vocabulary matches.

Does this improve spelling? Does it produce grammatical sentences or maintain a topic? Which valid words can the model no longer write? Explain why this changes generation, not the fitted forest.
```

#### S6. Learn which words follow a phrase

- **Goal:** Count the tokens that followed the same phrase.
- **Check question:** Explain what provides each probability, why a longer context has fewer matches, and why readability and log loss can disagree.
- **Professor's note:** New estimator: a word n-gram model, with one to three preceding tokens, using only the whole original training portion. It is not an enlarged random forest. Tokens are Unicode words, internal apostrophes, six punctuation marks and line breaks; collapse consecutive line breaks after tokenization to at most two. Vocabulary retains tokens occurring at least three times and maps others to unknown. Begin with add-one global frequencies. At each observed longer suffix with n>=2 occurrences, interpolate its empirical frequencies with the shorter-context forecast using n/(n+5) and 5/(n+5). The count recap shows raw counts/shares, then describes the shrinkage; these are not falsely labeled as the final smoothed probabilities. Controls compare contexts I pray versus pray. The next page actually evaluates and samples the exported word model. Generation excludes unknown; optional repetition penalty divides recent words' weights by three, then renormalizes. Temperature and repetition rules are decoding settings, not new estimates. No more than two consecutive line breaks are allowed. The validation page scores the same 10,000 word-token targets, including rare/unseen targets grouped as unknown. Accuracy rises across one/two/three-token models while log loss worsens: sparse long contexts can be overconfident. The initial three-token dashboard is a demonstration, not the validation-log-loss winner. Do not compare word and character losses, or reuse the previously opened test set to select improvements.

```text
Use the same training text to build a count-based word language model. Tokens are words, punctuation (. , ; : ! ?) and line breaks. Preserve case; normalize apostrophes; keep at most two consecutive line breaks. Learn tokens appearing at least three times; map rarer tokens to unknown.

Count next tokens after one, two and three preceding tokens. If a context occurs fewer than twice, use a shorter suffix. Start with add-one-smoothed token frequencies. For each available longer context with n examples, average its frequencies with the shorter-context prediction: weight n/(n+5) on the longer context and 5/(n+5) on the shorter.

Extend the dashboard: context length, temperature, and optional repetition penalty. Divide a recent word's sampling weight by three if it appeared in the last 20 tokens; renormalize. Exclude unknown from generation and prevent three consecutive line breaks. Retain the original forest modes.

Compare outputs from the same seed. Evaluate accuracy and log loss on 10,000 matching validation targets. Do not compare word log loss directly with character log loss. Do not reuse the opened test set to choose improvements. Explain readability, repetition, unseen words and uncertainty with longer contexts.
```

#### S7. Impose a simple sentence structure

- **Goal:** A supplied grammar can enforce sentence form.
- **Check question:** Which parts of the sentence came from fitted probabilities, and which were forced by the human-written grammar?
- **Professor's note:** Use the same word-count model. The instructor supplied a finite sentence grammar and word-role lists; the model did not learn them. At each slot, zero out all other tokens and renormalize. Fixed The, the and period are forced. The deck uses temperature 1 and no repetition penalty, isolating the grammar restriction. The starting text is context only; the output panel shows generated sentences. Lowercase singular person nouns and third-person singular verbs ensure subject-verb agreement in this deliberately narrow frame. Sentences can be grammatical yet tautological or implausible. This is an example of constraining allowed output form, not evidence that an n-gram model has learned general grammar or meaning. The full extended dashboard retains free generation, earlier character models and the known-word mask.

```text
Keep the fitted word model. Add a Sentence template mode using this exact structure:
The [adjective] [person] [verb] the [adjective] [person].

Adjectives: young, old, noble, gentle, brave, cruel, proud, fair.
People: king, queen, prince, lord, lady, knight.
Verbs: loves, fears, trusts, hates, knows, follows, praises, serves.

At each position, compute the model's usual next-token probabilities. Keep only the tokens allowed by that position, renormalize, then sample. The fixed words and final period are forced. Display the active position, its permitted words, and probabilities before and after the rule.

Generate several sentences. Compare them with free generation from the same fitted model. Keep temperature at 1 and random seed 17; turn the repetition penalty off. Use starting text as context, but show only newly generated sentences in this mode.

Which aspects are learned from Shakespeare, and which did we supply? Can a grammatically correct sentence still be implausible? Explain why this rule improves sentence form without teaching the model grammar or understanding.
```

#### S8. Ask a question and inspect the evidence

- **Goal:** Compare a continuation with a source passage.
- **Check question:** Which output answers the question, and which words can you verify in the source?
- **Professor's note:** The existing word model was trained on next-token examples, not instructions or question-answer pairs. Its maximum context is three tokens. This recap computes a fresh 48-token continuation from the fixed model for each selected question. The standalone Question_Lab also computes keyword retrieval live over the original training portion, with speaker/scene boundaries and cleaned-book line locations. Remove common question words, require every remaining keyword, and rank by the sum of their inverse-frequency weights divided by the square root of the number of distinct passage terms. This deliberately transparent search cannot handle synonyms or entailment. A retrieved quotation may still fail to answer the question. The default asks about the quality of mercy to make the lexical evidence explicit. The Wi-Fi example has no matching passage; do not infer that all failed searches prove absence of an answer. Quoted output is copied from the source and labeled; the generator did not compose it. The standalone can seed generation from the passage, exposing that only its final three tokens remain. Do not claim this toy is instruction tuned, that retrieval makes its prose factual, or that we trained a transformer. More capable learned QA and longer context are possible extensions. All model parameters, fitting data and final test remain unchanged.

```text
Keep the text models and add a question-answering tab. Start with: "What does Portia say about the quality of mercy?" Also try Jaques on the world as a stage, and a question about resetting a Wi-Fi router.

First append the question to the fitted word model and generate a continuation. Show the last three tokens it actually uses. Does the continuation answer the question? Do not replace this model with an AI API or a prepared answer.

Next index passages from the original training text, keeping work, speaker, scene and cleaned-book line numbers. Search using the question's informative words. Show the search terms and up to three matching passages. Explain the ranking and its failure with synonyms. Keep speeches and scenes separate.

Return a relevant passage as a quotation with its source. If the search finds no match, say so. Never present generated text as a quotation. Check that the passage actually addresses the question; keyword overlap alone is not enough.

Finally seed the same word model with the retrieved passage and generate again. Compare the quotation with this continuation. Did the three-token model retain the question or evidence? Explain what additional training and context capacity a model would need to compose an answer supported by the passage. Keep the models fixed and run everything on CPU, offline.
```
