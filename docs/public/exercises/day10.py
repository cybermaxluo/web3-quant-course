"""Day 10：四个等概率教学情景与虚构二元头寸；不是历史收益，不联网或写文件。"""

from math import comb, isclose, sqrt


def mean(values):
    return sum(values) / len(values)


def variance(values):
    average = mean(values)
    return sum((value - average) ** 2 for value in values) / len(values)


def covariance(left, right):
    assert len(left) == len(right)
    left_mean, right_mean = mean(left), mean(right)
    return sum((a - left_mean) * (b - right_mean) for a, b in zip(left, right)) / len(left)


asset_a = [-0.10, 0.10, -0.10, 0.10]
asset_b = [0.10, -0.10, 0.10, -0.10]
half_portfolio = [(a + b) / 2 for a, b in zip(asset_a, asset_b)]
copied_portfolio = [(a + a) / 2 for a in asset_a]
sigma_a = sqrt(variance(asset_a))
correlation = covariance(asset_a, asset_b) / sqrt(variance(asset_a) * variance(asset_b))
assert isclose(mean(asset_a), 0, abs_tol=1e-12)
assert isclose(sigma_a, 0.10)
assert isclose(correlation, -1)
assert isclose(variance(half_portfolio), 0, abs_tol=1e-12)
assert isclose(sqrt(variance(copied_portfolio)), 0.10)
# 用二项分布枚举独立事件的所有成功数量，验证方差可加。
independent_mean = sum(comb(10, wins) / 2 ** 10 * (10 * wins - 50) for wins in range(11))
independent_variance = sum(comb(10, wins) / 2 ** 10 * (10 * wins - 50) ** 2 for wins in range(11))
assert isclose(independent_mean, 0, abs_tol=1e-12)
assert isclose(independent_variance, 250)
assert isclose(variance([-50, 50]), 2500)
assert isclose(0.5 * -0.20 + 0.5 * -0.20, -0.20)
print(f"A 均值 {mean(asset_a):.2%}；标准差 {sigma_a:.2%}；A/B 相关系数 {correlation:.1f}")
print(f"A/B 半仓组合标准差 {sqrt(variance(half_portfolio)):.2%}")
print(f"A/复制品半仓组合标准差 {sqrt(variance(copied_portfolio)):.2%}")
print(f"十个同事件头寸标准差 50.000 U；十个独立事件头寸标准差 {sqrt(independent_variance):.3f} U")
print(f"独立事件仍可能全亏，概率 {0.5 ** 10:.4%}；共同下跌 20% 时组合也跌 20%。")
print("没有为压力情景指定概率，不将其伪装成估计分布；全部断言通过。")
