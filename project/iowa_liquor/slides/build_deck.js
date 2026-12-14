// build_deck.js: builds slides/Iowa_Liquor_Final.pptx from the figures in ../output (pptxgenjs).
// Run from project/iowa_liquor:   node slides/build_deck.js        (needs: npm install pptxgenjs)
// Every number on a slide comes from output/*.md (see the comment next to it).
const path = require("path");
const pptxgen = require("pptxgenjs");

const OUT = path.join(__dirname, "..", "output");
const FIG = (f) => path.join(OUT, f);
const DECK = path.join(__dirname, "Iowa_Liquor_Final.pptx");

// ---------- theme: oak brown + amber (whiskey), rust and blue match the matplotlib figures ----------
const THEME = {
  name: "Iowa Liquor",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1F1A17", lt1: "FFFFFF", dk2: "3B2A20", lt2: "F3EFEB",
    accent1: "C8811A", accent2: "993F2A", accent3: "2B6CB0", accent4: "6B7F5E", accent5: "8C7B6B", accent6: "BBBBBB",
    hlink: "2B6CB0", folHlink: "993F2A",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";                              // 13.33 x 7.5 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Is Iowa's 50% liquor markup the right price?";
pres.subject = "MGT 634 final project";
const C = pres.SchemeColor;
const W = 13.333, M = 0.6;                                // slide width, side margin

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "DARK",
  background: { color: HEX.dk2 },
  objects: [],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.lt1 },
  margin: [0.5, 0.6, 0.5, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.35, w: W - 2 * M, h: 1.05, fontFace: THEME.headFontFace,
        fontSize: 30, bold: true, color: C.text2, align: "left", valign: "top", margin: 0 }, text: "" } },
    { text: { text: "Iowa liquor  |  MGT 634 final project", options: { x: M, y: 7.05, w: 2.75, h: 0.3, fontSize: 10, color: HEX.accent5, margin: 0 } } },
  ],
  slideNumber: { x: W - M - 0.6, y: 7.05, w: 0.6, h: 0.3, fontSize: 10, color: HEX.accent5, align: "right" },
});

// ---------- helpers ----------
let sectionNow = "";
function section(t) { pres.addSection({ title: t }); sectionNow = t; }
function content(title) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sectionNow });
  s.addText(title, { placeholder: "title" });
  return s;
}
// small amber circle with a number or symbol (the deck's motif)
function badge(s, x, y, txt, d = 0.46, fill = C.accent1, fs = 14) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill }, objectName: "badge " + txt });
  s.addText(txt, { x, y, w: d, h: d, align: "center", valign: "middle", fontSize: fs, bold: true, color: C.background1, margin: 0, isTextBox: true });
}
// tinted card with a big number and a label
function statCard(s, x, y, w, h, big, label, color = C.accent2, bigSize = 40) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: "card " + big });
  s.addText(big, { x: x + 0.25, y: y + 0.15, w: w - 0.5, h: h * 0.45, fontFace: THEME.headFontFace, fontSize: bigSize, bold: true, color, margin: 0, valign: "bottom", isTextBox: true });
  s.addText(label, { x: x + 0.25, y: y + 0.2 + h * 0.45, w: w - 0.5, h: h * 0.55 - 0.35, fontSize: 14, color: C.text1, margin: 0, valign: "top", isTextBox: true });
}
function card(s, x, y, w, h, head, body, headColor = C.text2) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: "card " + head });
  s.addText([{ text: head, options: { bold: true, color: headColor, fontSize: 15, breakLine: true } },
             { text: body, options: { fontSize: 14, color: C.text1 } }],
            { x: x + 0.2, y: y + 0.12, w: w - 0.4, h: h - 0.24, valign: "top", margin: 0, paraSpaceAfter: 4, isTextBox: true });
}
function bullets(s, items, x, y, w, h, size = 15) {
  s.addText(items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1 } })),
            { x, y, w, h, fontSize: size, color: C.text1, valign: "top", paraSpaceAfter: 8, margin: 0, isTextBox: true });
}
// small source line on the footer row (between the footer label and the slide number)
function src(s, txt, dark = false) {
  s.addText("Source: " + txt, { x: 3.45, y: 7.05, w: W - M - 0.75 - 3.45, h: 0.3, fontSize: 9, color: dark ? C.background2 : C.accent5,
                                 margin: 0, valign: "middle", isTextBox: true, objectName: "source" });
}
function caption(s, txt, x, y, w) {
  s.addText(txt, { x, y, w, h: 0.35, fontSize: 11, italic: true, color: C.accent5, margin: 0, isTextBox: true });
}
const CHART_TXT = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt",
                    legendFontFace: "+mn-lt", titleFontFace: "+mn-lt", catAxisLabelColor: HEX.dk1, valAxisLabelColor: HEX.accent5,
                    catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, dataLabelFontSize: 12, dataLabelColor: HEX.dk1 };

// =====================================================================================================
// Storyline (v3, after review 3): the approved question "Is Iowa's 50% markup the right price?"
// One idea per slide, plain words on the slide, method detail in the speaker notes and the appendix.
// Suggested split (not yet agreed): Laila 1-3, Ray 4-5, Michal 6-7, Sean 8-10, Nick 11-14.
const P = (name) => "Suggested presenter: " + name + ". ";
section("Question");
// 1. title
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: sectionNow });
  badge(s, M, 1.2, "50%", 1.1, C.accent1, 24);
  s.addText("Is Iowa's 50% liquor markup the right price?", { x: M, y: 2.55, w: 12, h: 1.3, fontFace: THEME.headFontFace, fontSize: 44, bold: true, color: C.background1, margin: 0, isTextBox: true });
  s.addText("What two tariffs, 2,800 price changes and a minimum-price bill tell us",
            { x: M, y: 3.85, w: 11.5, h: 0.6, fontSize: 22, color: C.accent1, margin: 0, isTextBox: true });
  s.addText("Michal Kozuchowski, Laila Lapins, Ray Chang, Sean Weller, Nick Giamalis",
            { x: M, y: 5.75, w: 11.5, h: 0.45, fontSize: 18, color: C.background1, margin: 0, isTextBox: true });
  s.addText("MGT 634 Empirical Strategy with AI  |  Final project  |  December 2026",
            { x: M, y: 6.3, w: 11.5, h: 0.4, fontSize: 14, color: C.background2, margin: 0, isTextBox: true });
  s.addNotes(P("Laila Lapins") + "Opening, about 30 seconds. Iowa is one of 17 'control' states: the state itself is the only wholesaler of liquor, " +
             "and by law it sells every bottle at the supplier's price plus 50%. We ask whether 50% is the right number, and right for what: revenue, drinking, or buyers.");
}
// 2. setting + question
{
  const s = content("Iowa buys every bottle and resells it to stores at cost + 50%");
  src(s, "Iowa Code §123.24(2) (2026); Iowa Dept. of Revenue, Iowa Liquor Sales open data; Iowa House File 830 (2025)");
  const boxes = [["Suppliers", "Diageo, Sazerac, Pernod, Bacardi...\nset their price"],
                 ["Iowa (the state)", "only wholesaler\nprice = supplier price + 50%, same in every town"],
                 ["~2,200 stores", "groceries, liquor and convenience stores add their own markup"],
                 ["Drinkers", "~22M liters a year"]];
  const bw = 2.75, gap = 0.37, y = 1.6;
  boxes.forEach(([h, b], i) => {
    const x = M + i * (bw + gap);
    const fill = i === 1 ? C.accent1 : C.background2, tc = i === 1 ? C.background1 : C.text1;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: bw, h: 1.55, rectRadius: 0.08, fill: { color: fill }, line: { color: fill }, objectName: "flow " + h });
    s.addText([{ text: h, options: { bold: true, fontSize: 16, breakLine: true } }, { text: b, options: { fontSize: 13 } }],
              { x: x + 0.15, y: y + 0.1, w: bw - 0.3, h: 1.35, color: tc, valign: "middle", margin: 0, isTextBox: true });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + bw + 0.05, y: y + 0.6, w: gap - 0.1, h: 0.35, fill: { color: C.accent5 }, line: { color: C.accent5 }, objectName: "arrow " + i });
  });
  s.addText("Our question: is 50% the right markup?", { x: M, y: 3.5, w: 12, h: 0.45, fontSize: 20, bold: true, color: C.text2, margin: 0, isTextBox: true });
  const qs = [["Right for revenue?", "Would a higher or lower markup bring in more money? ($139M a year today)"],
              ["Right for drinking?", "Could the same money be raised in a way that cuts drinking? A 2025 bill (HF 830) proposes a minimum price"],
              ["Right when costs change?", "Tariffs raised suppliers' costs in 2019 and 2025. With a percentage markup, Iowa multiplies any cost increase"]];
  const cw = (W - 2 * M - 2 * 0.3) / 3;
  qs.forEach(([h1, b1], i) => card(s, M + i * (cw + 0.3), 4.1, cw, 1.55, h1, b1));
  s.addText("Since our proposal: the detailed substitution model failed (slide 10), so we answer with simple markup arithmetic plus ranges, and we added the tariffs to measure how buyers react to price.",
            { x: M, y: 5.95, w: W - 2 * M, h: 0.6, fontSize: 12, italic: true, color: C.accent5, margin: 0, isTextBox: true });
  s.addNotes(P("Laila Lapins") + "Iowa Code 123.24: the state price is the supplier's price plus a markup of up to 50%, the same for every store. " +
             "The state does not set shelf prices; stores add their own markup. Our data are the state's sales to stores, exactly the level the state controls. " +
             "What changed since the Nov 17 proposal: we planned to estimate the revenue-maximizing markup from a full substitution model; that model could not be identified, " +
             "so the answer uses the textbook markup rule (slide 9) and simulations shown as ranges.");
}
// 3. answer up front
{
  const s = content("The answer up front");
  src(s, "Our estimates from Iowa Liquor Sales (Iowa Dept. of Revenue) and U.S. Census import data; Iowa Code §123.24(2)(b); HF 830 (2025)");
  const cw = 3.85, g = 0.38, y = 1.45, h = 2.75;
  statCard(s, M, y, cw, h, "Below", "the revenue-maximizing markup. Buyers barely react to price, so each extra 10 points of markup would add about $26M a year", C.accent2, 40);
  statCard(s, M + cw + g, y, cw, h, "$27–53M", "a year would go to suppliers, not the state, under the minimum-price bill as written", C.accent2, 40);
  statCard(s, M + 2 * (cw + g), y, cw, h, "45% → 0%", "of tariff costs reached Iowa: about half in 2019, none in 2025. Suppliers decided", C.accent3, 40);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 4.55, w: W - 2 * M, h: 1.95, rectRadius: 0.08, fill: { color: C.text2 }, line: { color: C.text2 }, objectName: "recommendation" });
  s.addText([{ text: "So: 50% is a choice to keep liquor cheap, not a revenue maximum.  ", options: { bold: true, color: C.accent1, fontSize: 18, breakLine: true } },
             { text: "If Iowa wants less drinking at the same revenue, it can tilt the markup toward strong, cheap liquor. The state agency can already do that " +
                     "within a 50% average under current law. The price: buyers of the cheapest bottles pay about $36M a year more.", options: { color: C.background1, fontSize: 16 } }],
            { x: M + 0.3, y: 4.65, w: W - 2 * M - 0.6, h: 1.75, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes(P("Laila Lapins") + "Three numbers to remember. (1) Markup rule: a 50% markup maximizes revenue only if a 1% price rise cuts sales 3%; our estimates are 0.2-0.9% " +
             "(output/markup_policy.md; +$26M at 60% in the central case, range $21-27M). (2) HF 830 with suppliers pricing up to the floor: $27-53M to suppliers " +
             "(output/counterfactuals.md, elasticity -0.63). (3) Pass-through 45% in 2019 (output/customs_passthrough.md), about 0 in 2025 (output/tariff2025_results.md). " +
             "Legal basis: Iowa Code 123.24(2)(b) lets the agency raise markups on selected kinds of liquor if the average return stays within 50%.");
}
// 4. data + methods
section("Data and methods");
{
  const s = content("Data: every bottle Iowa sold to stores, 2018–2026");
  src(s, "Iowa Dept. of Revenue, Iowa Liquor Sales (open data, CC BY 4.0), 2018–2026; our cleaning and counts");
  const cw = 2.85, g = 0.3, y = 1.55, h = 1.45;
  // descriptives.md: bottles 2018-2026 = 261.6M; items.parquet 12,374; state margin 2025 = $141.7M
  statCard(s, M, y, cw, h, "262M", "bottles in 22M orders", C.accent2, 30);
  statCard(s, M + (cw + g), y, cw, h, "12,374", "products (brand × bottle size)", C.accent2, 30);
  statCard(s, M, y + h + g, cw, h, "Same price", "in every store, every town", C.accent2, 28);
  statCard(s, M + (cw + g), y + h + g, cw, h, "3%", "of products change price in a month", C.accent2, 30);
  const x2 = M + 2 * (cw + g) + 0.25;
  s.addText("Why this is hard, and what we did", { x: x2, y: 1.55, w: W - x2 - M, h: 0.4, fontSize: 17, bold: true, color: C.text2, margin: 0, isTextBox: true });
  bullets(s, ["Prices don't differ across stores and rarely move, so we can't just compare places",
              "And when suppliers raise prices, it may be because demand is strong, which hides how much buyers really react",
              "So we look for price changes that come from outside Iowa: two rounds of tariffs on imported spirits",
              "Cleaning mattered: the state portal repeats about 0.5M orders a year; removing them shrinks the \"COVID spike\" from +34% to +11%"],
          x2, 2.05, W - x2 - M, 3.1, 14);
  const ms = [["Before vs after, tariffed vs not", "difference-in-differences"], ["Tariff as a price shock", "instrumental variables"],
              ["Choice among 5,000 bottles", "logit demand"], ["What-if policies", "simulation"]];
  const mw = (W - 2 * M - 3 * 0.25) / 4;
  ms.forEach(([h1, b1], i) => {
    const x = M + i * (mw + 0.25);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 5.3, w: mw, h: 1.15, rectRadius: 0.08, fill: { color: C.text2 }, line: { color: C.text2 }, objectName: "method " + h1 });
    s.addText([{ text: h1, options: { bold: true, color: C.accent1, fontSize: 14, breakLine: true } }, { text: b1, options: { color: C.background1, fontSize: 12 } }],
              { x: x + 0.2, y: 5.35, w: mw - 0.4, h: 1.05, valign: "middle", margin: 0, isTextBox: true });
  });
  s.addNotes(P("Ray Chang") + "Source: Iowa Liquor Sales (Iowa Dept. of Revenue open data), one file a year of about 550 MB, built with DuckDB. Duplicates are exact copies of order lines " +
             "(before Jul 2025 the invoice id is unique per line, so an exact copy can't be a real order). 0.03% of item-days show a price that differs across stores. " +
             "Methods are from the second half of the course: event studies (class 14), IV (class 15), logit demand (classes 18-20).");
}
// 5. 2019 tariff
section("Tariffs");
{
  const s = content("The 2019 tariff raised single-malt prices about 5%");
  src(s, "Our estimates, Iowa Liquor Sales; tariff: USTR Section 301 action (Airbus dispute), from Oct 18 2019; first Iowa COVID case Mar 8 2020");
  const iw = 8.3;
  s.addImage({ path: FIG("fig_tariff2019_monthly.png"), x: M, y: 1.45, w: iw, h: iw / (9 / 4.2), altText: "Monthly gap between single-malt Scotch and other whisky prices in Iowa" });
  caption(s, "Gap between single-malt Scotch and other whiskies, same product each month, weighted by sales. Bars: 95% range", M, 1.5 + iw / (9 / 4.2), iw);
  const x2 = M + iw + 0.35, cw = W - x2 - M;
  // tariff2019_iv_robustness.md / tariff2019_results.md ($-weighted)
  card(s, x2, 1.45, cw, 1.2, "+5.4% single malt, +6.5% liqueurs", "compared with untaxed whiskies and US liqueurs");
  card(s, x2, 2.8, cw, 1.2, "Before COVID", "the jump arrives in Feb 2020 (+4.7%), after old stock sold out; Iowa's first case was Mar 8");
  card(s, x2, 4.15, cw, 1.2, "Not the bourbon tariffs", "same +5.5% when we drop US whiskeys that faced retaliation tariffs");
  card(s, x2, 5.5, cw, 1.2, "Placebo: Irish whiskey +1.3%", "EU whiskey the tariff did not cover: a much smaller move", C.accent3);
  s.addNotes(P("Ray Chang") + "Design: difference-in-differences with item and month fixed effects, standard errors clustered by item, weighted by pre-tariff sales, regular-price items $1-150. " +
             "97 single malts vs 582 untaxed whiskies; 61 covered EU/UK liqueurs vs 235 US liqueurs. The tariff started Oct 18 2019; the price step comes in Feb 2020, " +
             "about one quarterly price review later. After the tariff was suspended (Mar 2021) single-malt prices stayed up (+9.8% in 2022-23); the liqueur gap shrank to +4.4%. " +
             "Sales: no detectable change, which is the next problem (slide 8). Sources: output/tariff2019_results.md, output/tariff2019_iv_robustness.md.");
}
// 6. pass-through
{
  const s = content("Half the 2019 tariff reached Iowa, then Iowa added 50%");
  src(s, "U.S. Census Bureau, International Trade API (HS 2208.30.30, 2208.70.00); Iowa Liquor Sales; our estimates");
  // customs_passthrough.md: duty $3.43, supplier cost +$1.55, Iowa price +$2.32, state margin +$0.77 per 750 ml 86-proof bottle
  s.addChart(pres.charts.BAR, [{ name: "$ per bottle", labels: ["Tariff paid at the border", "Rise in Iowa's supplier price", "Rise in Iowa's price (+50%)", "of which: extra for the state"],
                                 values: [3.43, 1.55, 2.32, 0.77] }],
    Object.assign({ x: M, y: 1.5, w: 6.6, h: 4.9, barDir: "bar", catAxisOrientation: "maxMin", showValue: true, dataLabelPosition: "outEnd",
      dataLabelFormatCode: "$0.00", valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
      chartColors: [HEX.dk1, HEX.accent2, HEX.accent1, HEX.accent5], showLegend: false, barGapWidthPct: 45,
      showTitle: true, title: "Single-malt Scotch, $ per 750 ml bottle", titleFontSize: 13, titleColor: HEX.dk2 }, CHART_TXT));
  const x2 = 7.6;
  s.addText("How we measured it", { x: x2, y: 1.55, w: W - x2 - M, h: 0.4, fontSize: 17, bold: true, color: C.text2, margin: 0, isTextBox: true });
  bullets(s, ["The tariff is charged on the import value at the border, not on Iowa's price",
              "Census import records give that value for single malt: about half of what Iowa pays suppliers",
              "Share passed on = rise in Iowa's supplier price ÷ tariff paid"],
          x2, 2.05, W - x2 - M, 2.6, 14);
  statCard(s, x2, 4.75, 2.45, 1.65, "45%", "single malt\n95% range 30–61%", C.accent2, 32);
  statCard(s, x2 + 2.65, 4.75, 2.45, 1.65, "49%", "liqueurs\n95% range 12–86%", C.accent3, 32);
  s.addNotes(P("Michal Kozuchowski") + "SCRIPT (about 1.5 minutes)\n\nSo the tariff raised prices. The next question for Iowa is how much of the tariff actually showed up in Iowa's prices.\n\nThis chart follows one standard 750 ml bottle of single-malt Scotch, and every bar is in dollars per bottle. The top bar is the tariff paid at the border: $3.43 a bottle. The second bar is how much more suppliers started charging Iowa: $1.55. That's about 45% of the tariff. Exporters and importers absorbed the other half by taking lower margins.\n\nThe third bar is the price stores pay. Iowa adds its 50% markup on top of the supplier price, so that price went up $2.32. And the last bar is the part of that rise the state keeps: 77 cents a bottle. Because Iowa's markup is a percentage, the tariff actually earned the state a little more money.\n\nHow we got these numbers: we start from the price increase on the previous slide, about 5% for single malt. That comes from a difference-in-differences comparison of taxed and untaxed whiskies. A tariff is charged on a bottle's value at the border, not on Iowa's price, so we took the border value from U.S. Census import records. For single malt it's about half of what Iowa pays suppliers. Dividing the rise in the supplier price by the tariff gives the share passed on: 45% for single malt and 49% for liqueurs. The numbers under them are 95% confidence intervals. So in 2019, roughly half the tariff reached Iowa.\n\nWHAT THE CHART SHOWS\n\nFour bars, dollars per 750 ml bottle of single malt (86 proof): tariff paid at the border $3.43; rise in Iowa's supplier price $1.55; rise in Iowa's price to stores $2.32 (= $1.55 x 1.5); of which extra for the state $0.77 (= 50% of $1.55).\n\nMETHOD\n\nStep 1, price effect: difference-in-differences on Iowa prices, taxed vs untaxed products before vs after Oct 2019, product and month fixed effects, standard errors clustered by product, weighted by sales. Single malt +5.2% (s.e. 0.9 points), liqueurs +6.3% (s.e. 2.3).\n\nStep 2, border value: Census International Trade API, dutiable imports Nov 2019-Feb 2021. Single malt HS 2208.30.30 from the UK, $21.72 per proof liter, effective tariff 24.5%. Liqueurs HS 2208.70.00 from Germany, Ireland, Italy, Spain and the UK.\n\nStep 3, pass-through = rise in Iowa's supplier price / tariff per bottle = $1.55 / $3.43 = 45%. The 95% range (30-61%) reflects uncertainty in the step 1 estimate only.\n\nIF ASKED\n\nWhere do border values come from? U.S. Census import records. They are national averages, so Iowa's mix of brands may differ a bit; that is the main caveat.\n\nWho paid the other half? Exporters and importers, through lower margins.\n\nWhy does the state gain? The markup is 50% of the supplier price, so a $1.55 rise in that price adds 77 cents for the state.\n\nSource: output/customs_passthrough.md.");
}
// 7. 2025
{
  const s = content("2025–26: 10–15% tariffs, and no change in Iowa prices");
  src(s, "Our estimates, Iowa Liquor Sales; tariff dates: Executive Orders 14257 (Apr 2025) and 14326 (Aug 2025), Section 122/301 actions (2026)");
  s.addImage({ path: FIG("fig_tariff2025_event_study.png"), x: M, y: 1.45, w: 12.1, h: 12.1 / 2.935, altText: "Event study of 2025-26 tariffs" });
  const y = 5.7, cw = (W - 2 * M - 2 * 0.3) / 3;
  card(s, M, y, cw, 1.2, "Flat", "−1.6% to +0.9% across all 5 tariff changes, vs about +6% if fully passed on");
  card(s, M + cw + 0.3, y, cw, 1.2, "No hidden increases", "relaunched products (new item number) rose less than untaxed ones");
  card(s, M + 2 * (cw + 0.3), y, cw, 1.2, "Why not like 2019?", "smaller, contested, temporary-looking tariffs; big importers price nationally", C.accent2);
  s.addNotes(P("Michal Kozuchowski") + "SCRIPT (about 2 minutes)\n\nNow compare that with the tariffs that started in April 2025: 10 to 15% on spirits from Europe and the UK, with the rate changing several times since. We ran the same kind of comparison: European and UK spirits against American, Canadian and Mexican spirits, which weren't tariffed.\n\nHere's how to read the chart. The left panel is price; the right panel is the amount sold. Each dot is one month, and the black dashed line is April 2025, when the tariffs started. The three colored lines are UK whisky, other UK spirits like gin, and EU spirits. A dot at zero means that group's prices moved exactly like untaxed American spirits. The vertical bars are 95% confidence intervals, and the colored dashed lines mark each later change in the tariff rate.\n\nAfter April 2025, all three price lines stay close to zero. Across the five tariff changes, the price difference was between minus 1.6% and plus 0.9%. If suppliers had passed the full tariff on, we'd expect about plus 6%. The amounts sold, on the right, are much noisier, and we'll come back to sales in the next section.\n\nWe also checked whether suppliers raised prices quietly, by relaunching a product under a new item number. They didn't: relaunched European and UK products rose about 1%, less than relaunched American ones at about 5%.\n\nWhy is this so different from 2019? Our best explanation is that these tariffs were smaller, disputed and looked temporary, and big importers tend to set one national price. That's our interpretation, not something we could test.\n\nSo the lesson for Iowa's budget: whether a tariff reaches Iowa is the suppliers' decision, and the state shouldn't count on it either way. Next, we look at the bigger question: when prices do rise, how much less do people buy?\n\nWHAT THE CHART SHOWS\n\nEvent study. x-axis: months relative to April 2025. y-axis: log-point gap vs US + USMCA spirits (0.01 is about 1%), relative to the 12 months before April 2025. Left: posted Iowa price. Right: liters sold. Lines: UK whisky (red), UK gin and other spirits (green), EU (blue). Bars: 95% confidence intervals, weighted by sales. Dashed lines: black = 10% tariffs start (Apr 2025); blue = EU 15% (Aug 2025) and EU 10% (Mar 2026); red = UK whisky 0% (Aug 2026).\n\nMETHOD\n\nDifference-in-differences / event study on 2,611 products (88,747 product-months) sold both before and after April 2025. Treated = UK and EU brands; control = US + USMCA spirits (tariff-free). Product and month fixed effects, standard errors clustered by product, base = Apr 2024-Mar 2025. One estimate per tariff period: -1.6% to +0.9%. Robustness: allowing each group its own linear trend, at most +2.5%.\n\nIF ASKED\n\nWhy was the EU line about 2-4% higher two years before the tariff? EU prices were already drifting down relative to US spirits before 2025. That's why we also ran the version with group trends; it still finds at most +2.5%, far below the roughly 6% full pass-through.\n\nWhy compare with Canadian and Mexican spirits? Under the USMCA trade agreement they were exempt from these tariffs.\n\nCould prices still rise later? Possibly. We see no change through our latest data; if the tariffs stick, suppliers may pass them on later.\n\nSources: output/tariff2025_results.md, docs/data_notes.md.");
}
// 8. demand
section("Is 50% right?");
{
  const s = content("How much do Iowa buyers react to price? Not much");
  src(s, "Our estimates, Iowa Liquor Sales; Pennsylvania: Seim & Waldfogel, American Economic Review (2013)");
  const iw = 9.0;
  s.addImage({ path: FIG("fig_elasticity_summary.png"), x: M, y: 1.4, w: iw, h: iw / (10 / 4.4), altText: "Elasticity estimates compared with -3" });
  const x2 = M + iw + 0.3, cw = W - x2 - M;
  statCard(s, x2, 1.45, cw, 1.75, "2–9%", "fewer bottles of an item sold when its price rises 10%", C.accent2, 34);
  s.addText("Why the true number may be a bit larger", { x: x2, y: 3.4, w: cw, h: 0.4, fontSize: 14, bold: true, color: C.text2, margin: 0, isTextBox: true });
  bullets(s, ["Suppliers raise prices when demand is strong",
              "Stores stock up the month before an increase (+3%)",
              "Monthly data blur short reactions"], x2, 3.85, cw, 1.9, 13);
  caption(s, "The tariff estimate is imprecise: its 95% range reaches −2.6 (−3.2 in an unweighted single-malt version). The others are far from −3.", M, 1.5 + iw / (10 / 4.4), iw);
  s.addNotes(P("Sean Weller") + "Elasticity = % change in sales for a 1% price rise. Logit: item + month + spirit-type-by-calendar-month fixed effects, log price, SE clustered by item: " +
             "-0.63 (SE 0.05) (output/demand_first_pass.md). Price-change events: 2,116 increases of 2,811 events, each with up to 20 same-type controls: -0.2 to -0.4 " +
             "(output/price_change_events.md). Tariff as instrument (2SLS, item + month FE, pooled single malt + liqueurs, $-weighted): -0.83 (SE 0.91), cluster F 20.6; " +
             "single malt alone -0.56 (SE 1.05) (output/tariff2019_iv_robustness.md). Why not use the supplier's cost as the instrument, as proposed? Iowa's price is exactly " +
             "1.5 x cost, so that first stage is an identity: it just reproduces the uninstrumented answer. The tariff is the part of cost that moved for an outside reason.");
}
// 9. the markup arithmetic
{
  const s = content("At these reactions, 50% is far below the revenue maximum");
  src(s, "Inverse-elasticity (Lerner) rule; Seim & Waldfogel, American Economic Review 103(2), 2013; our simulation");
  const iw = 7.0;
  s.addImage({ path: FIG("fig_markup_arithmetic.png"), x: M, y: 1.4, w: iw, h: iw / 2, altText: "Revenue-maximizing markup against elasticity" });
  caption(s, "Textbook rule: markup that brings in the most revenue = 1 ÷ (reaction − 1)", M, 1.45 + iw / 2, iw);
  const x2 = M + iw + 0.35;
  s.addText("If Iowa changed its markup (central case)", { x: x2, y: 1.45, w: W - x2 - M, h: 0.4, fontSize: 15, bold: true, color: C.text2, margin: 0, isTextBox: true });
  const hdr = (t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 } } });
  // markup_policy.md (3), elasticity -0.63, sigma 0.5, M 2x
  s.addTable([[hdr("Markup"), hdr("State, $M/yr"), hdr("Alcohol"), hdr("Buyers, $M/yr")],
              ["40%", "−27", "+1.1%", "save 28"], ["50% (today)", "0", "0", "0"], ["60%", "+26", "−1.0%", "pay 28"], ["75%", "+64", "−2.5%", "pay 69"]],
             { x: x2, y: 1.95, w: W - x2 - M, colW: [1.45, 1.3, 1.05, 1.33], fontSize: 13, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent6 },
               fill: { color: HEX.lt1 }, valign: "middle", rowH: 0.42 });
  bullets(s, ["Raising the markup mostly moves money from buyers to the state; drinking barely falls",
              "So 50% is a choice to keep prices low. Pennsylvania's state stores behave the same way (Seim & Waldfogel)"],
          x2, 4.35, W - x2 - M, 1.5, 13);
  caption(s, "Big markups would also send more Iowans across the state line, which our model leaves out", x2, 5.85, W - x2 - M);
  s.addNotes(P("Sean Weller") + "Lerner / inverse-elasticity rule: (p - c)/p = 1/|e|. A 50% markup gives (p - c)/p = 1/3, so it maximizes revenue only if |e| = 3. " +
             "Revenue-maximizing markup = 1/(|e| - 1): 200% at -1.5, 500% at -1.2; with |e| < 1 a higher price always raises revenue. The elasticity that matters for a uniform " +
             "markup is for ALL spirits, which in our model is even smaller (-0.16 in the central case) because most switching is between bottles. " +
             "Table: 09-style simulation, elasticity -0.63, substitution within type 0.5, market size 2x; 60% gives +$21-27M across all assumptions. 75% is outside the price changes in our data. " +
             "Seim & Waldfogel (AER 2013) find Pennsylvania's choices match profit plus a weight on consumers. Raising the markup above 50% needs the legislature (123.24 says 'up to fifty percent'). " +
             "Source: output/markup_policy.md.");
}
// 10. what didn't work
{
  const s = content("What didn't work, and what we learned from it");
  src(s, "Our estimates, Iowa Liquor Sales; nested logit as in class 19 (MGT 634)");
  const cw = (W - 2 * M - 0.4) / 2;
  card(s, M, 1.5, cw, 2.0, "Which bottles substitute for which? (nested logit)",
       "We tried to measure whether a buyer who skips Smirnoff picks another vodka or a rum. The estimates came out impossible (a price increase that raises sales). " +
       "Our groups were suppliers, not brands, and rivals' products barely change month to month, so nothing separated price from substitution.", C.accent2);
  card(s, M + cw + 0.4, 1.5, cw, 2.0, "Different markups for each spirit type",
       "The textbook says to mark up most what buyers react to least. We estimated a reaction per spirit type. They are too similar (−0.5 to −1.0) for this to matter: " +
       "about $1M a year at most. Tequila even came out the wrong way: its prices rose during a tequila boom.", C.accent2);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 3.8, w: W - 2 * M, h: 1.2, rectRadius: 0.08, fill: { color: C.text2 }, line: { color: C.text2 }, objectName: "consequence" });
  s.addText([{ text: "Consequence  ", options: { bold: true, color: C.accent1 } },
             { text: "Every policy number from here on is a range over how much buyers switch between bottles and how many could stop buying, not a single point", options: { color: C.background1 } }],
            { x: M + 0.3, y: 3.85, w: W - 2 * M - 0.6, h: 1.1, fontSize: 16, valign: "middle", margin: 0, isTextBox: true });
  s.addText("Next time: group by brand, use rivals' tariff exposure as the outside shock, and use county-level markets", { x: M, y: 5.25, w: W - 2 * M, h: 0.5, fontSize: 14, italic: true, color: C.accent5, margin: 0, isTextBox: true });
  s.addNotes(P("Sean Weller") + "The brief asks us to show what did not work. Nested logit (08), class-20 specification: price coefficient +0.006 and nesting parameter sigma = 0.94 with " +
             "rival-vendor characteristic instruments; OLS gives sigma = 0.99 mechanically. The review traced the failure to our choices: vendor groups rather than brands, " +
             "price per liter in levels, no month effects, and instruments that barely move. We use sigma for the within-type correlation throughout (0 = no extra switching within type). " +
             "Spirit-type elasticities: output/markup_policy.md section 1 (brandy -1.1, whiskey -0.56, vodka -0.71, liqueurs -0.70; tequila +0.94, treated as average). " +
             "Ramsey markups by type, revenue-neutral: buyers' cost under $1.1M, alcohol +0.1% to +1.2%.");
}
// 11. HF 830 incidence
section("Policy");
{
  const s = content("A minimum price (bill HF 830) would hit cheap big bottles");
  src(s, "Iowa House File 830 (2025), bill text; Public Health Scotland, MUP final evaluation (2023); our simulation");
  // counterfactuals.md incidence table (elasticity -0.63, sigma 0.5, M 2x)
  s.addChart(pres.charts.BAR, [
      { name: "price change %", labels: ["Cheapest quarter", "2nd", "3rd", "Priciest quarter"], values: [64.4, 0, 0, 0] },
      { name: "liters change %", labels: ["Cheapest quarter", "2nd", "3rd", "Priciest quarter"], values: [-11.8, 11.1, 9.4, 8.7] }],
    Object.assign({ x: M, y: 1.5, w: 7.2, h: 4.9, barDir: "col", barGrouping: "clustered", showValue: true, dataLabelPosition: "outEnd",
      dataLabelFormatCode: "+0;-0;0", valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
      chartColors: [HEX.accent2, HEX.accent3], showLegend: true, legendPos: "t", legendFontSize: 12, barGapWidthPct: 60,
      showTitle: true, title: "Bottles grouped by price per liter, central case", titleFontSize: 13, titleColor: HEX.dk2 }, CHART_TXT));
  const x2 = M + 7.2 + 0.4;
  statCard(s, x2, 1.55, W - x2 - M, 1.45, "48% of liters", "fall below the floor (only 14% of products)", C.accent2, 28);
  s.addText("Examples, 1.75 L bottles (Iowa price)", { x: x2, y: 3.25, w: W - x2 - M, h: 0.4, fontSize: 15, bold: true, color: C.text2, margin: 0, isTextBox: true });
  bullets(s, ["Hawkeye Vodka: $11.24 → $29.17 (+160%)", "Black Velvet whisky: $17.24 → $29.17 (+69%)", "Tito's Vodka: $28.50 → $29.17 (+2%)"],
          x2, 3.7, W - x2 - M, 1.4, 14);
  caption(s, "Spirits bought in Iowa fall 2–11% in pure alcohol. Some drinkers would switch to beer or wine, or buy across the border, so total drinking falls by less", x2, 5.25, W - x2 - M);
  s.addNotes(P("Nick Giamalis") + "Floor: $0.50 per 18 ml of pure alcohol on the supplier price, so a 1.75 L 80-proof bottle has a floor supplier price of $19.44 and an Iowa price of $29.17. " +
             "Central case: elasticity -0.63, sigma 0.5, market size 2x liters. Pure alcohol -1.8% to -10.7% across assumptions. Pricier bottles gain sales in the model " +
             "because buyers switch within spirits; that is a property of the model, not something we observe. Price jumps of 60-160% are far outside our data. " +
             "Scotland's minimum price cut all alcohol sales about 3% (Public Health Scotland 2023): a retail floor on all alcohol, so only a rough comparison. Source: output/counterfactuals.md.");
}
// 12. who gets the money
{
  const s = content("HF 830's money goes to suppliers, unless the law stops them");
  src(s, "Iowa House File 830 (2025), bill text; our simulation; border losses assumed, not estimated");
  const iw = 8.0;
  s.addImage({ path: FIG("fig_hf830_who_gets_money.png"), x: M, y: 1.5, w: iw, h: iw / (9 / 5.2), altText: "State vs supplier gains under HF 830 and the alcohol markup" });
  const x2 = M + iw + 0.35;
  s.addText("Why suppliers win", { x: x2, y: 1.55, w: W - x2 - M, h: 0.4, fontSize: 17, bold: true, color: C.text2, margin: 0, isTextBox: true });
  bullets(s, ["The bill sets Iowa's price at 1.5 × the higher of the supplier's price and the floor",
              "So a supplier below the floor can raise its price up to the floor: the shelf price stays the same and the supplier keeps the difference",
              "Then the state gains $13–26M a year instead of $44–60M, and suppliers gain $27–53M"],
          x2, 2.05, W - x2 - M, 3.2, 14);
  caption(s, "Border shopping would cost the state another $3–15M a year (assumed, not estimated)", x2, 5.55, W - x2 - M);
  s.addNotes(P("Nick Giamalis") + "Ranges over sigma {0, .5, .8} and market size {1.5, 2, 3}x liters at elasticity -0.63; dot = central case. " +
             "Upper bounds with no change in quantities: state +$68M (suppliers keep prices) or +$23M (suppliers price up). Border leakage: if 10/25/50% of floor-bound volume in " +
             "border counties left the state. Sources: output/counterfactuals.md, code/10_slide_figures.py.");
}
// 13. alcohol markup
{
  const s = content("A cheaper fix: tilt the markup toward strong, cheap liquor");
  src(s, "Iowa Code §123.24(2)(b) (2026); our simulation from Iowa Liquor Sales");
  const iw = 7.0;
  s.addImage({ path: FIG("fig_who_pays_tiers.png"), x: M, y: 1.45, w: iw, h: iw / 2, altText: "Price change by price tier under HF 830 and an alcohol-content markup" });
  caption(s, "Central case. Alcohol-content markup = about $18 per liter of pure alcohol instead of 50%", M, 1.5 + iw / 2, iw);
  const x2 = M + iw + 0.35, cw = W - x2 - M;
  statCard(s, x2, 1.45, cw, 1.4, "−1% to −7%", "pure alcohol, with the state's revenue unchanged", C.accent3, 30);
  card(s, x2, 3.0, cw, 1.15, "Who pays", "buyers of the cheapest bottles pay about $36M a year more; buyers of pricier bottles save about $39M", C.accent2);
  card(s, x2, 4.3, cw, 1.15, "No supplier windfall", "no floor to price up to: a supplier's price still moves Iowa's price");
  card(s, x2, 5.6, cw, 1.15, "No new law needed", "the agency may raise markups on selected kinds if the average stays within 50% (here: 46–48%)");
  s.addNotes(P("Nick Giamalis") + "Policy B: state price = supplier price + t x liters of pure alcohol, t solved so the state's margin is unchanged ($18.13 in the central case). " +
             "Pure alcohol -1.2% to -6.9% at elasticity -0.63 (-0.8% to -11.1% across all elasticities). By tier (central case): cheapest quarter +36% price, buyers' cost +$36M/yr; " +
             "pricier quarters -5% to -26%, buyers save $39M/yr. Buyers' cost = rule-of-a-half loss at the state's price to stores. This is regressive: the cheapest bottles are bought " +
             "disproportionately by lower-income and heavier drinkers. Legal: Iowa Code 123.24(2)(b); the average return on supplier cost falls to 46-48% because buyers trade up. " +
             "Whether a per-liter formula counts as 'selected kinds' needs a legal check; markups set by spirit type and size clearly do. Source: output/markup_policy.md, output/counterfactuals.md.");
}
// 14. recommendations + limits (dark)
section("Conclusion");
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: sectionNow });
  src(s, "Iowa Code §123.24(2) (2026); HF 830 (2025); our estimates (slides 6–13)", true);
  s.addText("What Iowa should do, and what it costs", { x: M, y: 0.45, w: 12, h: 0.9, fontFace: THEME.headFontFace, fontSize: 34, bold: true, color: C.background1, margin: 0, isTextBox: true });
  const recs = [["State agency (ABD): keep the 50% average", "If the goal is less drinking, tilt markups toward strong, cheap liquor. Cost: about $36M a year from buyers of the cheapest bottles"],
                ["Legislature: if it wants revenue, raise the cap", "Each 10 points of markup adds about $26M a year, paid almost entirely by buyers; drinking falls only about 1%"],
                ["Legislature: if HF 830 moves, close the gap", "Collect the difference between the floor and the supplier's price as a state fee, or suppliers keep $27–53M a year"],
                ["Budget office: don't count on tariffs", "About half reached Iowa in 2019 and none in 2025: suppliers decide, not Iowa's formula"]];
  recs.forEach(([h1, b1], i) => {
    const y = 1.5 + i * 1.3;
    badge(s, M, y + 0.05, String(i + 1));
    s.addText([{ text: h1, options: { bold: true, color: C.accent1, fontSize: 17, breakLine: true } }, { text: b1, options: { color: C.background1, fontSize: 14 } }],
              { x: M + 0.7, y, w: 7.4, h: 1.15, valign: "top", margin: 0, isTextBox: true });
  });
  const x2 = 8.95;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x2, y: 1.5, w: W - x2 - M, h: 4.95, rectRadius: 0.08, fill: { color: C.background1 }, line: { color: C.background1 }, objectName: "limits" });
  s.addText("Limits", { x: x2 + 0.25, y: 1.65, w: W - x2 - M - 0.5, h: 0.4, fontSize: 17, bold: true, color: C.text2, margin: 0, isTextBox: true });
  bullets(s, ["Store orders, not what people drink; stores' own markups held fixed",
              "Spirits only: beer, wine and border shopping are outside the model",
              "Reactions come from small price changes, stretched to big ones, so we show ranges",
              "Substitution between bottles is assumed, not estimated",
              "Import values are US-wide averages"],
          x2 + 0.25, 2.15, W - x2 - M - 0.5, 4.2, 13);
  s.addNotes(P("Nick Giamalis") + "Close, about 1 minute. Each recommendation names who decides and what it costs. 1: Iowa Code 123.24(2)(b), output/markup_policy.md. " +
             "2: needs a change to 123.24's 'up to fifty percent'; +$21-27M per 10 points across assumptions. 3: output/counterfactuals.md (A2). 4: output/customs_passthrough.md, tariff2025_results.md. " +
             "Then questions. Backup slides follow.");
}
// ---------- appendix ----------
section("Appendix");
{
  const s = content("Appendix: likely questions");
  src(s, "Our estimates; Iowa Liquor Sales; HF 830 (2025)");
  const qa = [["Isn't your elasticity biased toward zero?", "Probably somewhat (suppliers time increases, stores stock up). The tariff-based estimate is −0.83 but wide (−2.6 to +1.0; one unweighted version reaches −3.2). Only the far edge of the noisiest estimate gets to −3"],
              ["Why not use supplier cost as the instrument?", "Iowa's price is exactly 1.5 × cost, so that 'first stage' is an identity and just repeats the plain regression. The tariff is the part of cost that moved for an outside reason"],
              ["The single-malt step comes in Feb 2020: COVID?", "No: Iowa's first case was Mar 8 2020, and the gap is already +4.7% in Feb. It lags the tariff because stores sold old stock first"],
              ["Bourbon faced EU tariffs from 2018: bad controls?", "Dropping bourbon, Tennessee and rye leaves the effect at +5.5% (vs +5.4%)"],
              ["Would people just drink beer or drive to Missouri?", "Some would; our model covers spirits only. The border cost is shown as an assumption ($3–15M)"],
              ["Does 'pure alcohol' mean ethanol?", "Yes: liters × proof ÷ 200, the same base HF 830 uses (per 18 ml of alcohol)"]];
  const cw = (W - 2 * M - 0.3) / 2, ch = 1.6;
  qa.forEach(([q, a], i) => card(s, M + (i % 2) * (cw + 0.3), 1.4 + Math.floor(i / 2) * (ch + 0.15), cw, ch, q, a));
  s.addNotes("Q&A backup (anyone). Sources: output/tariff2019_iv_robustness.md, output/markup_policy.md, output/counterfactuals.md.");
}
{
  const s = content("Appendix: assumptions behind the simulations");
  src(s, "Our simulation; HF 830 (2025) bill text");
  const hdr = (t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 } } });
  const rows = [[hdr("Choice"), hdr("Value"), hdr("Why / robustness")],
    ["Demand", "Logit with spirit-type groups, log price, calibrated to the data", "Item elasticity −0.63 (05); fans at −0.4 and −0.93/−1.0"],
    ["Switching within spirit type (σ)", "0, 0.5, 0.8", "Not identified (08), so we report the range"],
    ["Market size", "1.5×, 2×, 3× observed liters", "Outside option = not buying spirits in Iowa"],
    ["Baseline", "Nov 2025 – Oct 2026: 4,988 items, 21.6M liters, $139M margin", "Latest 12 months"],
    ["HF 830 floor", "$0.50 per 18 ml of pure alcohol on the supplier price", "Bill text; A1 = suppliers keep prices, A2 = suppliers price up to the floor"],
    ["Alcohol markup", "supplier price + t × liters of alcohol; same state margin", "t ≈ $18 per liter of pure alcohol"],
    ["Buyers' cost", "Rule-of-a-half loss at the state's price to stores", "Before store markups"],
    ["Border leakage", "10 / 25 / 50% of floor-bound volume in border counties", "$30M of post-floor margin at stake"]];
  s.addTable(rows, { x: M, y: 1.45, w: W - 2 * M, colW: [2.9, 4.5, 4.73], fontSize: 13, color: HEX.dk1, border: { type: "solid", pt: 0.5, color: HEX.accent6 },
                     fill: { color: HEX.lt1 }, valign: "middle" });
  s.addNotes("Q&A backup (anyone). Source: code/09_counterfactuals.py, code/13_markup_policy.py.");
}
{
  const s = content("Appendix: sources");
  const refs = [
    ["Data", "Iowa Department of Revenue, Iowa Liquor Sales, 2018–2026 (open data, CC BY 4.0; catalog.data.gov, \"Iowa Liquor Sales\")"],
    ["Data", "U.S. Census Bureau, International Trade API, imports by HS code 2208.30.30 and 2208.70.00 (api.census.gov)"],
    ["Law", "Iowa Code §123.24(2), 2026 Code (legis.iowa.gov/docs/code/123.24.pdf)"],
    ["Law", "Iowa House File 830 (91st General Assembly, 2025), minimum unit price (legis.iowa.gov/docs/publications/LGI/91/HF830.pdf)"],
    ["Tariffs", "USTR, Section 301 action in the large civil aircraft (Airbus) dispute, effective Oct 18 2019; suspended Mar 2021"],
    ["Tariffs", "Executive Orders 14257 (Apr 2 2025) and 14326 (Jul 31 2025); Section 122 (Feb 2026) and Section 301 (Jul 2026) actions"],
    ["Research", "Seim, K. & Waldfogel, J. (2013). Public monopoly and economic efficiency: evidence from the Pennsylvania Liquor Control Board's entry decisions. American Economic Review 103(2): 831–862"],
    ["Research", "Public Health Scotland (2023). Evaluating the impact of minimum unit pricing for alcohol in Scotland: a synthesis of the evidence"],
    ["Methods", "MGT 634 class notes: event studies (class 14), instrumental variables (class 15), logit and nested logit demand (classes 18–20)"]];
  const hdr = (t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 } } });
  s.addTable([[hdr("Type"), hdr("Source")]].concat(refs), { x: M, y: 1.4, w: W - 2 * M, colW: [1.4, W - 2 * M - 1.4], fontSize: 12, color: HEX.dk1,
               border: { type: "solid", pt: 0.5, color: HEX.accent6 }, fill: { color: HEX.lt1 }, valign: "middle", rowH: 0.5 });
  s.addNotes("Q&A backup (anyone). Full source list. Code, outputs and every number's origin are in the project folder (README.md, output/*.md).");
}
{
  const s = content("Appendix: how we used AI, and how we checked it");
  card(s, M, 1.5, 5.9, 1.45, "AI did the heavy lifting",
       "Downloading 9 years of data, the DuckDB pipeline, fast fixed-effects regressions in numpy, checking tariff dates, the bill and the Iowa Code against primary sources");
  card(s, M, 3.15, 5.9, 1.45, "Independent reviewers, three rounds",
       "Separate \"skeptical economist\" reviews critiqued code and results; every point and our response is in docs/review_log.md");
  card(s, M, 4.8, 5.9, 1.45, "What the reviews caught",
       "A nested logit that looked fine but was mechanical; a question that had drifted from the one we proposed; whether the 2019 jump was really COVID", C.accent2);
  const x2 = M + 5.9 + 0.4;
  s.addText("What the reviews changed", { x: x2, y: 1.5, w: W - x2 - M, h: 0.4, fontSize: 17, bold: true, color: C.text2, margin: 0, isTextBox: true });
  bullets(s, ["Back to the approved question, answered with the markup rule rather than an unidentified model",
              "The tariff used as a price instrument, plus pre-COVID and no-bourbon checks",
              "Pass-through measured against the import value, the tariff's actual base",
              "HF 830: the case where suppliers price up to the floor",
              "Every recommendation names who decides and who pays"],
          x2, 2.0, W - x2 - M, 4.3, 14);
  s.addNotes("Q&A backup (anyone). The course is Empirical Strategy with AI: this slide shows the workflow. Full log in docs/review_log.md.");
}

(async () => {
  await pres.writeFile({ fileName: DECK });
  const { applyTheme } = require(process.env.PPTX_SKILL_SCRIPTS ? path.join(process.env.PPTX_SKILL_SCRIPTS, "apply_theme.js") : "./apply_theme.js");
  await applyTheme(DECK, THEME);
  // Speaker notes: pptxgenjs puts the whole note in one paragraph, so a blank line ("\n\n") would not show
  // as a paragraph break in PowerPoint. Split each note into real paragraphs.
  const JSZip = require("jszip"), fs = require("fs");
  const zip = await JSZip.loadAsync(fs.readFileSync(DECK));
  for (const name of Object.keys(zip.files).filter((n) => /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(n))) {
    const xml = await zip.file(name).async("string");
    const fixed = xml.replace(/<a:p><a:r>(<a:rPr[^>]*\/>)<a:t>([^<]*)<\/a:t><\/a:r>/g, (m, rpr, txt) =>
      /\r?\n\r?\n/.test(txt) ? txt.split(/\r?\n\r?\n/).map((t) => `<a:p><a:r>${rpr}<a:t>${t}</a:t></a:r></a:p>`).join("").replace(/<\/a:p>$/, "") : m);
    zip.file(name, fixed);
  }
  // Copy files only (no folder entries, which can break opening through OneDrive), [Content_Types].xml first
  const out = new JSZip(), names = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
  names.sort((a, b) => (b === "[Content_Types].xml") - (a === "[Content_Types].xml"));
  for (const n of names) out.file(n, await zip.file(n).async("uint8array"), { createFolders: false });
  fs.writeFileSync(DECK, await out.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log("Saved " + DECK);
})();
