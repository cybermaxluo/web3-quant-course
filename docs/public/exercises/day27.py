"""教学模拟：容量与研究经济性。纯标准库、无网络、无文件写出。"""

from math import isclose


def fill_cost(quantity, asks):
    """仅按给定深度计算；深度不足时不伪造剩余成交。"""
    remaining = quantity
    cost = 0.0
    for available, price in asks:
        filled = min(remaining, available)
        cost += filled * price
        remaining -= filled
        if remaining == 0:
            return cost
    raise ValueError("给定深度不足，无法计算整笔成交")


p = 0.62
c = 0.01
asks = [(50, 0.55), (100, 0.60), (100, 0.66)]
print("教学模拟，不代表真实订单簿或盈利机会")
for n, expected_cost, expected_net in [(50, 28, 3), (150, 89, 4), (250, 156, -1)]:
    outlay = fill_cost(n, asks) + n * c
    expected_payout = n * p
    net = expected_payout - outlay
    assert isclose(outlay, expected_cost)
    assert isclose(net, expected_net, abs_tol=1e-10)
    print(f"数量={n}: 总支出={outlay:.2f}, 期望兑付={expected_payout:.2f}, 净期望={net:.2f}")

try:
    fill_cost(500, asks)
except ValueError:
    print("500份超出给定深度：拒绝线性外推。")
else:
    raise AssertionError("深度不足时必须拒绝计算整笔成交")

opportunities = 40
trading_net = opportunities * 4
cash_cost = 60 + 30 + 20
time_cost = 8 * 25
capital_days = opportunities * 89 * 7
average_capital = capital_days / 30
assumed_peak_positions = 12
# 并发假设不能超过全部机会，峰值也不能低于平均占用；仍需时间表验证实际峰值。
candidate_peak = assumed_peak_positions * 89
peak_capital = candidate_peak if 0 <= assumed_peak_positions <= opportunities and candidate_peak >= average_capital else None
peak_upper_bound = opportunities * 89
assert trading_net == 160
assert trading_net - cash_cost == 50
assert trading_net - cash_cost - time_cost == -150
assert capital_days == 24920
assert isclose(average_capital, 830.6666666666666)
if peak_capital is not None:
    assert peak_capital == 1068
assert 10 * 4 - cash_cost - time_cost == -270
print(f"月度交易净期望={trading_net}, 现金成本={cash_cost}, 假设时间成本={time_cost}")
print(f"现金口径余额={trading_net-cash_cost}; 完整口径余额={trading_net-cash_cost-time_cost}")
peak_summary = peak_capital if peak_capital is not None else "尚未计算（需新的时间表）"
print(f"资金日={capital_days}, 平均占用={average_capital:.2f}, 给定峰值占用={peak_summary}")
print(f"全部机会同时占用的上限={peak_upper_bound}；上限不是实际峰值。")
print("给定峰值来自题目的并发假设；实际峰值需按每笔资金起止时间另算。")
