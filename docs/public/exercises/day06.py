"""Day 06：教学资金费、简化保证金与期权到期模型；不是平台清算公式，不联网或写文件。"""

from math import isclose


def teaching_trigger(entry_price, quantity, margin, maintenance_rate, paid_cost=0):
    return (quantity * entry_price - margin + paid_cost) / (quantity * (1 - maintenance_rate))


def option_profit(spot_at_expiry, strike, premium, kind):
    if kind == "call":
        payout = max(spot_at_expiry - strike, 0)
    elif kind == "put":
        payout = max(strike - spot_at_expiry, 0)
    else:
        raise ValueError("期权类型必须为 call 或 put")
    return payout, payout - premium


payments = [1000 * rate for rate in [0.001, -0.0005, 0.002]]
funding_cost = sum(payments)
trigger = teaching_trigger(100, 10, 200, 0.05)
trigger_with_cost = teaching_trigger(100, 10, 200, 0.05, funding_cost)
assert isclose(funding_cost, 2.5)
assert isclose(trigger, 84.21052631578948)
assert isclose(200 + 10 * (trigger - 100), 0.05 * 10 * trigger)
assert trigger_with_cost > trigger
assert isclose(teaching_trigger(100, 10, 100, 0.05), 94.73684210526316)
assert option_profit(100, 100, 8, "call") == (0, -8)
assert option_profit(108, 100, 8, "call") == (8, 0)
assert option_profit(94, 100, 6, "put") == (6, 0)
assert option_profit(130, 100, 8, "call") == (30, 22)
print("多头各期资金费支出（负数为收款）：", payments)
print(f"累计支出 {funding_cost:.2f} U")
print(f"无费用教学触发价 {trigger:.4f}；加入已付资金费后 {trigger_with_cost:.4f} U/枚")
print("注意：以上绝不是平台实际清算价。")
for spot in [80, 100, 108, 130]:
    call = option_profit(spot, 100, 8, "call")
    put = option_profit(spot, 100, 6, "put")
    print(f"到期标的 {spot} U/枚：看涨支付 {call[0]} U，看涨净损益 {call[1]} U，看跌净损益 {put[1]} U")
print("全部数值断言通过。")
