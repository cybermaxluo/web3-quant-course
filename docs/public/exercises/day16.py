"""Day 16：合成教学数据；演示时点正确查询，不读取外部数据。"""

from datetime import datetime


def at(clock):
    return datetime.fromisoformat(f"2026-12-03T{clock}:00+00:00")


def as_of(records, field, decision_time):
    visible = [
        row for row in records
        if row["field"] == field
        and row["event_time"] <= decision_time
        and max(row["published_at"], row["received_at"]) <= decision_time
    ]
    if not visible:
        return None
    # 先过滤可得性，再选该指标在当时可见的最新版本。
    return max(visible, key=lambda row: (row["published_at"], row["version"]))["value"]


def main():
    records = [
        {"field": "metric", "version": 1, "event_time": at("10:00"),
         "published_at": at("10:02"), "received_at": at("10:03"), "value": 12},
        {"field": "metric", "version": 2, "event_time": at("10:00"),
         "published_at": at("10:07"), "received_at": at("10:08"), "value": 9},
        {"field": "late_message", "version": 1, "event_time": at("10:03"),
         "published_at": at("10:05"), "received_at": at("10:10"), "value": 7},
    ]
    for clock, expected in [("10:01", None), ("10:04", 12), ("10:09", 9)]:
        value = as_of(records, "metric", at(clock))
        assert value == expected
        print(f"UTC {clock} 可见指标：{value}")
    assert as_of(records, "late_message", at("10:04")) is None
    delayed = [dict(row) for row in records]
    delayed[1]["received_at"] = at("10:12")
    assert as_of(delayed, "metric", at("10:09")) == 12
    print("第二版延迟收到至 10:12：10:09 仍只能使用 12。")


if __name__ == "__main__":
    main()
