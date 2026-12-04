"""Day 01：全部输入均为教学模拟；只计算与打印，不连接网络或写文件。"""

from math import isclose


def equity_path(initial, returns):
    values = [initial]
    for rate in returns:
        values.append(values[-1] * (1 + rate))
    return values


def max_drawdown(values):
    peak = values[0]
    worst = 0.0
    for value in values:
        peak = max(peak, value)
        worst = max(worst, 1 - value / peak)
    return worst


values = equity_path(1000, [0.20, -0.25, 0.10])
total_return = values[-1] / values[0] - 1
drawdown = max_drawdown(values)
recovery = drawdown / (1 - drawdown) if drawdown < 1 else None
assert isclose(values[-1], 990, abs_tol=1e-9)
assert isclose(total_return, -0.01, abs_tol=1e-9)
assert isclose(drawdown, 0.25, abs_tol=1e-9)
assert isclose(recovery, 1 / 3, abs_tol=1e-9)
assert isclose(equity_path(1000, [0.5, -0.5])[-1], 750)
print("教学资金路径（U）：", [round(v, 2) for v in values])
print(f"期末：{values[-1]:.2f} U；累计收益：{total_return:.2%}")
recovery_text = f"{recovery:.2%}" if recovery is not None else "未定义（本金为零，不能靠百分比恢复）"
print(f"最大回撤：{drawdown:.2%}；从最低点回到峰值需涨：{recovery_text}")
print("+50% 后 −50%：1000 U 变成 750 U。全部数值断言通过。")
