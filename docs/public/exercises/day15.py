"""Day 15：合成教学合约；枚举支付状态，无真实平台机会判断。"""

from itertools import product
from math import isclose


def main():
    cross_contract_cost = 0.46 + 0.47
    state_profits = []
    for announced_by_friday, usable_on_sunday in product((0, 1), repeat=2):
        payout = announced_by_friday + (1 - usable_on_sunday)
        profit = payout - cross_contract_cost
        state_profits.append(profit)
        print(f"周五前宣布={announced_by_friday}，周日可用={usable_on_sunday}：支付={payout}，净额={profit:.2f}")
    assert isclose(min(state_profits), -0.93)

    yes_ask = 0.46
    c = 0.01  # 每份教学固定购买费用，不代表真实费率。
    settlement_cost = 0.01  # 两腿合计的额外模拟成本。
    for no_ask, expected in [(0.50, 0.01), (0.52, -0.01)]:
        total_cost = yes_ask + no_ask + 2 * c + settlement_cost
        net = 1 - total_cost
        assert isclose(net, expected, abs_tol=1e-12)
        print(f"同一理想事件：NO 买价={no_ask:.2f}，总成本={total_cost:.2f}，净额={net:.2f}")
    print("同一事件的恒定支付仍依赖互补规则与实际成交。")


if __name__ == "__main__":
    main()
