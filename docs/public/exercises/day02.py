"""Day 02：确定现金流教学模拟，U 为虚构记账单位；不联网、不写文件。"""

from math import isclose


def present_value(cashflows, annual_rate):
    return sum(amount / (1 + annual_rate) ** year for year, amount in cashflows)


bond = [(1, 50), (2, 1050)]
pv_five = present_value(bond, 0.05)
pv_ten = present_value(bond, 0.10)
purchase_return = 110 / 105 - 1
assert isclose(pv_five, 1000, abs_tol=1e-9)
assert isclose(pv_ten, 913.2231404958677, abs_tol=1e-9)
assert isclose(present_value(bond, 0), 1100)
assert isclose(present_value([(2, 121)], 0.10), 100)
assert isclose(purchase_return, 1 / 21, abs_tol=1e-9)
print(f"折现率 5%：债券现值 {pv_five:.3f} U")
print(f"折现率 10%：债券现值 {pv_ten:.3f} U")
print(f"105 U 买入、一年后收 110 U：收益率 {purchase_return:.3%}")
print("零利率检查：现值等于现金流总和 1100 U。全部数值断言通过。")
