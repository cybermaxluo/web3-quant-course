"""Day 05：线性合约和融资均为教学模拟；统一以 U 计价，不联网或写文件。"""

from math import isclose


def hedged_pnl(quantity, spot_start, future_start, spot_end, future_end):
    spot_pnl = quantity * (spot_end - spot_start)
    future_pnl = quantity * (future_start - future_end)
    basis_pnl = quantity * ((future_start - spot_start) - (future_end - spot_end))
    assert isclose(spot_pnl + future_pnl, basis_pnl, abs_tol=1e-9)
    return spot_pnl, future_pnl, basis_pnl


first = hedged_pnl(2, 100, 104, 120, 121)
down = hedged_pnl(2, 100, 104, 80, 80)
widened = hedged_pnl(2, 100, 104, 120, 125)
assert first == (40, -34, 6)
assert down == (-40, 48, 8)
assert widened[2] == -2
financing = 200 * 0.05 * 0.5
fees = 2
net = down[2] - financing - fees
assert isclose(net, 1)
print(f"现货 120、期货 121：现货 {first[0]} U，空头 {first[1]} U，合计 {first[2]} U")
print(f"到期均为 80：现货 {down[0]} U，空头 {down[1]} U，合计 {down[2]} U")
print(f"终点基差扩大到 5：合计 {widened[2]} U")
print(f"融资成本 {financing:.2f} U、费用 {fees:.2f} U，到期净利润 {net:.2f} U")
print("以上不保证中途保证金充足；全部数值断言通过。")
