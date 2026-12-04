"""Day 18：合成静态订单簿；无延迟、无竞争，仅解释执行机制。"""

from math import isclose


def format_average(average):
    return "无成交" if average is None else f"{average:.5f}"


def sweep(book, requested, limit, side, signal_at, arrival_at, snapshot_at):
    if side not in ("buy", "sell") or requested < 0:
        raise ValueError("方向必须为 buy/sell，数量不得为负")
    if not signal_at <= arrival_at <= snapshot_at:
        raise ValueError("不能在信号或订单到达之前记入成交")
    remaining_book = []
    fills = []
    remaining = requested
    ordered = sorted(book, reverse=(side == "sell"))
    for price, quantity in ordered:
        if price < 0 or quantity < 0:
            raise ValueError("报价和数量不得为负")
        permitted = price <= limit if side == "buy" else price >= limit
        filled = min(remaining, quantity) if permitted else 0
        if filled:
            fills.append({"price": price, "quantity": filled, "time": snapshot_at})
        assert 0 <= filled <= quantity
        remaining -= filled
        remaining_book.append((price, quantity - filled))
    filled_total = requested - remaining
    amount = sum(fill["price"] * fill["quantity"] for fill in fills)
    average = amount / filled_total if filled_total else None
    assert all(fill["time"] >= arrival_at for fill in fills)
    return filled_total, remaining, amount, average, remaining_book


def main():
    asks = [(0.60, 30), (0.62, 40), (0.65, 50)]
    bids = [(0.58, 60), (0.57, 50)]
    requested, buy_limit = 100, 0.62
    # 手算预期：买入量、取消量、买入金额、卖出收入、剩余盘口再买量。
    expected = (70, 30, 42.80, 40.50, 0)
    expected_bought, expected_unfilled, expected_cost, expected_proceeds, expected_repeated = expected
    bought, unfilled, cost, average, leftover_asks = sweep(asks, requested, buy_limit, "buy", 0, 0, 0)
    assert (bought, unfilled) == (expected_bought, expected_unfilled)
    assert isclose(cost, expected_cost, abs_tol=1e-9)
    if expected_bought:
        assert isclose(average, expected_cost / expected_bought)
    else:
        assert average is None
    # 独立的库存复用检查：第一笔后，仍按固定限价 0.62 再请求 100 份。
    # 它不进入随后卖出第一笔持仓的现金账，不把库存恢复为原始盘口。
    repeated = sweep(leftover_asks, 100, 0.62, "buy", 0, 0, 0)
    assert repeated[0] == expected_repeated
    sold, unsold, proceeds, _, _ = sweep(bids, bought, 0, "sell", 1, 1, 1)
    assert sold == bought and unsold == 0
    assert isclose(proceeds, expected_proceeds, abs_tol=1e-9)
    assert isclose(proceeds - cost, expected_proceeds - expected_cost, abs_tol=1e-9)
    # 独立情景：使用原始订单簿演示低于卖价的限价，不表示库存恢复。
    zero_fill = sweep(asks, 100, 0.59, "buy", 0, 0, 0)
    assert zero_fill[0] == 0 and zero_fill[3] is None
    assert format_average(zero_fill[3]) == "无成交"
    print(f"买入成交={bought}，未成交取消={unfilled}，金额={cost:.2f}，均价={format_average(average)}")
    print(f"库存复用检查（再请求 100 份、限价 0.62）：剩余盘口再买成交={repeated[0]}")
    print(f"卖出金额={proceeds:.2f}，未计费用损益={proceeds-cost:.2f}")
    print(f"限价 0.59 独立情景：成交={zero_fill[0]}，均价={format_average(zero_fill[3])}")
    print("静态盘口不能代表实际延迟、排队或后续流动性。")


if __name__ == "__main__":
    main()
