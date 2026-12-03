"""教学模拟：前向日志评分。纯标准库、无网络、无账号、无文件写出。"""

from collections import Counter
from math import isclose


records = [
    {"id": "E1", "p": 0.70, "p_market": 0.60, "y": 1, "state": "已结算"},
    {"id": "E2", "p": 0.40, "p_market": 0.50, "y": 0, "state": "已结算"},
    {"id": "E3", "p": 0.60, "p_market": 0.55, "y": 1, "state": "已结算"},
    {"id": "E4", "p": 0.30, "p_market": 0.35, "y": 0, "state": "已结算"},
    {"id": "E5", "p": 0.65, "p_market": 0.60, "y": None, "state": "待结算"},
    {"id": "E6", "p": 0.55, "p_market": None, "y": 1, "state": "缺基线"},
    {"id": "E7", "p": 0.80, "p_market": 0.50, "y": 1, "state": "未来信息无效"},
]
valid = [r for r in records if r["state"] == "已结算"]
assert len(valid) == 4
assert all(0 <= r["p"] <= 1 and 0 <= r["p_market"] <= 1 for r in valid)
model = sum((r["p"] - r["y"]) ** 2 for r in valid) / len(valid)
market = sum((r["p_market"] - r["y"]) ** 2 for r in valid) / len(valid)
assert isclose(model, 0.125)
assert isclose(market, 0.18375)
assert isclose(model - market, -0.05875)
print("教学模拟，不代表真实预测或盈利证据")
print("状态计数:", dict(Counter(r["state"] for r in records)))
print(f"有效配对: {len(valid)}/{len(records)}")
print(f"模型Brier={model:.5f}; 市场Brier={market:.5f}; 配对差={model-market:.5f}")
print("E5未知结果没有填0；E6和E7未混入主要评分。")
