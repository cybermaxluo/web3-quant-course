"""教学模拟：相关风险、回撤与Kelly敏感性，不生成实盘仓位建议。"""

from math import isclose


probability = 0.60
cost_each = 100
price = 0.50
positions = 3
expected_profit = positions * (cost_each / price * probability - cost_each)
independent_all_fail = (1 - probability) ** positions
identical_all_fail = 1 - probability
max_contract_loss = cost_each * positions
assert isclose(expected_profit, 60)
assert isclose(independent_all_fail, 0.064)
assert isclose(identical_all_fail, 0.40)
assert max_contract_loss == 300

equity = [1000, 1100, 990, 1050, 880, 960]
peak = equity[0]
drawdowns = []
for value in equity:
    peak = max(peak, value)
    drawdowns.append((peak - value) / peak)
assert isclose(max(drawdowns), 0.20)
assert isclose(equity[-1] / equity[0] - 1, -0.04)

print("教学模拟，不建议实盘仓位或杠杆")
print(f"总期望净收益={expected_profit:.2f}; 最坏合约损失={max_contract_loss}")
print(f"全部失败：独立={independent_all_fail:.1%}; 完全相同={identical_all_fail:.1%}")
print("回撤路径:", [f"{d:.2%}" for d in drawdowns])
print(f"最大回撤={max(drawdowns):.1%}; 期末收益={equity[-1]/equity[0]-1:.1%}")
for assumed_p, expected_f in [(0.60, 0.20), (0.52, 0.04), (0.48, -0.04)]:
    raw_f = (assumed_p - price) / (1 - price)
    assert isclose(raw_f, expected_f)
    print(f"假设p={assumed_p:.2f}: 理想单笔Kelly原值={raw_f:.1%}（负值仅表示无买入优势）")
