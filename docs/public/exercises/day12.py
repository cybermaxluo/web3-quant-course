"""Day 12：合成教学数据；演示均值基线与一元回归，无真实行情。"""

from math import isclose
from statistics import mean


def fit_line(xs, ys):
    if len(xs) != len(ys) or len(xs) < 2:
        raise ValueError("至少需要两组一一对应的观测")
    x_bar, y_bar = mean(xs), mean(ys)
    denominator = sum((x - x_bar) ** 2 for x in xs)
    if denominator == 0:
        raise ValueError("输入全部相同，无法识别斜率")
    slope = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys)) / denominator
    return y_bar - slope * x_bar, slope


def mse(predictions, outcomes):
    if len(predictions) != len(outcomes) or not predictions:
        raise ValueError("预测和结果必须非空且等长")
    return mean((p - y) ** 2 for p, y in zip(predictions, outcomes))


def main():
    xs, ys = [1, 2, 3], [2, 3, 5]
    intercept, slope = fit_line(xs, ys)
    baseline = mean(ys)
    train_line = mse([intercept + slope * x for x in xs], ys)
    train_mean = mse([baseline] * len(ys), ys)
    holdout_x, holdout_y = 4, 4
    holdout_line = (intercept + slope * holdout_x - holdout_y) ** 2
    holdout_mean = (baseline - holdout_y) ** 2
    assert isclose(intercept, 1 / 3)
    assert isclose(slope, 1.5)
    assert isclose(train_line, 1 / 18)
    assert isclose(train_mean, 14 / 9)
    assert isclose(holdout_line, 49 / 9)
    assert isclose(holdout_mean, 4 / 9)
    probability_baseline = mean([1, 0, 1, 1, 0])
    assert isclose(probability_baseline, 0.6)
    print(f"直线：y = {intercept:.4f} + {slope:.4f} x")
    print(f"训练 MSE：回归 {train_line:.4f}；均值基线 {train_mean:.4f}")
    print(f"单条保留误差：回归 {holdout_line:.4f}；均值基线 {holdout_mean:.4f}")
    print(f"二元概率基线：{probability_baseline:.2f}")
    print("一条保留记录只用于演示，不足以稳定排序模型。")


if __name__ == "__main__":
    main()
