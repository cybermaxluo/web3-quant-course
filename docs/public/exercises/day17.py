"""Day 17：合成教学事件；演示时间、标签可得性与事件组隔离。"""


def training_rows(rows, fit_time, gap=0):
    return [row for row in rows
            if row["prediction_at"] < fit_time
            and row["prediction_at"] <= fit_time - gap
            and row["label_available_at"] < fit_time]


def groups_are_disjoint(train, validation):
    return not ({row["group"] for row in train} & {row["group"] for row in validation})


def main():
    rows = [
        {"id": name, "group": name, "prediction_at": prediction, "label_available_at": label}
        for name, prediction, label in [
            ("A", 1, 3), ("B", 2, 8), ("C", 4, 5),
            ("D", 5, 5.5), ("E", 6, 9), ("F", 8, 11),
        ]
    ]
    for fit_time, gap, expected in [(6, 0, ["A", "C", "D"]),
                                    (6, 2, ["A", "C"]),
                                    (10, 0, ["A", "B", "C", "D", "E"])]:
        selected = training_rows(rows, fit_time, gap)
        names = [row["id"] for row in selected]
        assert names == expected
        assert all(row["label_available_at"] < fit_time for row in selected)
        print(f"拟合时点={fit_time}，前置间隔={gap}：{','.join(names)}")

    train = [{"group": "same_event", "prediction_at": 1}]
    validation = [{"group": "same_event", "prediction_at": 2}]
    assert not groups_are_disjoint(train, validation)
    print("重复事件检查：训练与验证存在组交集，不满足新事件隔离。")
    print("前置间隔不是通用去泄漏开关；仍需逐字段核验可得时间。")


if __name__ == "__main__":
    main()
