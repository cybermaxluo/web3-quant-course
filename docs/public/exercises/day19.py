"""Day 19：合成教学账本；平均成本包含买入费，无借款或现金流入。"""

from decimal import Decimal


def main():
    initial_cash = Decimal("100")
    cash = initial_cash
    bought, buy_price, buy_fee = Decimal("100"), Decimal("0.60"), Decimal("1")
    basis = bought * buy_price + buy_fee
    cash -= basis
    units = bought
    assert cash == Decimal("39") and cash >= 0
    average_cost = basis / units

    sold, sell_price, sell_fee = Decimal("40"), Decimal("0.70"), Decimal("0.40")
    assert sold <= units
    net_proceeds = sold * sell_price - sell_fee
    cost_sold = sold * average_cost
    realized = net_proceeds - cost_sold
    cash += net_proceeds
    units -= sold
    basis -= cost_sold
    assert cash == Decimal("66.60")
    assert realized == Decimal("3.20")
    assert basis == Decimal("36.60")

    for mark, expected_total in [(Decimal("0.65"), Decimal("5.60")),
                                 (Decimal("0.50"), Decimal("-3.40"))]:
        value = units * mark
        unrealized = value - basis
        equity = cash + value
        total_profit = equity - initial_cash
        assert total_profit == realized + unrealized
        assert total_profit == expected_total
        print(f"标记价={mark}：现金={cash:.2f}，持仓={units}，已实现={realized:.2f}，"
              f"未实现={unrealized:.2f}，权益={equity:.2f}，总损益={total_profit:.2f}")
    for payout, expected_cash in [(Decimal("1"), Decimal("126.60")),
                                  (Decimal("0"), Decimal("66.60"))]:
        final_cash = cash + units * payout
        assert final_cash == expected_cash
        assert final_cash - initial_cash == realized + units * payout - basis
        print(f"按 {payout} 结算：最终现金={final_cash:.2f}，利润={final_cash-initial_cash:.2f}")
    print("改动估值不改变现金；标记价不保证能够立即清算。")


if __name__ == "__main__":
    main()
