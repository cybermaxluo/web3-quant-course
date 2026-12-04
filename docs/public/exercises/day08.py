"""Day 08：计数、概率、价格和费用均为教学假设，不代表实际预测；不联网、不写文件。"""

from math import isclose

joint = 24 / 100
conditional = 24 / 40
reverse_conditional = 24 / 50
assert isclose(joint, 0.24)
assert isclose(conditional, 0.60)
assert isclose(reverse_conditional, 0.48)
quantity = 100
price = 0.52
fee = 0.01
probability = 0.56
initial_cost = quantity * (price + fee)
win_profit = quantity - initial_cost
lose_profit = -initial_cost
expected_profit = probability * win_profit + (1 - probability) * lose_profit
assert isclose(initial_cost, 53)
assert isclose(win_profit, 47) and isclose(lose_profit, -53)
assert isclose(expected_profit, 3, abs_tol=1e-9)
assert isclose(expected_profit, quantity * (probability - price - fee), abs_tol=1e-9)
print(f"联合比例 {joint:.2%}；事件给定信号 {conditional:.2%}；信号给定事件 {reverse_conditional:.2%}")
print(f"成功利润 {win_profit:.2f} U；失败利润 {lose_profit:.2f} U")
# 只整理浮点舍入产生的负零显示；上面的原始计算与断言保持不变。
display_profit = 0 if isclose(expected_profit, 0, abs_tol=1e-9) else expected_profit
return_text = f"{display_profit / initial_cost:.3%}" if initial_cost != 0 else "未定义（投入为零）"
print(f"期望净利润 {display_profit:.2f} U；按投入计算的期望收益率 {return_text}")
for p, expected in [(0.50, -3), (0.53, 0), (0.56, 3)]:
    result = quantity * (p - price - fee)
    assert isclose(result, expected, abs_tol=1e-9)
    print(f"假设概率 {p:.0%}：期望净利润 {result:.2f} U")
print("模型期望不等于单次保证收益；全部数值断言通过。")
