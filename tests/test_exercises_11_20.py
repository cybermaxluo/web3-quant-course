"""验证课文要求读者观察的离线实验结果。"""

from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
import re
import unittest


DAY11 = Path(__file__).resolve().parents[1] / "docs/public/exercises/day11.py"


class Day11IntervalExperimentTests(unittest.TestCase):
    def test_more_samples_report_narrower_mean_intervals(self):
        # 缺少宽度输出、沿用固定样本数或把覆盖率当宽度，都会破坏这个实验。
        widths = {}
        for batch_size, expected_width in [(20, 0.386), (80, 0.209)]:
            with self.subTest(batch_size=batch_size):
                source = DAY11.read_text().replace(
                    "0.60, 20, 10000", f"0.60, {batch_size}, 10000"
                )
                output = StringIO()
                with redirect_stdout(output):
                    exec(compile(source, str(DAY11), "exec"), {"__name__": "__main__"})
                summary = re.search(
                    r"每批样本数：\s*(\d+)；平均区间宽度：\s*([0-9.]+)",
                    output.getvalue(),
                )
                self.assertIsNotNone(summary, "实验应输出实际样本数与平均区间宽度")
                self.assertEqual(int(summary[1]), batch_size)
                widths[batch_size] = float(summary[2])
                # 独立复算的合理范围；允许有限模拟波动，不锁定随机覆盖率。
                self.assertAlmostEqual(widths[batch_size], expected_width, delta=0.003)
        if len(widths) == 2:
            self.assertLess(widths[80], widths[20])


class Day18ExecutionExerciseTests(unittest.TestCase):
    def test_assigned_scenarios_keep_leftover_inventory_and_zero_average(self):
        path = DAY11.with_name("day18.py")
        original = path.read_text()
        for requested, limit, expected, average in [
            (100, 0.59, (0, 100, 0, 0, 70), "无成交"),
            (20, 0.62, (20, 0, 12, 11.6, 50), "0.60000"),
            (100, 0.65, (100, 0, 62.3, 57.6, 0), "0.62300"),
        ]:
            with self.subTest(requested=requested, limit=limit):
                self.assertIn("requested, buy_limit = 100, 0.62", original)
                source = original.replace("requested, buy_limit = 100, 0.62",
                                          f"requested, buy_limit = {requested}, {limit}")
                source = source.replace("expected = (70, 30, 42.80, 40.50, 0)",
                                        f"expected = {expected!r}")
                output = StringIO()
                with redirect_stdout(output):
                    exec(compile(source, str(path), "exec"), {"__name__": "__main__"})
                text = output.getvalue()
                self.assertIn(f"买入成交={expected[0]}，未成交取消={expected[1]}", text)
                self.assertIn(f"均价={average}", text)
                self.assertIn(f"剩余盘口再买成交={expected[4]}", text)
                self.assertIn(f"未计费用损益={expected[3]-expected[2]:.2f}", text)


if __name__ == "__main__":
    unittest.main()
