"""教学模拟：参数敏感性诊断。最佳事后参数不等于验证通过。"""

from math import isclose


events = [(0.01, -4), (0.03, 2), (0.05, 3), (0.07, -8), (0.09, 4), (0.11, 1)]
expected = {0.02: (5, 2), 0.04: (4, 0), 0.06: (3, -3), 0.08: (2, 5), 0.10: (1, 1)}
print("教学模拟：主要参数事前固定为0.04，其余行仅用于诊断")
for threshold, (expected_count, expected_total) in expected.items():
    selected = [net for score, net in events if score >= threshold]
    total = sum(selected)
    assert len(selected) == expected_count
    assert total == expected_total
    average = f"{total/len(selected):.2f}" if selected else "不适用（无模拟成交）"
    print(f"阈值={threshold:.2f}: 数量={len(selected)}, 总收益={total}, 均值={average}")

selected = [net for score, net in events if score >= 0.08]
assert selected == [4, 1]
assert sum(selected) - max(selected) == 1
break_even_cost = sum(selected) / len(selected)
assert isclose(break_even_cost, 2.5)
print("固定0.08集合，再增加每事件成本：")
for extra_cost in [0, 1, 2, 3]:
    adjusted = sum(selected) - extra_cost * len(selected)
    print(f"额外成本={extra_cost}: 总净收益={adjusted}")
assert sum(selected) - 3 * len(selected) == -1
print(f"盈亏平衡额外成本={break_even_cost:.2f}/事件；不能据此证明未来稳健。")
