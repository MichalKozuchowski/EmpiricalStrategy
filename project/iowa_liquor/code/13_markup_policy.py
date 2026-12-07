"""
13_markup_policy.py: is Iowa's 50% markup the right price? (the approved project question; review 3, docs/review_log.md)

  (1) Elasticity BY SPIRIT TYPE: the 05 logit (item + month + nest x calendar-month FE) with log price interacted with
      the spirit-type nest. Same caveat as 05: price changes are treated as exogenous (12 has the tariff-IV check).
  (2) The markup arithmetic (Lerner / inverse-elasticity rule): a seller that maximizes revenue over cost sets
      (p - c)/p = 1/|e|. Iowa's 50% markup gives (p - c)/p = 1/3, which is revenue-maximizing only if |e| = 3.
      Revenue-maximizing markup = 1/(|e| - 1) when |e| > 1; when |e| <= 1 raising the price always raises revenue.
  (3) What if the uniform markup were 40/50/60/75%? Simulated with the 09 demand model (a fan over the elasticity,
      sigma and market size, since those are not pinned down).
  (4) Category markups the ABD can set TODAY: Iowa Code 123.24(2)(b) lets the ABD "increase the markup on selected kinds
      of alcoholic liquor" if the average return stays within 50%. Two versions, both holding the average return on
      supplier cost at exactly 50% after buyers respond:
        R  Ramsey / inverse-elasticity: (p - c)/p proportional to 1/|e| of the spirit type (least-distorting way to
           raise a given revenue)
        B  alcohol-content markup: price = cost + $t per liter of pure alcohol (the public-health version of 09's B)
  (5) Who pays: price change, buyers' cost and liters by price-per-liter tier, for HF 830 (A1) and B.
      Buyers' cost = rule-of-a-half loss at state prices, -sum (q0 + q1)/2 x (p1 - p0): a money measure of what
      stores (and through them drinkers) lose. It is computed at the state's price to stores, before retail markups.

Run:  uv run --with duckdb --with pandas --with numpy --with scipy --with matplotlib --with tabulate python code/13_markup_policy.py
"""
import os
import sys
import json
import duckdb
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from scipy.optimize import brentq

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from econ import absorb, tsls
from nests import nest_of

DATA_DIR = os.environ.get("IOWA_DATA_DIR", os.path.expanduser("~/mgt634_data/iowa_liquor"))
B = os.path.join(DATA_DIR, "build").replace("\\", "/")
RAW = os.path.join(DATA_DIR, "raw").replace("\\", "/")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "output")
try:
    sys.path.insert(0, os.path.abspath(os.path.join(OUT, "..", "..", "..", "..")))
    import upshot_style as us
    us.use_style()
except Exception:
    pass
MUP_PER_18ML = 0.50
ELASTICITIES = [-0.4, -0.63, -0.93]          # 07 price increases / 05 logit / 12 tariff IV (liqueurs; pooled -0.83)
SIGMAS, MMULTS = [0.0, 0.5, 0.8], [1.5, 2.0, 3.0]
MID = dict(sigma=0.5, Mmult=2.0, own_elast=-0.63)
md = []

# ======================= (1) elasticity by spirit type =======================
d = duckdb.sql(f"""SELECT m.item_no, m.month, m.bottles, m.price_posted AS price, i.category_name
                   FROM '{B}/item_month.parquet' m JOIN '{B}/items.parquet' i USING (item_no)
                   WHERE m.month BETWEEN '2018-01-01' AND '2025-10-01' AND m.price_posted BETWEEN 1 AND 150""").df()
d["nest"] = d.category_name.fillna("UNKNOWN").map(nest_of)
d["log_price"] = np.log(d.price)
M = 2 * d.groupby("month").bottles.sum().mean()
d["y"] = np.log(d.bottles / M) - np.log(1 - d.groupby("month").bottles.transform("sum") / M)
d["nest_cal"] = d.nest + "_" + d.month.dt.month.astype(str)
NESTS = sorted(d.nest.unique())
lp = [f"lp_{n}" for n in NESTS]
for n, c in zip(NESTS, lp):
    d[c] = d.log_price * (d.nest == n)
dm, keep, dums = absorb(d, ["item_no", "month"], ["y"] + lp, dummy_cols=["nest_cal"])
t = tsls(dm, "y", exog=lp, clusters=d.item_no.to_numpy()[keep], controls=dums)["table"]
liters_by_nest = d.groupby("nest").bottles.sum()
el = pd.DataFrame({"spirit type": NESTS, "elasticity": t.coef.to_numpy(), "SE": t.se.to_numpy(),
                   "price changes (item-months with a change)": [int(((d.nest == n) & (d.groupby("item_no").price.diff().fillna(0) != 0)).sum()) for n in NESTS],
                   "share of bottles": (liters_by_nest / liters_by_nest.sum()).reindex(NESTS).to_numpy()})
print("(1) Elasticity by spirit type (logit, log price x nest):\n", el.round(3).to_string(index=False), flush=True)
md += ["## (1) Price elasticity by spirit type\n",
       "Logit as in 05 (item + month + spirit-type x calendar-month FE, SE clustered by item, Jan 2018 - Oct 2025), "
       "log price interacted with spirit type. These are item-level elasticities: how much an item loses when its own "
       "price rises, mostly to other items.\n", el.round(3).to_markdown(index=False), ""]

# ======================= baseline for simulations (same as 09) =======================
BORDER = None
b = duckdb.sql(f"""SELECT m.item_no, SUM(m.bottles)/12 AS bottles, SUM(m.dollars)/SUM(m.bottles) AS price,
                          ANY_VALUE(i.category_name) AS category_name, ANY_VALUE(i.ml) AS ml
                   FROM '{B}/item_month.parquet' m JOIN '{B}/items.parquet' i USING (item_no)
                   WHERE m.month BETWEEN '2025-11-01' AND '2026-10-01' AND i.ml > 0 GROUP BY 1""").df()
b["item_no"] = b.item_no.astype(str)
prod = pd.read_csv(f"{RAW}/products/iowa_liquor_products_1029_rows.csv", dtype={"item_no": str},
                   usecols=["item_no", "proof"]).drop_duplicates("item_no")
n0 = len(b)
b = b.merge(prod, on="item_no", how="left", validate="one_to_one")
print(f"merge baseline x product list: {n0:,} -> {len(b):,} rows", flush=True)
b["category_name"] = b.category_name.fillna("UNKNOWN")
b["proof"] = b.proof.where(b.proof > 0).fillna(b.groupby("category_name").proof.transform("median")).fillna(80)
b = b[(b.price > 0.5) & (b.bottles > 0)].copy()
b["nest"] = b.category_name.map(nest_of)
b["liters"] = b.bottles * b.ml / 1000
b["cost"] = b.price / 1.5
b["alc"] = b.ml / 1000 * b.proof / 200
b["mup"] = MUP_PER_18ML * b.alc * 1000 / 18
b["price_per_l"] = b.price / (b.ml / 1000)
b["tier"] = pd.qcut(b.price_per_l, 4, labels=["Q1 cheapest/L", "Q2", "Q3", "Q4 priciest/L"])
cost, alc, mup, p0, q0 = (b[c].to_numpy() for c in ["cost", "alc", "mup", "price", "bottles"])
margin0 = (p0 - cost) @ q0
nc, nn = pd.factorize(b.nest)[0], b.nest.nunique()
print(f"Baseline: {len(b):,} items, state margin ${margin0*12/1e6:.1f}M/yr, store spending ${p0 @ q0 * 12/1e6:.0f}M/yr", flush=True)


def simulate(newprice, sigma, Mmult, own_elast, rel=None):
    """Bottles at newprice: 09's calibrated nested logit. rel = item-level multipliers on alpha (spirit-type elasticities)."""
    lam = 1 - sigma
    Mk = Mmult * b.liters.sum()
    s = b.liters.to_numpy() / Mk
    s0 = 1 - s.sum()
    s_g = np.bincount(nc, weights=s, minlength=nn)[nc]
    delta = np.log(s / s0) - sigma * np.log(s / s_g)
    own = 1 / lam - sigma / lam * s / s_g - s
    alpha = -own_elast / np.average(own, weights=b.liters)
    if rel is not None:
        alpha = alpha * rel
    u = delta + alpha * np.log(p0) - alpha * np.log(newprice)
    e = np.exp(u / lam)
    D = np.bincount(nc, weights=e, minlength=nn)
    s1 = e / D[nc] * D[nc] ** lam / (1 + (D ** lam).sum())
    return s1 * Mk / (b.ml.to_numpy() / 1000)


def outcome(p1, q1):
    return {"state margin $M/yr": ((p1 - cost) @ q1 - margin0) * 12 / 1e6,
            "pure alcohol %": ((q1 @ alc) / (q0 @ alc) - 1) * 100,
            "store spending $M/yr": (p1 @ q1 - p0 @ q0) * 12 / 1e6,
            "buyers' cost $M/yr": ((q0 + q1) / 2 @ (p1 - p0)) * 12 / 1e6,
            "avg return on cost %": ((p1 - cost) @ q1) / (cost @ q1) * 100}


# ======================= (2) the markup arithmetic =======================
def agg_elast(sigma, Mmult, own_elast, rel=None):
    q1 = simulate(p0 * 1.01, sigma, Mmult, own_elast, rel)
    return float(np.log((q1 @ (b.ml.to_numpy() / 1000)) / b.liters.sum()) / np.log(1.01))


lr = []
for e in ELASTICITIES:
    ag = [agg_elast(s, m, e) for s in SIGMAS for m in MMULTS]
    lr.append({"item elasticity (our estimates)": e, "elasticity of ALL spirits, model range": f"{min(ag):.2f} to {max(ag):.2f}",
               "revenue-maximizing markup": "no finite maximum (|e| < 1: higher price, more revenue)"})
for e, src in [(-1.2, "Seim & Waldfogel low"), (-1.5, "Seim & Waldfogel high"), (-3.0, "what 50% would require")]:
    lr.append({"item elasticity (our estimates)": f"{e} ({src})", "elasticity of ALL spirits, model range": "",
               "revenue-maximizing markup": f"{1 / (abs(e) - 1):.0%}"})
lerner = pd.DataFrame(lr)
print("\n(2) Markup arithmetic:\n", lerner.to_string(index=False), flush=True)
md += ["## (2) The markup arithmetic\n",
       "A seller maximizing revenue over cost sets (p - c)/p = 1/|e|. Iowa's 50% markup gives (p - c)/p = 1/3, which "
       "would be the revenue-maximizing markup only if a 1% price rise cut sales by 3%. Revenue-maximizing markup = "
       "1/(|e| - 1). The elasticity that matters is for ALL spirits (buyers can switch item but not escape a uniform "
       "markup), which in our model is smaller than the item elasticity because most switching is between items.\n",
       lerner.to_markdown(index=False), ""]

# ======================= (3) uniform markup 40/50/60/75% =======================
rows = []
for mk in [0.40, 0.60, 0.75]:
    p1 = cost * (1 + mk)
    for e in ELASTICITIES:
        for s in SIGMAS:
            for m in MMULTS:
                rows.append({"markup": f"{mk:.0%}", "elasticity": e, **outcome(p1, simulate(p1, s, m, e))})
uni = pd.DataFrame(rows)
cols = ["state margin $M/yr", "pure alcohol %", "buyers' cost $M/yr"]
uni_fan = uni.groupby(["markup", "elasticity"])[cols].agg(["min", "max"]).round(1)
uni_fan.columns = [f"{a} [{m}]" for a, m in uni_fan.columns]
uni_mid = pd.DataFrame([{"markup": f"{mk:.0%}", **outcome(cost * (1 + mk), simulate(cost * (1 + mk), **MID))}
                        for mk in [0.40, 0.50, 0.60, 0.75, 1.00]]).round(1)
print("\n(3) Uniform markup, middle case:\n", uni_mid.to_string(index=False), "\nfan:\n", uni_fan.to_string(), flush=True)
md += ["## (3) What if the uniform markup changed?\n",
       f"Change vs today's 50% (state margin today ${margin0*12/1e6:.0f}M/yr). Middle case: elasticity -0.63, sigma 0.5, "
       "market size 2x. 75% and 100% are well outside the price changes in our data (extrapolation).\n",
       uni_mid.to_markdown(index=False), "\nRange over sigma {0, .5, .8} x market size {1.5, 2, 3}:\n",
       uni_fan.to_markdown(), ""]

# ======================= (4) category markups with a 50% average return =======================
# relative alpha by spirit type: estimated elasticities. A WRONG-SIGNED estimate (tequila: its price rises coincided with
# the tequila boom, so demand growth is confounded with price) says nothing about price sensitivity, so that spirit type
# gets the average elasticity. Normalised to a liter-weighted mean of 1 so the overall elasticity stays e.
e_n = -el.set_index("spirit type").elasticity          # magnitude (positive = the expected sign)
w_n = b.groupby("nest").liters.sum().reindex(e_n.index).fillna(0)
ok = e_n > 0
wrong_sign = list(e_n[~ok].index)
mean_n = np.average(e_n[ok], weights=w_n[ok])
rel_n = e_n.where(ok, mean_n) / mean_n
rel_n = rel_n / np.average(rel_n.reindex(w_n.index), weights=w_n)
rel = b.nest.map(rel_n).to_numpy()


def ramsey_price(k, own_elast):
    L = np.minimum(k / (abs(own_elast) * rel), 0.8)        # (p - c)/p by spirit type, capped at 80%
    return cost / (1 - L)


def solve_neutral(price_fn, lo, hi, rel=None, **kw):
    """Parameter that keeps the state margin at today's level after buyers respond (revenue-neutral)."""
    f = lambda x: (lambda p1: (p1 - cost) @ simulate(p1, rel=rel, **kw) - margin0)(price_fn(x))
    return brentq(f, lo, hi)


cat_rows, cat_store = [], {}
for e in ELASTICITIES:
    for s in SIGMAS:
        for m in MMULTS:
            kw = dict(sigma=s, Mmult=m, own_elast=e)
            k = solve_neutral(lambda k: ramsey_price(k, e), 0.01, 3.0, rel=rel, **kw)
            pR = ramsey_price(k, e)
            tB = solve_neutral(lambda t: cost + t * alc, 1, 500, **kw)
            pB = cost + tB * alc
            cat_rows.append({"policy": "R Ramsey by spirit type", "elasticity": e, "sigma": s, "M": m, **outcome(pR, simulate(pR, rel=rel, **kw))})
            cat_rows.append({"policy": "B by alcohol content", "elasticity": e, "sigma": s, "M": m, "t $/L alcohol": tB,
                             **outcome(pB, simulate(pB, **kw))})      # same model as 09 (one elasticity)
            if (s, m, e) == (0.5, 2.0, -0.63):
                cat_store = {"R": pR, "B": pB, "tB": tB, "k": k}
cat = pd.DataFrame(cat_rows)
cat.round(2).to_csv(os.path.join(OUT, "markup_policy_full.csv"), index=False)
cat_fan = cat.groupby(["policy", "elasticity"])[["pure alcohol %", "buyers' cost $M/yr", "store spending $M/yr", "avg return on cost %"]].agg(["min", "max"]).round(1)
cat_fan.columns = [f"{a} [{m}]" for a, m in cat_fan.columns]
pR, pB = cat_store["R"], cat_store["B"]
markups = (b.assign(R=pR / cost - 1, B=pB / cost - 1).groupby("nest")
           .apply(lambda g: pd.Series({"share of liters": g.liters.sum() / b.liters.sum(),
                                       "elasticity used": -0.63 * rel_n[g.name],
                                       "Ramsey markup": np.average(g.R, weights=g.liters),
                                       "alcohol-content markup (avg)": np.average(g.B, weights=g.liters)}), include_groups=False)
           .sort_values("share of liters", ascending=False))
print("\n(4) Category markups (middle case):\n", markups.round(2).to_string(), "\nfan:\n", cat_fan.to_string(), flush=True)
md += ["## (4) Category markups the ABD can set today (revenue-neutral)\n",
       "Iowa Code 123.24(2)(b): \"The department may increase the markup on selected kinds of alcoholic liquor sold by the "
       "department if the average return to the department on all sales of alcoholic liquor does not exceed the wholesale "
       "price paid by the department and the fifty percent markup.\" Both versions below keep the state's margin at today's level after buyers "
       "respond; the last columns check that the average return on supplier cost stays at or below 50% (it falls, because "
       "buyers trade up to pricier bottles, which raises the supplier-cost base). Spirit-type elasticities from (1), rescaled so the "
       "overall elasticity is unchanged; wrong-signed estimates (" + ", ".join(wrong_sign) + ") get the average; "
       "Ramsey (p - c)/p capped at 80%.\n",
       f"Middle case (elasticity -0.63, sigma 0.5, M 2x). Alcohol-content markup t = ${cat_store['tB']:.2f} per liter of pure alcohol.\n",
       markups.round(2).to_markdown(), "\nRange over elasticity x sigma x market size:\n", cat_fan.to_markdown(), ""]

# ======================= (5) who pays, by price tier =======================
p_mup = 1.5 * np.maximum(cost, mup)
qA = simulate(p_mup, **MID)
qB = simulate(pB, **MID)
tiers = []
for name, p1, q1 in [("A1 HF 830 floor", p_mup, qA), ("B alcohol-content markup", pB, qB), ("R Ramsey by spirit type", pR, simulate(pR, rel=rel, **MID))]:
    g = b.assign(p1=p1, q1=q1, dp=p1 - p0)
    for tier, x in g.groupby("tier", observed=True):
        tiers.append({"policy": name, "price tier (per liter)": tier,
                      "avg price change %": np.average(x.p1 / x.price - 1, weights=x.liters) * 100,
                      "liters change %": (x.q1 @ (x.ml / 1000) / x.liters.sum() - 1) * 100,
                      "buyers' cost $M/yr": ((x.bottles + x.q1) / 2 @ x.dp) * 12 / 1e6,
                      "price today $/L": np.average(x.price_per_l, weights=x.liters)})
tiers = pd.DataFrame(tiers).round(1)
print("\n(5) Who pays (middle case):\n", tiers.to_string(index=False), flush=True)
md += ["## (5) Who pays, by price per liter\n",
       "Middle case. Buyers' cost = rule-of-a-half loss at the state's price to stores (before retail markups); "
       "negative = buyers gain (prices fall on pricier bottles under B and R).\n", tiers.to_markdown(index=False), ""]

# figure: buyers' cost by tier, A1 vs B
fig, ax = plt.subplots(figsize=(8, 4))
tt = tiers[tiers.policy != "R Ramsey by spirit type"]
labels = list(tt["price tier (per liter)"].unique())
x = np.arange(len(labels))
for i, (pol, col) in enumerate([("A1 HF 830 floor", "#993f2a"), ("B alcohol-content markup", "#5b7f95")]):
    v = tt[tt.policy == pol].set_index("price tier (per liter)").reindex(labels)["avg price change %"]
    lab = {"A1 HF 830 floor": "HF 830 price floor", "B alcohol-content markup": "Markup by alcohol content"}[pol]
    ax.bar(x + (i - 0.5) * 0.38, v, width=0.36, color=col, label=lab)
ax.axhline(0, color="#999999", lw=1)
nice = {"Q1 cheapest/L": "Cheapest quarter\n(about $11/L)", "Q2": "Second\n($25/L)", "Q3": "Third\n($41/L)",
        "Q4 priciest/L": "Priciest quarter\n($150/L)"}
ax.set_xticks(x, [nice.get(l, l) for l in labels])
ax.set_xlabel("Bottles grouped by price per liter")
ax.set_ylabel("Average price change (%)")
ax.set_title("Both alcohol-based policies raise prices most on the cheapest liquor", loc="left")
ax.legend(frameon=False)
ax.tick_params(labelbottom=True, labelleft=True)
fig.tight_layout(); fig.savefig(os.path.join(OUT, "fig_who_pays_tiers.png"), dpi=150)

# figure: the markup arithmetic (revenue-maximizing markup vs elasticity)
fig, ax = plt.subplots(figsize=(8, 4))
ee = np.linspace(1.15, 4, 200)
ax.plot(ee, 100 / (ee - 1), color="#333333", lw=1.8)
ax.axhline(50, color="#993f2a", lw=1, ls="--")
ax.annotate("Iowa today: 50%\n(right only if |elasticity| = 3)", (3, 50), xytext=(3.05, 120), fontsize=9, color="#993f2a",
            arrowprops=dict(arrowstyle="-", color="#993f2a", lw=0.8))
ax.axvspan(1.2, 1.5, color="#dddddd", alpha=0.6)
ax.text(1.22, 520, "Pennsylvania\nestimates", fontsize=9, color="#555555")
ax.set_ylim(0, 600); ax.set_xlim(1, 4)
ax.set_xlabel("How much sales fall when price rises 1% (|elasticity|)")
ax.set_ylabel("Revenue-maximizing markup (%)")
ax.set_title("The less buyers react to price, the higher the revenue-maximizing markup", loc="left")
ax.text(2.2, 330, "Our Iowa estimates (0.2 to 0.9) are off the\nchart to the left: below 1, a higher price\nalways brings in more revenue", fontsize=9, color="#555555")
ax.tick_params(labelbottom=True, labelleft=True)
fig.tight_layout(); fig.savefig(os.path.join(OUT, "fig_markup_arithmetic.png"), dpi=150)

with open(os.path.join(OUT, "markup_policy.md"), "w", encoding="utf-8") as f:
    f.write("# Is Iowa's 50% markup the right price? (auto-generated by code/13_markup_policy.py)\n\n"
            f"Baseline = average month Nov 2025 - Oct 2026; state margin ${margin0*12/1e6:.1f}M/yr.\n\n" + "\n".join(md))
json.dump({"elasticity_by_nest": el.set_index("spirit type").elasticity.round(3).to_dict(),
           "uniform_mid": uni_mid.to_dict("records"), "category_markups_mid": markups.round(3).to_dict("index"),
           "tB_mid": cat_store["tB"], "tiers_mid": tiers.to_dict("records"),
           "agg_elasticity_mid": agg_elast(**MID)}, open(os.path.join(OUT, "markup_policy.json"), "w"), indent=1, default=str)
print("Saved output/markup_policy.md, markup_policy.json, markup_policy_full.csv, fig_who_pays_tiers.png, fig_markup_arithmetic.png")
