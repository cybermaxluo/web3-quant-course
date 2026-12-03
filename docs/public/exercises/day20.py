"""Day 20：合成独立硬币策略；固定种子演示选择偏差，不写出文件。"""

import hashlib
import json
from math import isclose
from random import Random
from statistics import mean


def noisy_profit(rng, rounds):
    return sum(1 if rng.random() < 0.5 else -1 for _ in range(rounds))


def choose_and_test(rng, candidates, rounds):
    train = [noisy_profit(rng, rounds) for _ in range(candidates)]
    winner = max(range(candidates), key=train.__getitem__)
    # 训练选择完成后才生成独立测试数据；不能再次按测试结果挑选。
    test_profit = noisy_profit(rng, rounds)
    return winner, train[winner], test_profit


def main():
    false_positive = 1 - 0.95 ** 20
    assert isclose(false_positive, 0.6415140776, abs_tol=1e-10)
    print(f"二十次独立检验至少一次误报：{false_positive:.5f}")
    rng = Random(20261220)
    candidates, rounds = 100, 60
    winner, train_profit, test_profit = choose_and_test(rng, candidates, rounds)
    assert -rounds <= train_profit <= rounds
    assert -rounds <= test_profit <= rounds
    print(f"训练冠军编号={winner}，训练成绩={train_profit}，独立测试成绩={test_profit}")
    runs = [choose_and_test(rng, candidates, rounds) for _ in range(500)]
    print(f"500 轮平均训练冠军成绩={mean(row[1] for row in runs):.3f}，"
          f"平均独立测试成绩={mean(row[2] for row in runs):.3f}")
    configuration = {"seed": 20261220, "candidates": candidates, "rounds": rounds,
                     "data": "synthetic_fair_coins", "selection": "highest_train_sum"}
    canonical = json.dumps(configuration, sort_keys=True, separators=(",", ":"))
    fingerprint = hashlib.sha256(canonical.encode("utf-8")).hexdigest()
    assert len(fingerprint) == 64
    print("配置摘要：", canonical)
    print("SHA-256：", fingerprint)
    print("哈希只能标识内容，不能单独证明历史时间或数据真实性。")


if __name__ == "__main__":
    main()
