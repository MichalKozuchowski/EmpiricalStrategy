"""
14_elasticity_summary_fig.py: one picture for the deck. Every estimate of how much Iowa buyers react to price, next to
the reaction that would make a 50% markup revenue-maximizing (-3).

Numbers come from: output/demand_first_pass.md (05 logit), output/price_change_events.md (07),
output/tariff2019_iv.json (12), Seim & Waldfogel (AER 2013), and the Lerner rule (13).
Run:  uv run --with matplotlib python code/14_elasticity_summary_fig.py
"""
import os
import sys
import json
import matplotlib.pyplot as plt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "output")
try:
    sys.path.insert(0, os.path.abspath(os.path.join(OUT, "..", "..", "..", "..")))
    import upshot_style as us
    us.use_style()
except Exception:
    pass

iv = json.load(open(os.path.join(OUT, "tariff2019_iv.json")))["pooled|$-weighted"]
# (label, point, low, high, color); a range with no point = a set of estimates
rows = [
    ("Our model of choice among 5,000 bottles\n(all list-price changes, 2018-2025)", -0.63, -0.63 - 1.96 * 0.0484, -0.63 + 1.96 * 0.0484, "#993f2a"),
    ("Sales around 2,116 list-price increases", None, -0.4, -0.2, "#993f2a"),
    ("2019 tariff as a natural price shock\n(wide: few products, one shock)", iv["elasticity"], iv["elasticity"] - 1.96 * iv["se"],
     iv["elasticity"] + 1.96 * iv["se"], "#993f2a"),
    ("Pennsylvania's state stores\n(Seim & Waldfogel 2013)", None, -1.5, -1.2, "#5b7f95"),
]
fig, ax = plt.subplots(figsize=(10, 4.4))
for i, (lab, pt, lo, hi, col) in enumerate(rows):
    y = len(rows) - i
    if pt is None:
        ax.plot([lo, hi], [y, y], color=col, lw=9, solid_capstyle="butt", alpha=0.85)
    else:
        ax.plot([lo, hi], [y, y], color=col, lw=1.6)
        ax.plot(pt, y, "o", color=col, ms=9)
    ax.text(-4.35, y, lab, ha="right", va="center", fontsize=10, color="#333333")
ax.axvline(-3, color="#333333", ls="--", lw=1.2)
ax.text(-2.92, len(rows) + 0.5, "Needed for Iowa's 50% markup\nto bring in the most revenue: -3", fontsize=9.5, color="#333333", va="top")
ax.axvline(0, color="#999999", lw=1)
ax.set_xlim(-4.2, 1.3)
ax.set_ylim(0.2, len(rows) + 0.6)
ax.set_yticks([])
ax.set_xlabel("% change in sales when price rises 1% (elasticity)")
ax.set_title("Every estimate says Iowa buyers react far less than a 50% markup assumes", loc="left")
ax.tick_params(labelbottom=True)
fig.subplots_adjust(left=0.36, right=0.98, top=0.88, bottom=0.16)
fig.savefig(os.path.join(OUT, "fig_elasticity_summary.png"), dpi=150)
print("Saved output/fig_elasticity_summary.png")
