"""Day 09：虚构安全告警数据，仅用于贝叶斯教学；不代表用户经历，不联网或写文件。"""

from math import isclose


def posterior(prior, true_positive_rate, false_positive_rate):
    true_weight = prior * true_positive_rate
    false_weight = (1 - prior) * false_positive_rate
    if true_weight + false_weight == 0:
        raise ValueError("证据概率为零，不能计算此条件概率")
    return true_weight / (true_weight + false_weight)


first = posterior(0.01, 0.90, 0.05)
new_base = posterior(0.10, 0.90, 0.05)
two_conditionally_independent = posterior(0.01, 0.90 ** 2, 0.05 ** 2)
unit_ev = first - 0.20 - 0.01
assert isclose(first, 90 / 585)
assert isclose(first, 2 / 13)
assert isclose(new_base, 2 / 3)
assert isclose(two_conditionally_independent, 36 / 47)
assert isclose(posterior(first, 0.90, 0.05), two_conditionally_independent)
assert isclose(posterior(0.20, 0.40, 0.40), 0.20)
assert isclose(unit_ev, -0.05615384615384615)
print("教学计数：真告警 90，误告警 495，总告警 585。")
print(f"先验 1% 时，告警后异常概率：{first:.4%}")
print(f"先验 10% 时，告警后异常概率：{new_base:.4%}")
print(f"两条条件独立阳性证据：{two_conditionally_independent:.4%}")
print(f"第二条只是复述时，后验仍为：{first:.4%}")
print(f"买价 0.20 U、教学成本 0.01 U：每份期望利润 {unit_ev:.6f} U")
print("独立性是额外假设，不是由重复报道证明；全部数值断言通过。")
