---
title: 资料来源与使用边界
---

# 资料来源与使用边界

本课程的正文、案例、实验与题目为原创教学内容。下列资料用于核对定义与机制，未将其整章复制到课程。外部资料有各自许可；引用链接不表示对方为本课程背书。

平台规则复核日期：**2026-12-04**。课程中的固定费用、价格和概率都是教学设定；研究实际产品时，应重新保存当时的规则版本。

## 金融与统计基础

| 原始资料 | 对应课程 | 建议阅读方式 |
| --- | --- | --- |
| [MIT Finance Theory I](https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/) | Day 01—06、30 | 按现值、风险和衍生品主题查阅 |
| [MIT Probability](https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/) | Day 08—11 | 事件、条件概率、随机变量与推断 |
| [An Introduction to Statistical Learning](https://www.statlearning.com/) | Day 11—14 | 理解基线、回归、验证和过拟合 |
| [Forecasting: Principles and Practice，第 5 章](https://otexts.com/fpp3/toolbox.html) | Day 12—30 | 评价方法、简单基线和时间验证 |
| [The Probability of Backtest Overfitting](https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf) | Day 20、26、28、30 | 理解试验选择为何会夸大回测表现 |

## Web3 与预测市场机制

| 官方资料 | 用于核对 | 本课如何简化 |
| --- | --- | --- |
| [Polymarket：Prices & Orderbook](https://docs.polymarket.com/concepts/prices-orderbook) | 展示价、买卖报价、订单簿与部分成交 | 用固定盘口重算成交量与成本 |
| [Polymarket：Fees](https://docs.polymarket.com/trading/fees) | 费用随市场和条件变化 | 使用每份固定费用演示记账，不代入平台费率 |
| [Polymarket：Resolution](https://docs.polymarket.com/concepts/resolution) | 结算流程、认定来源与支付 | 理想二元模型只包含两个明确支付结果 |
| [Hyperliquid：Funding](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/funding) | 资金费计算与支付机制 | 用固定名义本金与费率作教学算例 |
| [Uniswap V2：Understanding Returns](https://developers.uniswap.org/docs/protocols/v2/concepts/understanding-returns) | 恒定乘积流动性模型与持币比较 | 忽略费用，限定两资产等值池，不套用集中流动性 |
| [Kalshi：Demo Environment](https://docs.kalshi.com/getting_started/demo_env) | 模拟环境与生产环境的区别 | 本课程不连接平台；本地实验无账号需求 |

官方订单簿文档区分展示价格和实际可成交报价。费用文档也有市场和角色条件。因此课程始终区分市场参考概率、可成交价格与额外成本；不能把“价格约等于概率”当作无条件恒等式。

## 网站与教学方法

网站采用 [VitePress](https://vitepress.dev/) 与 [Vue](https://vuejs.org/)。沿用 C 版样章的结构，交互方式为“提出问题—改变参数—观察反馈—解释边界—复盘”。教学组织参考 [Datawhale easy-vibe](https://github.com/datawhalechina/easy-vibe) 与 [explorable-skills](https://github.com/gmchande/explorable-skills) 的公开实践；本仓库不包含其技能原文、课程正文或组件副本。

框架、依赖和 Inter 字体的版权信息随站点分发：<ResourceLink path="/licenses/THIRD_PARTY_NOTICES.txt" text="下载第三方许可全文" />。

## 看到过时或错误信息时

请在 [GitHub Issues](https://github.com/cybermaxluo/web3-quant-course/issues) 附课号、具体表述、原始来源与日期。先纠正定义和条件，再修改算例，避免只换数字却保留失效假设。
