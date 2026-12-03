"""教学模拟：费用、延迟、深度和结算延期压力；不使用真实平台费率。"""

from math import isclose


p = 0.60
n = 100
scenarios = [
    ("基准", 0.55, 0.01, 4),
    ("费用加倍", 0.55, 0.02, 3),
    ("延迟", 0.58, 0.01, 1),
    ("跨档成交", (40 * 0.55 + 60 * 0.60) / 100, 0.01, 1),
    ("联合恶化", 0.62, 0.02, -4),
]
print("教学模拟：p为主观概率，q为成交均价，c为每份费用")
for label, q, c, expected in scenarios:
    outlay = n * (q + c)
    net = n * p - outlay
    assert isclose(net, expected, abs_tol=1e-10)
    print(f"{label}: q={q:.2f}, c={c:.2f}, 支出={outlay:.2f}, 期望净收益={net:.2f}")

# 等待情景沿用当前输入的基准价、费用、数量与概率。
_, baseline_q, baseline_c, _ = scenarios[0]
outlay = n * (baseline_q + baseline_c)
baseline_net = n * p - outlay
probability_stress_net = n * 0.50 - outlay
days = 180
assumed_annual_cost = 0.10
capital_days = outlay * days
opportunity_cost = outlay * assumed_annual_cost * days / 365
assert isclose(capital_days, 10080)
assert isclose(opportunity_cost, 2.761643835616438)
assert isclose(probability_stress_net, -6)
print(f"占用={capital_days:g}资金日; 假设机会成本={opportunity_cost:.4f}")
print(f"扣假设机会成本后期望={baseline_net-opportunity_cost:.4f}; p降至0.50时净期望={probability_stress_net:.2f}")
print("机会成本是比较假设，不是实际账户扣费。结算争议结果仍须标记未知。")
