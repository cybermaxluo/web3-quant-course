"""Day 11：合成教学数据；仅解释抽样区间，无真实预测业绩。"""

from math import isclose, sqrt
from random import Random


def wilson(k, n, z=1.96):
    if n <= 0 or not 0 <= k <= n:
        raise ValueError("要求 n > 0 且 0 <= k <= n")
    p = k / n
    denominator = 1 + z * z / n
    center = (p + z * z / (2 * n)) / denominator
    half = z / denominator * sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return center - half, center + half


def main():
    low20, high20 = wilson(14, 20)
    low200, high200 = wilson(140, 200)
    assert isclose(low20, 0.4810232238, abs_tol=1e-8)
    assert isclose(high20, 0.8545247260, abs_tol=1e-8)
    assert high200 - low200 < high20 - low20
    assert low20 < 0.60 < high20
    all_success = wilson(20, 20)
    assert all_success[0] < 1
    assert isclose(all_success[1], 1)
    print(f"14/20 Wilson 区间：[{low20:.4f}, {high20:.4f}]")
    print(f"140/200 Wilson 区间：[{low200:.4f}, {high200:.4f}]")
    print(f"20/20 Wilson 区间：[{all_success[0]:.4f}, {all_success[1]:.4f}]")

    rng = Random(20261211)
    true_p, batch_size, repetitions = 0.60, 20, 10000
    covered = 0
    total_width = 0.0
    for _ in range(repetitions):
        k = sum(rng.random() < true_p for _ in range(batch_size))
        low, high = wilson(k, batch_size)
        covered += low <= true_p <= high
        total_width += high - low
    print(f"每批样本数：{batch_size}；平均区间宽度：{total_width / repetitions:.4f}")
    print(f"固定种子；{repetitions} 批模拟覆盖率：{covered / repetitions:.4f}")
    print("覆盖率针对构造程序；不是固定参数的事后概率。")


if __name__ == "__main__":
    main()
