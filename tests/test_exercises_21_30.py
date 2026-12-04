"""按课程要求改参数和手算断言，检查离线脚本实际输出。"""

from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
import unittest


EXERCISES = Path(__file__).resolve().parents[1] / "docs" / "public" / "exercises"


class ExerciseParameterTests(unittest.TestCase):
    def test_day30_zero_quantity_does_not_display_a_loss(self):
        output = self.run_exercise(30, [
            ("0.01, 100, 0", "0.01, 0, 0"),
            ("expected_net, 4", "expected_net, 0"),
            ("realized_net, -56", "realized_net, 0"),
        ])
        self.assertIn("单笔已实现模拟净收益=0.00", output)
        self.assertNotIn("-0.00", output)

    def run_exercise(self, day, replacements=()):
        path = EXERCISES / f"day{day}.py"
        source = path.read_text(encoding="utf-8")
        # 模拟学员修改副本；保留全部断言，不写入课程文件。
        for old, new in replacements:
            self.assertEqual(source.count(old), 1, f"需要唯一定位练习输入或手算预期：{old}")
            source = source.replace(old, new, 1)
        output = StringIO()
        try:
            with redirect_stdout(output):
                exec(compile(source, str(path), "exec"), {})
        except Exception as error:
            self.fail(f"Day {day} 按手算更新后仍无法运行：{type(error).__name__}: {error}")
        return output.getvalue()

    def test_default_examples_remain_reproducible(self):
        for day, expected in [
            (25, "扣假设机会成本后期望=1.2384"),
            (26, "阈值=0.08: 数量=2, 总收益=5, 均值=2.50"),
            (27, "给定峰值占用=1068"),
        ]:
            with self.subTest(day=day):
                self.assertIn(expected, self.run_exercise(day))

    def test_day25_lower_probability_recomputes_net_after_opportunity_cost(self):
        output = self.run_exercise(25, [
            ("p = 0.60", "p = 0.50"),
            ('("基准", 0.55, 0.01, 4)', '("基准", 0.55, 0.01, -6)'),
            ('("费用加倍", 0.55, 0.02, 3)', '("费用加倍", 0.55, 0.02, -7)'),
            ('("延迟", 0.58, 0.01, 1)', '("延迟", 0.58, 0.01, -9)'),
            ('/ 100, 0.01, 1)', '/ 100, 0.01, -9)'),
            ('("联合恶化", 0.62, 0.02, -4)', '("联合恶化", 0.62, 0.02, -14)'),
        ])
        # 100×0.50−56−56×10%×180÷365，独立手算为 −8.7616。
        self.assertIn("扣假设机会成本后期望=-8.7616", output)

    def test_day25_quantity_change_recomputes_capital_and_probability_stress(self):
        output = self.run_exercise(25, [
            ("n = 100", "n = 200"),
            ('("基准", 0.55, 0.01, 4)', '("基准", 0.55, 0.01, 8)'),
            ('("费用加倍", 0.55, 0.02, 3)', '("费用加倍", 0.55, 0.02, 6)'),
            ('("延迟", 0.58, 0.01, 1)', '("延迟", 0.58, 0.01, 2)'),
            ('/ 100, 0.01, 1)', '/ 100, 0.01, 2)'),
            ('("联合恶化", 0.62, 0.02, -4)', '("联合恶化", 0.62, 0.02, -8)'),
            ("10080", "20160"),
            ("isclose(opportunity_cost, 2.761643835616438)", "isclose(opportunity_cost, 5.523287671232876)"),
            (", -6)", ", -12)"),
        ])
        # 固定教学均价下，支出112，占用20160资金日；概率降为0.50时亏损12。
        self.assertRegex(output, r"占用=20160(?:\.0+)?资金日")
        self.assertIn("扣假设机会成本后期望=2.4767", output)
        self.assertIn("p降至0.50时净期望=-12.00", output)

    def test_day26_empty_selection_reports_undefined_mean_and_continues(self):
        output = self.run_exercise(26, [
            ("0.10: (1, 1)", "0.12: (0, 0)"),
        ])
        self.assertIn("阈值=0.12: 数量=0, 总收益=0, 均值=不适用", output)
        self.assertIn("额外成本=3: 总净收益=-1", output)

    def test_day27_ten_opportunities_do_not_keep_a_twelve_position_peak(self):
        output = self.run_exercise(27, [
            ("opportunities = 40", "opportunities = 10"),
            ("assert trading_net == 160", "assert trading_net == 40"),
            ("assert trading_net - cash_cost == 50", "assert trading_net - cash_cost == -70"),
            ("assert trading_net - cash_cost - time_cost == -150", "assert trading_net - cash_cost - time_cost == -270"),
            ("assert capital_days == 24920", "assert capital_days == 6230"),
            ("isclose(average_capital, 830.6666666666666)", "isclose(average_capital, 207.66666666666666)"),
        ])
        self.assertIn("完整口径余额=-270", output)
        self.assertIn("峰值占用=尚未计算（需新的时间表）", output)
        self.assertIn("全部机会同时占用的上限=890", output)
        self.assertNotIn("峰值占用=1068", output)

    def test_day27_peak_cannot_be_lower_than_average_capital(self):
        output = self.run_exercise(27, [
            ("opportunities = 40", "opportunities = 60"),
            ("assert trading_net == 160", "assert trading_net == 240"),
            ("assert trading_net - cash_cost == 50", "assert trading_net - cash_cost == 130"),
            ("assert trading_net - cash_cost - time_cost == -150", "assert trading_net - cash_cost - time_cost == -70"),
            ("assert capital_days == 24920", "assert capital_days == 37380"),
            ("isclose(average_capital, 830.6666666666666)", "isclose(average_capital, 1246)"),
        ])
        self.assertIn("平均占用=1246.00", output)
        self.assertIn("峰值占用=尚未计算（需新的时间表）", output)
        self.assertIn("全部机会同时占用的上限=5340", output)
        self.assertNotIn("峰值占用=1068", output)


if __name__ == "__main__":
    unittest.main()
