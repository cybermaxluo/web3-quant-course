"""Day 07：无费用、全价格范围的恒定乘积教学池；非真实收益，不联网或写文件。"""

from math import isclose, sqrt


def compare_pool(x_initial, y_initial, final_price):
    invariant = x_initial * y_initial
    x_final = sqrt(invariant / final_price)
    y_final = sqrt(invariant * final_price)
    pool_value = x_final * final_price + y_final
    hold_value = x_initial * final_price + y_initial
    return x_final, y_final, pool_value, hold_value, pool_value / hold_value - 1


x, y, pool, hold, relative_loss = compare_pool(10, 1000, 200)
assert isclose(x * y, 10000)
assert isclose(y / x, 200)
assert isclose(pool, 2828.42712474619)
assert isclose(hold, 3000)
assert isclose(relative_loss, 2 * sqrt(2) / 3 - 1)
half_price = compare_pool(10, 1000, 50)
assert isclose(half_price[-1], relative_loss)
deposit_u = 100
received_x = 10 - 10000 / (1000 + deposit_u)
execution_price = deposit_u / received_x if received_x != 0 else None
assert isclose(execution_price, 110)
assert isclose(1000 * 0.97, 970)
print(f"新库存：X {x:.6f} 枚，U {y:.6f} 单位")
print(f"池子终值 {pool:.3f} U；原样持有 {hold:.3f} U")
print(f"相对初始本金收益 {pool / 2000 - 1:.3%}；相对持有差异 {relative_loss:.3%}")
execution_price_text = f"{execution_price:.3f} U/枚" if execution_price is not None else "未定义（无交换）"
print(f"最初池投入 {deposit_u:g} U：收到 {received_x:.6f} 枚 X，均价 {execution_price_text}")
print("1000 枚教学稳定币 S 跌到 0.97 U/枚：U 计价价值 970 U。全部断言通过。")
