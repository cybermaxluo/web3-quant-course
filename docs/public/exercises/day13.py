"""Day 13：合成教学数据；演示 Brier、校准和价格比较。"""

from math import isclose
from statistics import mean


def brier(predictions, outcomes):
    if len(predictions) != len(outcomes) or not predictions:
        raise ValueError("预测和结果必须非空且等长")
    if any(not 0 <= p <= 1 for p in predictions) or any(y not in (0, 1) for y in outcomes):
        raise ValueError("概率必须在零到一之间，结果必须为零或一")
    return mean((p - y) ** 2 for p, y in zip(predictions, outcomes))


def main():
    outcomes = [1, 1, 0, 0]
    models = {
        "甲": [0.6, 0.6, 0.4, 0.4],
        "乙": [0.9, 0.9, 0.9, 0.1],
        "丙": [0.9, 0.9, 0.1, 0.1],
        "0.5 基线": [0.5] * 4,
    }
    expected = {"甲": 0.16, "乙": 0.21, "丙": 0.01, "0.5 基线": 0.25}
    for name, predictions in models.items():
        score = brier(predictions, outcomes)
        accuracy = mean((p >= 0.5) == y for p, y in zip(predictions, outcomes))
        assert isclose(score, expected[name])
        print(f"{name}：Brier={score:.2f}；准确率={accuracy:.2f}")

    calibration_groups = [(0.2, [1] * 2 + [0] * 8), (0.8, [1] * 8 + [0] * 2)]
    for probability, labels in calibration_groups:
        observed = mean(labels)
        assert isclose(probability, observed)
        print(f"校准组：n={len(labels)}，平均预测={probability:.1f}，发生率={observed:.1f}")
    p, q, c = 0.80, 0.90, 0.02
    expected_profit = p - q - c
    assert isclose(expected_profit, -0.12)
    print(f"p={p:.2f}，q={q:.2f}，c={c:.2f}：单份期望净收益={expected_profit:.2f}")
    print("校准组由人工刻意构造；不可视为真实验证。")


if __name__ == "__main__":
    main()
