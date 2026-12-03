"""Day 14：合成教学数据；演示配对改善与事后删样偏差。"""

from math import isclose
from statistics import mean


def main():
    outcomes = [1, 0, 1, 0, 1, 0]
    probabilities = [0.7, 0.4, 0.6, 0.3, 0.8, 0.6]
    losses = [(p - y) ** 2 for p, y in zip(probabilities, outcomes)]
    baseline_losses = [(0.5 - y) ** 2 for y in outcomes]
    improvements = [base - loss for base, loss in zip(baseline_losses, losses)]
    assert isclose(mean(losses), 0.15)
    assert isclose(mean(improvements), 0.10)
    assert sum(value > 0 for value in improvements) == 5
    selected_losses = losses[:-1]
    selected_improvements = improvements[:-1]
    assert isclose(mean(selected_losses), 0.108)
    assert isclose(mean(selected_improvements), 0.142)
    print("逐事件改善：", [round(value, 2) for value in improvements])
    print(f"完整样本：候选 Brier={mean(losses):.3f}，平均改善={mean(improvements):.3f}")
    print(f"事后删样演示：候选 Brier={mean(selected_losses):.3f}，平均改善={mean(selected_improvements):.3f}")
    print("删掉最差记录不是验证；六条样本只用于检查方法。")


if __name__ == "__main__":
    main()
