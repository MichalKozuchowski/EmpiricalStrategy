"""
12_tariff2019_iv_robustness.py: the 2019 tariff as a PRICE INSTRUMENT (class 15), plus the robustness checks from
review 3 (docs/review_log.md).

Why an instrument: the headline logit (05) treats each item's own list-price changes as exogenous. Suppliers may raise
prices when demand is strong, which biases the elasticity toward zero. The 2019 tariff is a cost shock that moved
the price of covered products for a reason unrelated to Iowa demand, so it can instrument price.
Why NOT the supplier's cost (the instrument in our Nov 17 proposal): Iowa's price is exactly 1.5 x the supplier's cost,
so a "first stage" of price on cost is an identity and 2SLS just returns OLS. The tariff is the part of cost that
moved for an outside reason.

  (1) 2SLS:  log bottles = beta x log price + item FE + month FE,  log price instrumented by (treated x tariff in force).
      Sample = the 04 design (same items, controls, $-weights), Jul 2018 - Feb 2021 (before the suspension).
      With one instrument this equals the Wald ratio: (effect on log bottles) / (effect on log price).
  (2) Robustness of the price step (04's 'on' estimate):
        a. pre-COVID window: Jul 2018 - Feb 2020 (the step must already be there before COVID)
        b. controls WITHOUT bourbon / Tennessee / rye (they faced EU/UK retaliatory tariffs from 2018): blended Scotch,
           Canadian and blended whiskies only
  (3) Monthly event study for single malt (price), to show when the step lands.

Run:  uv run --with duckdb --with pandas --with numpy --with matplotlib --with tabulate python code/12_tariff2019_iv_robustness.py
"""
import os
import sys
import json
import duckdb
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from econ import absorb, tsls, cluster_F
from nests import COVERED_LIQUEUR_BRANDS

DATA_DIR = os.environ.get("IOWA_DATA_DIR", os.path.expanduser("~/mgt634_data/iowa_liquor"))
B = os.path.join(DATA_DIR, "build").replace("\\", "/")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "output")
try:
    sys.path.insert(0, os.path.abspath(os.path.join(OUT, "..", "..", "..", "..")))
    import upshot_style as us
    us.use_style()
except Exception:
    pass

# ---------- the same sample as 04 ----------
START, END = "2018-07-01", "2023-12-01"
ON, OFF = pd.Timestamp("2019-11-01"), pd.Timestamp("2021-03-01")
BASE0 = pd.Timestamp("2018-10-01")
SCOTCH_CTRL = ["SCOTCH WHISKIES", "STRAIGHT BOURBON WHISKIES", "TENNESSEE WHISKIES", "CANADIAN WHISKIES",
               "BLENDED WHISKIES", "STRAIGHT RYE WHISKIES"]
NO_BOURBON_CTRL = ["SCOTCH WHISKIES", "CANADIAN WHISKIES", "BLENDED WHISKIES"]
LIQ_CTRL = ["AMERICAN CORDIALS & LIQUEURS", "AMERICAN CORDIALS & LIQUEUR", "AMERICAN SCHNAPPS", "CREAM LIQUEURS",
            "COFFEE LIQUEURS"]

d = duckdb.sql(f"""SELECT m.item_no, m.month, m.bottles, m.dollars, m.price_posted, i.category_name, i.im_desc
                   FROM '{B}/item_month.parquet' m JOIN '{B}/items.parquet' i USING (item_no)
                   WHERE m.month BETWEEN '{START}' AND '{END}' AND m.price_posted BETWEEN 1 AND 150""").df()
d["im_desc"] = d.im_desc.fillna("")
covered_liq = d.im_desc.str.upper().str.contains("|".join(COVERED_LIQUEUR_BRANDS))
d["design"] = np.select(
    [d.category_name == "SINGLE MALT SCOTCH", d.category_name.isin(SCOTCH_CTRL),
     covered_liq, d.category_name.isin(LIQ_CTRL) & ~covered_liq],
    ["scotch_T", "scotch_C", "liq_T", "liq_C"], "drop")
d = d[d.design != "drop"].copy()
d["log_p"], d["log_q"] = np.log(d.price_posted), np.log(d.bottles)
pre = d[(d.month >= BASE0) & (d.month < ON)]
keep_items = set(pre.item_no) & set(d.loc[(d.month >= ON) & (d.month < OFF), "item_no"])
d = d[d.item_no.isin(keep_items)].copy()
d["w"] = d.item_no.map(pre.groupby("item_no").dollars.sum())
print(f"Sample: {d.item_no.nunique():,} items, {len(d):,} item-months", flush=True)


def design(T, C, end, ctrl_cats=None):
    s = d[d.design.isin([T, C]) & (d.month <= pd.Timestamp(end))].copy()
    if ctrl_cats is not None:
        s = s[(s.design == T) | s.category_name.isin(ctrl_cats)]
    s["tr"] = (s.design == T).astype(int)
    s["on"] = (s.tr * (s.month >= ON)).astype(float)                   # window ends before the suspension
    return s


rows, est = [], {}
GROUPS = [("Single-malt Scotch", "scotch_T", "scotch_C"), ("Covered EU/UK liqueurs", "liq_T", "liq_C")]

# ---------- (1) 2SLS: the tariff instruments log price ----------
for label, T, C in GROUPS:
    s = design(T, C, "2021-02-01")
    dm, keep, dums = absorb(s, ["item_no", "month"], ["log_q", "log_p", "on"])
    cl = s.item_no.to_numpy()[keep]
    for wn, wts in [("$-weighted", s.w.to_numpy()[keep]), ("unweighted", None)]:
        fs = tsls(dm, "log_p", exog=["on"], clusters=cl, controls=dums, weights=wts)["table"].loc["on"]
        rf = tsls(dm, "log_q", exog=["on"], clusters=cl, controls=dums, weights=wts)["table"].loc["on"]
        iv = tsls(dm, "log_q", endog=["log_p"], instruments=["on"], clusters=cl, controls=dums, weights=wts)
        F = cluster_F(dm, "log_p", ["on"], controls=dums, clusters=cl, weights=wts)
        b, se = iv["table"].loc["log_p", "coef"], iv["table"].loc["log_p", "se"]
        rows.append({"group": label, "weights": wn, "first stage: tariff -> log price": f"{fs.coef:.4f} ({fs.se:.4f})",
                     "reduced form: tariff -> log bottles": f"{rf.coef:.4f} ({rf.se:.4f})",
                     "2SLS price elasticity": f"{b:.2f} ({se:.2f})", "95% CI": f"[{b - 1.96*se:.1f}, {b + 1.96*se:.1f}]",
                     "first-stage F (cluster)": round(F, 1), "items": s.item_no.nunique()})
        est[f"{label}|{wn}"] = {"elasticity": float(b), "se": float(se), "F": float(F)}
iv_tab = pd.DataFrame(rows)
print("\n(1) 2SLS with the tariff as the price instrument:\n", iv_tab.to_string(index=False), flush=True)

# pooled: both treated groups, one instrument per group (more power)
pool = []
for label, T, C in GROUPS:
    s = design(T, C, "2021-02-01"); s["grp"] = label; s["on_" + T] = s["on"]; pool.append(s)
p = pd.concat(pool, ignore_index=True).fillna({"on_scotch_T": 0.0, "on_liq_T": 0.0})
p["item_g"] = p.item_no.astype(str) + "_" + p.grp
p["month_g"] = p.month.astype(str) + "_" + p.grp                     # month FE separately for each design
dm, keep, dums = absorb(p, ["item_g", "month_g"], ["log_q", "log_p", "on_scotch_T", "on_liq_T"])
cl = p.item_no.to_numpy()[keep]
ivp = tsls(dm, "log_q", endog=["log_p"], instruments=["on_scotch_T", "on_liq_T"], clusters=cl, controls=dums,
           weights=p.w.to_numpy()[keep])
Fp = cluster_F(dm, "log_p", ["on_scotch_T", "on_liq_T"], controls=dums, clusters=cl, weights=p.w.to_numpy()[keep])
bp, sep = ivp["table"].loc["log_p", "coef"], ivp["table"].loc["log_p", "se"]
est["pooled|$-weighted"] = {"elasticity": float(bp), "se": float(sep), "F": float(Fp)}
print(f"Pooled 2SLS ($-weighted, two instruments): elasticity {bp:.2f} (SE {sep:.2f}), cluster F {Fp:.1f}", flush=True)

# ---------- (2) robustness of the price step ----------
rob = []
for label, T, C in GROUPS:
    for name, end, cats in [("main window (to Feb 2021)", "2021-02-01", None),
                            ("pre-COVID window (to Feb 2020)", "2020-02-01", None)] + \
                           ([("controls without bourbon/Tennessee/rye", "2021-02-01", NO_BOURBON_CTRL)] if T == "scotch_T" else []):
        s = design(T, C, end, cats)
        dm, keep, dums = absorb(s, ["item_no", "month"], ["log_p", "on"])
        t = tsls(dm, "log_p", exog=["on"], clusters=s.item_no.to_numpy()[keep], controls=dums,
                 weights=s.w.to_numpy()[keep])["table"].loc["on"]
        rob.append({"group": label, "check": name, "price effect ($-weighted)": f"{np.expm1(t.coef):+.1%}",
                    "SE (log points)": round(t.se, 4), "controls": s[s.tr == 0].item_no.nunique()})
        est[f"rob|{label}|{name}"] = {"coef": float(t.coef), "se": float(t.se)}
rob = pd.DataFrame(rob)
print("\n(2) Robustness of the price step:\n", rob.to_string(index=False), flush=True)

# ---------- (3) monthly event study, single malt price ----------
s = design("scotch_T", "scotch_C", "2021-02-01")
s["k"] = (s.month.dt.year - 2019) * 12 + s.month.dt.month - 11         # 0 = Nov 2019
ks = [k for k in sorted(s.k.unique()) if k != -1]
for k in ks:
    s[f"m{k}"] = ((s.k == k) & (s.tr == 1)).astype(float)
dm, keep, dums = absorb(s, ["item_no", "month"], ["log_p"] + [f"m{k}" for k in ks])
t = tsls(dm, "log_p", exog=[f"m{k}" for k in ks], clusters=s.item_no.to_numpy()[keep], controls=dums,
         weights=s.w.to_numpy()[keep])["table"]
t["k"] = ks
t = pd.concat([t, pd.DataFrame({"coef": [0.0], "se": [0.0], "k": [-1]})]).sort_values("k")
t["month"] = [pd.Timestamp("2019-11-01") + pd.DateOffset(months=int(k)) for k in t.k]
first_step = t[(t.k >= 0) & (t.coef > 0.03)].month.min()
feb = t[t.month == pd.Timestamp("2020-02-01")].iloc[0]
print(f"\n(3) Single malt monthly price path: first month with a >3% gap = {first_step:%b %Y}; "
      f"Feb 2020 gap {feb.coef:+.3f} (SE {feb.se:.3f}), before Iowa's first COVID case (Mar 8 2020)", flush=True)
est["monthly|feb2020"] = {"coef": float(feb.coef), "se": float(feb.se)}
est["monthly|path"] = {f"{m:%Y-%m}": round(float(c), 4) for m, c in zip(t.month, t.coef)}

fig, ax = plt.subplots(figsize=(9, 4.2))
ax.axhline(0, color="#999999", lw=1)
ax.axvspan(pd.Timestamp("2019-10-18"), pd.Timestamp("2021-02-28"), color="#fbebb7", alpha=0.6)
ax.errorbar(t.month, t.coef * 100, yerr=1.96 * t.se * 100, fmt="o-", color="#993f2a", ms=3.5, capsize=0, lw=1.3)
ax.text(pd.Timestamp("2019-11-15"), ax.get_ylim()[1] * 0.92, "25% tariff in force", fontsize=9, color="#666666")
ax.set_ylabel("Single malt price vs other whiskies (%)")
ax.set_title("Single-malt Scotch prices in Iowa stepped up about 3 months after the tariff, before COVID", loc="left")
ax.tick_params(labelbottom=True, labelleft=True)
fig.tight_layout(); fig.savefig(os.path.join(OUT, "fig_tariff2019_monthly.png"), dpi=150)

with open(os.path.join(OUT, "tariff2019_iv_robustness.md"), "w", encoding="utf-8") as f:
    f.write("# 2019 tariff as a price instrument, and robustness (auto-generated by code/12_tariff2019_iv_robustness.py)\n\n")
    f.write("Item + month FE, SE clustered by item, window Jul 2018 - Feb 2021 unless noted. The instrument is "
            "(treated item) x (tariff in force). Supplier cost cannot instrument price here: Iowa's price is exactly "
            "1.5 x cost, so that first stage is an identity.\n\n## (1) 2SLS\n\n" + iv_tab.to_markdown(index=False) +
            f"\n\nPooled (both groups, two instruments, $-weighted): elasticity **{bp:.2f}** (SE {sep:.2f}), "
            f"cluster-robust first-stage F {Fp:.1f}.\n\n## (2) Robustness of the price step\n\n" + rob.to_markdown(index=False) +
            f"\n\n## (3) Monthly path\n\nFirst month in which single malt sits >3% above controls: {first_step:%b %Y} "
            "(the tariff took effect Oct 18 2019; Iowa shelves were still selling stock bought before it). "
            f"Feb 2020 gap: {feb.coef:+.3f} (SE {feb.se:.3f}), before Iowa's first COVID case on Mar 8 2020. "
            "So the short pre-COVID window holds only one treated month, which is why its average step is small. "
            "Figure: fig_tariff2019_monthly.png\n")
with open(os.path.join(OUT, "tariff2019_iv.json"), "w") as f:
    json.dump(est, f, indent=1)
print("Saved output/tariff2019_iv_robustness.md, tariff2019_iv.json, fig_tariff2019_monthly.png")
