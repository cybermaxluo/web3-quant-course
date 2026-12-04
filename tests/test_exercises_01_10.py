"""在内存中按课文改参数并更新手算预期；不改写下载脚本。"""

import contextlib
import io
from pathlib import Path
import unittest


EXERCISES = Path(__file__).resolve().parents[1] / "docs" / "public" / "exercises"


class ExerciseParameterTests(unittest.TestCase):
    def run_exercise(self, day, replacements=()):
        path = EXERCISES / f"day{day:02}.py"
        source = path.read_text(encoding="utf-8")
        for old, new in replacements:
            self.assertIn(old, source, f"Day{day:02} 的改参位置不存在：{old}")
            source = source.replace(old, new, 1)
        output = io.StringIO()
        namespace = {"__name__": "__main__"}
        with contextlib.redirect_stdout(output):
            exec(compile(source, str(path), "exec"), namespace)
        return namespace, output.getvalue()

    def test_all_ten_default_exercises_run_with_their_checks(self):
        for day in range(1, 11):
            with self.subTest(day=day):
                _, output = self.run_exercise(day)
                self.assertIn("断言通过", output)

    def test_day02_reduced_final_payment_updates_zero_rate_total(self):
        values, output = self.run_exercise(2, [
            ("bond = [(1, 50), (2, 1050)]", "bond = [(1, 50), (2, 1000)]"),
            ("isclose(pv_first, 1000,", "isclose(pv_first, 954.6485260770975,"),
            ("isclose(pv_second, 913.2231404958677,", "isclose(pv_second, 871.9008264462809,"),
            ("present_value(bond, 0), 1100", "present_value(bond, 0), 1050"),
        ])
        self.assertAlmostEqual(values["pv_first"], 954.6485260770975)
        self.assertAlmostEqual(values["pv_second"], 871.9008264462809)
        self.assertIn("现金流总和 1050 U", output)

    def test_day02_zero_rate_output_uses_the_changed_rate(self):
        values, output = self.run_exercise(2, [
            ("rate_first = 0.05", "rate_first = 0"),
            ("isclose(pv_first, 1000,", "isclose(pv_first, 1100,"),
        ])
        self.assertEqual(values["pv_first"], 1100)
        self.assertIn("折现率 0%：债券现值 1100.000 U", output)

    def test_day03_request_changes_keep_counts_costs_and_output_aligned(self):
        for request, filled, remaining, spent, average in [
            (50, 50, 0, 25, 0.5),
            (250, 250, 0, 126.5, 0.506),
            (700, 600, 100, 311, 0.5183333333333333),
        ]:
            with self.subTest(request=request):
                values, output = self.run_exercise(3, [
                    ("requested = 400", f"requested = {request}"),
                    ("filled == 400 and remaining == 0", f"filled == {filled} and remaining == {remaining}"),
                    ("isclose(spent, 205) and isclose(average, 0.5125)",
                     f"isclose(spent, {spent}) and isclose(average, {average})"),
                ])
                self.assertEqual((values["filled"], values["remaining"]), (filled, remaining))
                self.assertAlmostEqual(values["spent"], spent)
                first_line = output.splitlines()[0]
                self.assertIn(f"需求 {request} 份", first_line)
                self.assertIn(f"成交 {filled} 份", first_line)
                self.assertIn(f"未成交 {remaining} 份", first_line)
                self.assertIn(f"支出 {spent:.2f} U", first_line)

    def test_day05_changed_future_price_does_not_print_old_scenario(self):
        values, output = self.run_exercise(5, [
            ("first = hedged_pnl(2, 100, 104, 120, 121)",
             "first = hedged_pnl(2, 100, 104, 120, 125)"),
            ("first == (40, -34, 6)", "first == (40, -42, -2)"),
        ])
        self.assertEqual(values["first"], (40, -42, -2))
        self.assertNotIn("期货 121", output)
        self.assertIn("第一种情景：现货 40 U，空头 -42 U，合计 -2 U", output)

    def test_day08_break_even_probability_does_not_fail_float_identity(self):
        values, output = self.run_exercise(8, [
            ("probability = 0.56", "probability = 0.53"),
            ("isclose(expected_profit, 3,", "isclose(expected_profit, 0,"),
        ])
        self.assertAlmostEqual(values["expected_profit"], 0)
        self.assertIn("期望净利润 0.00 U", output)

    def test_day08_break_even_output_does_not_report_negative_zero(self):
        _, output = self.run_exercise(8, [
            ("price = 0.52", "price = 0.55"),
            ("isclose(initial_cost, 53)", "isclose(initial_cost, 56)"),
            ("isclose(win_profit, 47) and isclose(lose_profit, -53)",
             "isclose(win_profit, 44) and isclose(lose_profit, -56)"),
            ("isclose(expected_profit, 3,", "isclose(expected_profit, 0,"),
            ("[(0.50, -3), (0.53, 0), (0.56, 3)]", "[(0.50, -6), (0.53, -3), (0.56, 0)]"),
        ])
        self.assertNotIn("-0.00", output)

    def test_day08_break_even_price_keeps_zero_checks_and_sensitivity_cases(self):
        values, output = self.run_exercise(8, [
            ("price = 0.52", "price = 0.55"),
            ("isclose(initial_cost, 53)", "isclose(initial_cost, 56)"),
            ("isclose(win_profit, 47) and isclose(lose_profit, -53)",
             "isclose(win_profit, 44) and isclose(lose_profit, -56)"),
            ("isclose(expected_profit, 3,", "isclose(expected_profit, 0,"),
            ("[(0.50, -3), (0.53, 0), (0.56, 3)]", "[(0.50, -6), (0.53, -3), (0.56, 0)]"),
        ])
        self.assertAlmostEqual(values["initial_cost"], 56)
        self.assertAlmostEqual(values["win_profit"], 44)
        self.assertAlmostEqual(values["lose_profit"], -56)
        self.assertAlmostEqual(values["expected_profit"], 0)
        self.assertIn("成功利润 44.00 U；失败利润 -56.00 U", output)
        self.assertIn("期望净利润 0.00 U", output)

    def test_day08_wrong_hand_calculation_still_fails(self):
        path = EXERCISES / "day08.py"
        source = path.read_text(encoding="utf-8")
        self.assertIn("isclose(expected_profit, 3,", source)
        source = source.replace("isclose(expected_profit, 3,", "isclose(expected_profit, 30,", 1)
        with self.assertRaises(AssertionError):
            exec(compile(source, str(path), "exec"), {})


if __name__ == "__main__":
    unittest.main()
