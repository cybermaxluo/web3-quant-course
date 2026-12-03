"""Day 04：全部价格和费用为教学设定，不代表平台现行费率；不联网、不写文件。"""

from math import isclose

quantity = 400
entry_spend = 205
entry_fee = 0.8
exit_fee = 0.8
other_fee = 0.4
fees = entry_fee + exit_fee + other_fee
exit_price = 0.55
benchmark_entry = 0.49
cash_pnl = quantity * exit_price - entry_spend - fees
benchmark_gain = quantity * (exit_price - benchmark_entry)
execution_difference = entry_spend - quantity * benchmark_entry
decomposed_pnl = benchmark_gain - execution_difference - fees
breakeven = (entry_spend + fees) / quantity
marginal_pnl = 100 * (0.55 - 0.57 - 0.002)
assert isclose(cash_pnl, 13) and isclose(decomposed_pnl, 13)
assert isclose(execution_difference, 9)
assert isclose(breakeven, 0.5175)
assert isclose(marginal_pnl, -2.2)
print(f"现金账净利润：{cash_pnl:.2f} U；基准分解：{decomposed_pnl:.2f} U")
print(f"若错误重复扣跨档成本 5 U，会误报为 {cash_pnl - 5:.2f} U")
print(f"以买入支出加买入费为分母：{cash_pnl / (entry_spend + entry_fee):.3%}")
print(f"固定教学费用下的盈亏平衡卖价：{breakeven:.4f} U/份")
for price, expected in [(0.54, 9), (0.52, 1), (0.51, -3)]:
    pnl = quantity * price - entry_spend - fees
    assert isclose(pnl, expected)
    print(f"实际卖出价 {price:.2f}：净损益 {pnl:.2f} U")
print(f"新增 100 份边际期望损益：{marginal_pnl:.2f} U；全部断言通过。")
