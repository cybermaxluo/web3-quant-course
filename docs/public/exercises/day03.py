"""Day 03：静态教学订单簿；只输出推算，不模拟真实成交，不联网或写文件。"""

from math import isclose


def sweep_asks(asks, requested, limit=None):
    remaining = requested
    spent = 0.0
    for price, available in asks:
        if limit is not None and price > limit:
            break
        quantity = min(remaining, available)
        spent += quantity * price
        remaining -= quantity
        if remaining == 0:
            break
    filled = requested - remaining
    average = spent / filled if filled else None
    return filled, remaining, spent, average


asks = [(0.50, 100), (0.51, 200), (0.53, 300)]
requested = 400
filled, remaining, spent, average = sweep_asks(asks, requested)
assert filled == 400 and remaining == 0
assert isclose(spent, 205) and isclose(average, 0.5125)
limited = sweep_asks(asks, 400, limit=0.51)
assert limited[:2] == (300, 100) and isclose(limited[2], 152)
insufficient = sweep_asks(asks, 700)
assert insufficient[:2] == (600, 100) and isclose(insufficient[2], 311)
assert sweep_asks(asks, 10, limit=0.49) == (0, 10, 0.0, None)
assert isclose(sweep_asks(asks, 250)[3], 0.506)
average_text = f"{average:.4f} U/份" if average is not None else "未定义（无成交）"
print(f"需求 {requested} 份：成交 {filled} 份，未成交 {remaining} 份，支出 {spent:.2f} U，均价 {average_text}")
print(f"限价 0.51：成交 {limited[0]} 份，未成交 {limited[1]} 份，支出 {limited[2]:.2f} U")
print(f"需求 700 份：仅成交 {insufficient[0]} 份，未成交 {insufficient[1]} 份")
print("深度不足不补造价格；全部数值断言通过。")
