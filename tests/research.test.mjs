import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

const source = new URL('../docs/.vitepress/theme/activities/research.mjs', import.meta.url);
const { activities } = existsSync(source) ? await import(source) : { activities: {} };

function evaluate(day, changes = {}) {
  const activity = activities[day];
  assert.ok(activity, `${day} 实验尚未实现`);
  const defaults = Object.fromEntries(activity.controls.map(control => [control.key, control.value]));
  const result = activity.evaluate({ ...defaults, ...changes });
  return Object.fromEntries(result.metrics.map(metric => [metric.label, metric.value]));
}

function near(actual, expected, tolerance = 1e-8) {
  assert.equal(typeof actual, 'number');
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} 应接近 ${expected}`);
}

test('十课均有可操作实验、三题及全边界有限输出', () => {
  assert.equal(Object.keys(activities).length, 10);
  for (let day = 11; day <= 20; day += 1) {
    const activity = activities[`day${day}`];
    assert.ok(activity);
    assert.ok(activity.title && activity.question && activity.takeaway);
    assert.ok(activity.controls.length > 0);
    assert.equal(activity.quiz.length, 3);
    for (const quiz of activity.quiz) {
      assert.ok(quiz.question && quiz.explanation);
      assert.ok(quiz.options.length >= 3 && quiz.options.length <= 4);
      assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    }
    const controls = activity.controls;
    for (const control of controls) {
      assert.ok([control.min, control.max, control.step, control.value].every(Number.isFinite));
      assert.ok(control.min < control.max && control.step > 0);
      assert.ok(control.value >= control.min && control.value <= control.max);
      assert.equal(typeof control.unit, 'string');
    }
    // 遍历所有控制项最小/最大值组合，捕获独立滑块组合形成的零分母。
    for (let mask = 0; mask < 2 ** controls.length; mask += 1) {
      const values = Object.fromEntries(controls.map((control, i) => [control.key, mask & (1 << i) ? control.max : control.min]));
      const result = activity.evaluate(values);
      assert.ok(result.explanation);
      assert.ok(result.metrics.length > 0);
      for (const metric of result.metrics) {
        assert.ok(typeof metric.value === 'string' || Number.isFinite(metric.value), `${day}: ${metric.label}`);
      }
      for (const point of result.chart ?? []) assert.ok(Number.isFinite(point.value));
    }
  }
});

test('Day11：14 次成功、6 次失败得到 70% 和 Wilson 区间', () => {
  const result = evaluate('day11');
  assert.equal(result['独立样本数'], 20);
  near(result['样本成功率'], 70);
  near(result['95% 区间下界'], 48.10232238, 1e-6);
  near(result['95% 区间上界'], 85.45247260, 1e-6);
});

test('Day11：全成功仍有不确定性，零样本不伪造比例', () => {
  const allSuccess = evaluate('day11', { successes: 20, failures: 0 });
  near(allSuccess['95% 区间下界'], 83.88698745, 1e-6);
  near(allSuccess['95% 区间上界'], 100);
  const empty = evaluate('day11', { successes: 0, failures: 0 });
  assert.equal(empty['独立样本数'], 0);
  assert.equal(typeof empty['样本成功率'], 'string');
  assert.equal(typeof empty['95% 区间下界'], 'string');
});

test('Day11：同为 70% 时，更多独立样本缩窄区间', () => {
  const small = evaluate('day11');
  const large = evaluate('day11', { successes: 140, failures: 60 });
  assert.equal(large['样本成功率'], 70);
  assert.ok(large['95% 区间上界'] - large['95% 区间下界'] < small['95% 区间上界'] - small['95% 区间下界']);
});

test('Day12：冻结回归在保留点 (4,4) 输给均值基线', () => {
  const result = evaluate('day12');
  near(result['回归预测'], 6.333333333333333);
  near(result['均值基线预测'], 3.333333333333333);
  near(result['回归保留平方误差'], 5.444444444444445);
  near(result['基线保留平方误差'], 0.4444444444444444);
  near(result['回归训练 MSE'], 0.0555555555555556);
});

test('Day12：揭晓值变化不能重拟合模型，排序可以反转', () => {
  const result = evaluate('day12', { actual: 7 });
  near(result['回归预测'], 6.333333333333333);
  near(result['回归保留平方误差'], 0.4444444444444444);
  near(result['基线保留平方误差'], 13.444444444444445);
});

test('Day13：同为全对，60% 与 90% 的 Brier 分数不同', () => {
  const moderate = evaluate('day13');
  near(moderate['Brier 分数'], 0.16);
  assert.equal(moderate['分类准确率'], 100);
  const confident = evaluate('day13', { confidence: 90, thirdProbability: 10 });
  near(confident['Brier 分数'], 0.01);
  assert.equal(confident['分类准确率'], 100);
});

test('Day13：自信犯错计平方惩罚，50% 阈值按发生分类', () => {
  const mistaken = evaluate('day13', { confidence: 90, thirdProbability: 90 });
  near(mistaken['Brier 分数'], 0.21);
  assert.equal(mistaken['分类准确率'], 75);
  near(mistaken['第三个事件损失'], 0.81);
  const tie = evaluate('day13', { confidence: 50, thirdProbability: 50 });
  near(tie['Brier 分数'], 0.25);
  assert.equal(tie['分类准确率'], 50);
});

test('Day14：完整配对改善 0.10，删去第六项产生 0.142 的表面改善', () => {
  const full = evaluate('day14');
  near(full['展示样本 Brier'], 0.15);
  near(full['展示平均改善'], 0.10);
  assert.equal(full['展示事件数'], 6);
  const dropped = evaluate('day14', { dropLast: 1 });
  near(dropped['展示样本 Brier'], 0.108);
  near(dropped['展示平均改善'], 0.142);
  near(dropped['完整样本平均改善'], 0.10);
  assert.equal(dropped['展示事件数'], 5);
});

test('Day14：第六项预测为零时，删样会丢掉一个完全正确事件', () => {
  const result = evaluate('day14', { lastProbability: 0, dropLast: 1 });
  near(result['完整样本平均改善'], 0.16);
  near(result['展示平均改善'], 0.142);
});

test('Day15：互补两腿扣三笔成本后只余 0.01 元', () => {
  const result = evaluate('day15');
  near(result['组合总成本'], 0.99);
  near(result['最差状态净额'], 0.01);
  near(result['最好状态净额'], 0.01);
  near(evaluate('day15', { secondPrice: 52 })['最差状态净额'], -0.01);
});

test('Day15：跨规则合约即便总买价 0.93 元，也存在零支付状态', () => {
  const result = evaluate('day15', { sameContract: 0, secondPrice: 47, feeEach: 0, settlementCost: 0 });
  near(result['组合总成本'], 0.93);
  near(result['最差状态净额'], -0.93);
  near(result['最好状态净额'], 1.07);
});

test('Day16：10:04 只能见初版 12，修订发布前不能见 9', () => {
  assert.equal(evaluate('day16')['可用指标值'], 12);
  assert.equal(typeof evaluate('day16', { decisionMinute: 1 })['可用指标值'], 'string');
  assert.equal(evaluate('day16', { decisionMinute: 9 })['可用指标值'], 9);
  assert.equal(evaluate('day16', { decisionMinute: 6, revisionReceived: 0 })['可用指标值'], 12);
});

test('Day16：可得时刻包含处理延迟，恰好完成时可见', () => {
  assert.equal(evaluate('day16', { decisionMinute: 9, revisionReceived: 12 })['可用指标值'], 12);
  assert.equal(evaluate('day16', { decisionMinute: 9, processDelay: 2 })['可用指标值'], 12);
  assert.equal(evaluate('day16', { decisionMinute: 10, processDelay: 2 })['可用指标值'], 9);
  assert.equal(evaluate('day16', { decisionMinute: 3 })['可用指标值'], 12);
});

test('Day17：第六天标签可得与前置间隔分别筛选训练事件', () => {
  assert.equal(evaluate('day17')['训练事件'], 'A、C、D');
  assert.equal(evaluate('day17', { gap: 2 })['训练事件'], 'A、C');
  assert.equal(evaluate('day17', { fitTime: 10 })['训练事件'], 'A、B、C、D、E');
});

test('Day17：拟合前严格可得，等时标签和未来预测都排除', () => {
  assert.equal(evaluate('day17', { labelB: 6 })['训练事件'], 'A、C、D');
  assert.equal(evaluate('day17', { labelB: 5.5 })['训练事件'], 'A、B、C、D');
  assert.equal(evaluate('day17', { fitTime: 3 })['训练事件数'], 0);
});

test('Day18：100 份限价 62 分仅成交 70 份，来回损失 2.30 元', () => {
  const result = evaluate('day18');
  assert.equal(result['买入成交量'], 70);
  assert.equal(result['取消数量'], 30);
  near(result['买入金额'], 42.8);
  near(result['买入均价'], 0.6114285714285714);
  near(result['即时卖出收入'], 40.5);
  near(result['往返毛损益'], -2.3);
});

test('Day18：限价不够与零订单均为零成交，没有零价成交假象', () => {
  for (const changes of [{ limit: 59 }, { requested: 0 }]) {
    const result = evaluate('day18', changes);
    assert.equal(result['买入成交量'], 0);
    assert.equal(result['买入金额'], 0);
    assert.equal(typeof result['买入均价'], 'string');
    assert.equal(result['往返毛损益'], 0);
  }
});

test('Day18：小单只吃首档，大单按各档价格加权', () => {
  const small = evaluate('day18', { requested: 20 });
  near(small['买入金额'], 12);
  near(small['往返毛损益'], -0.4);
  const large = evaluate('day18', { limit: 65 });
  assert.equal(large['买入成交量'], 100);
  near(large['买入金额'], 62.3);
  near(large['即时卖出收入'], 57.6);
});

test('Day19：部分卖出账本同时对齐现金、成本与损益', () => {
  const result = evaluate('day19');
  near(result['可用现金'], 66.6);
  assert.equal(result['剩余持仓'], 60);
  near(result['剩余成本基础'], 36.6);
  near(result['已实现损益'], 3.2);
  near(result['未实现损益'], 2.4);
  near(result['总权益'], 105.6);
  near(result['总损益'], 5.6);
});

test('Day19：改标记价只改账面价值，不增加可用现金', () => {
  const result = evaluate('day19', { mark: 50 });
  near(result['可用现金'], 66.6);
  near(result['未实现损益'], -6.6);
  near(result['总权益'], 96.6);
  near(result['总损益'], -3.4);
});

test('Day19：零卖出不收卖出费，全部卖出消除未实现部分', () => {
  const held = evaluate('day19', { sold: 0, mark: 60 });
  near(held['可用现金'], 39);
  near(held['已实现损益'], 0);
  near(held['总损益'], -1);
  const closed = evaluate('day19', { sold: 100 });
  assert.equal(closed['剩余持仓'], 0);
  near(closed['剩余成本基础'], 0);
  near(closed['未实现损益'], 0);
  near(closed['总损益'], 8);
});

test('Day19：两种结算标记与每个整份卖出数量均满足损益恒等式', () => {
  near(evaluate('day19', { mark: 100 })['总权益'], 126.6);
  near(evaluate('day19', { mark: 0 })['总权益'], 66.6);
  for (let sold = 0; sold <= 100; sold += 1) {
    const result = evaluate('day19', { sold });
    near(result['总损益'], result['已实现损益'] + result['未实现损益']);
    near(result['总权益'] - 100, result['总损益']);
    assert.ok(result['可用现金'] >= 0);
  }
});

test('Day20：20 次独立 5% 检验至少一次误报概率约 64.15%', () => {
  const result = evaluate('day20');
  near(result['未校正家族误报率'], 64.15140775914578);
  near(result['校正后单次阈值'], 0.25);
  near(result['校正后家族误报率'], 4.883012474683423);
  near(result['未校正误报次数期望'], 1);
});

test('Day20：零次、一次及确定性阈值都保持概率边界', () => {
  const none = evaluate('day20', { trials: 0 });
  near(none['未校正家族误报率'], 0);
  assert.equal(typeof none['校正后单次阈值'], 'string');
  const single = evaluate('day20', { trials: 1 });
  near(single['未校正家族误报率'], 5);
  near(single['校正后单次阈值'], 5);
  near(single['校正后家族误报率'], 5);
  near(evaluate('day20', { alpha: 0 })['未校正家族误报率'], 0);
  near(evaluate('day20', { alpha: 100 })['未校正家族误报率'], 100);
});
