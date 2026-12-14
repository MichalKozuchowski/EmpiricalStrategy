# Speaking notes: slides 6–7 (Michal)

Same text as the speaker notes in the deck. Read the SCRIPT part aloud; the rest is backup for questions.

---

## Slide 6: Half the 2019 tariff reached Iowa, then Iowa added 50%

### Script (about 1.5 minutes)

So the tariff raised prices. The next question for Iowa is how much of the tariff actually showed up in Iowa's prices.

This chart follows one standard 750 ml bottle of single-malt Scotch, and every bar is in dollars per bottle. The top bar is the tariff paid at the border: $3.43 a bottle. The second bar is how much more suppliers started charging Iowa: $1.55. That's about 45% of the tariff. Exporters and importers absorbed the other half by taking lower margins.

The third bar is the price stores pay. Iowa adds its 50% markup on top of the supplier price, so that price went up $2.32. And the last bar is the part of that rise the state keeps: 77 cents a bottle. Because Iowa's markup is a percentage, the tariff actually earned the state a little more money.

How we got these numbers: we start from the price increase on the previous slide, about 5% for single malt. That comes from a difference-in-differences comparison of taxed and untaxed whiskies. A tariff is charged on a bottle's value at the border, not on Iowa's price, so we took the border value from U.S. Census import records. For single malt it's about half of what Iowa pays suppliers. Dividing the rise in the supplier price by the tariff gives the share passed on: 45% for single malt and 49% for liqueurs. The numbers under them are 95% confidence intervals. So in 2019, roughly half the tariff reached Iowa.

### What the chart shows

Four bars, dollars per 750 ml bottle of single malt (86 proof): tariff paid at the border $3.43; rise in Iowa's supplier price $1.55; rise in Iowa's price to stores $2.32 (= $1.55 x 1.5); of which extra for the state $0.77 (= 50% of $1.55).

### Method

Step 1, price effect: difference-in-differences on Iowa prices, taxed vs untaxed products before vs after Oct 2019, product and month fixed effects, standard errors clustered by product, weighted by sales. Single malt +5.2% (s.e. 0.9 points), liqueurs +6.3% (s.e. 2.3).

Step 2, border value: Census International Trade API, dutiable imports Nov 2019-Feb 2021. Single malt HS 2208.30.30 from the UK, $21.72 per proof liter, effective tariff 24.5%. Liqueurs HS 2208.70.00 from Germany, Ireland, Italy, Spain and the UK.

Step 3, pass-through = rise in Iowa's supplier price / tariff per bottle = $1.55 / $3.43 = 45%. The 95% range (30-61%) reflects uncertainty in the step 1 estimate only.

### If asked

Where do border values come from? U.S. Census import records. They are national averages, so Iowa's mix of brands may differ a bit; that is the main caveat.

Who paid the other half? Exporters and importers, through lower margins.

Why does the state gain? The markup is 50% of the supplier price, so a $1.55 rise in that price adds 77 cents for the state.

Source: output/customs_passthrough.md.

---

## Slide 7: 2025–26: 10–15% tariffs, and no change in Iowa prices

### Script (about 2 minutes)

Now compare that with the tariffs that started in April 2025: 10 to 15% on spirits from Europe and the UK, with the rate changing several times since. We ran the same kind of comparison: European and UK spirits against American, Canadian and Mexican spirits, which weren't tariffed.

Here's how to read the chart. The left panel is price; the right panel is the amount sold. Each dot is one month, and the black dashed line is April 2025, when the tariffs started. The three colored lines are UK whisky, other UK spirits like gin, and EU spirits. A dot at zero means that group's prices moved exactly like untaxed American spirits. The vertical bars are 95% confidence intervals, and the colored dashed lines mark each later change in the tariff rate.

After April 2025, all three price lines stay close to zero. Across the five tariff changes, the price difference was between minus 1.6% and plus 0.9%. If suppliers had passed the full tariff on, we'd expect about plus 6%. The amounts sold, on the right, are much noisier, and we'll come back to sales in the next section.

We also checked whether suppliers raised prices quietly, by relaunching a product under a new item number. They didn't: relaunched European and UK products rose about 1%, less than relaunched American ones at about 5%.

Why is this so different from 2019? Our best explanation is that these tariffs were smaller, disputed and looked temporary, and big importers tend to set one national price. That's our interpretation, not something we could test.

So the lesson for Iowa's budget: whether a tariff reaches Iowa is the suppliers' decision, and the state shouldn't count on it either way. Next, we look at the bigger question: when prices do rise, how much less do people buy?

### What the chart shows

Event study. x-axis: months relative to April 2025. y-axis: log-point gap vs US + USMCA spirits (0.01 is about 1%), relative to the 12 months before April 2025. Left: posted Iowa price. Right: liters sold. Lines: UK whisky (red), UK gin and other spirits (green), EU (blue). Bars: 95% confidence intervals, weighted by sales. Dashed lines: black = 10% tariffs start (Apr 2025); blue = EU 15% (Aug 2025) and EU 10% (Mar 2026); red = UK whisky 0% (Aug 2026).

### Method

Difference-in-differences / event study on 2,611 products (88,747 product-months) sold both before and after April 2025. Treated = UK and EU brands; control = US + USMCA spirits (tariff-free). Product and month fixed effects, standard errors clustered by product, base = Apr 2024-Mar 2025. One estimate per tariff period: -1.6% to +0.9%. Robustness: allowing each group its own linear trend, at most +2.5%.

### If asked

Why was the EU line about 2-4% higher two years before the tariff? EU prices were already drifting down relative to US spirits before 2025. That's why we also ran the version with group trends; it still finds at most +2.5%, far below the roughly 6% full pass-through.

Why compare with Canadian and Mexican spirits? Under the USMCA trade agreement they were exempt from these tariffs.

Could prices still rise later? Possibly. We see no change through our latest data; if the tariffs stick, suppliers may pass them on later.

Sources: output/tariff2025_results.md, docs/data_notes.md.
