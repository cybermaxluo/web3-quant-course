# 量化入门实验课

**30 天 Web3 与预测市场量化入门：先理解风险，再研究量化。**

作者：**[Max Luo](https://github.com/cybermaxluo)**（GitHub：@cybermaxluo）。[作者与开源许可](https://cybermaxluo.github.io/web3-quant-course/about.html)。

[在线学习](https://cybermaxluo.github.io/web3-quant-course/) · [学习路线](https://cybermaxluo.github.io/web3-quant-course/roadmap.html) · [体验预测市场实验](https://cybermaxluo.github.io/web3-quant-course/lessons/day08.html)

适合希望系统补齐金融、概率统计和回测基础的学习者。每天约 3—4 小时，先预测、调参数、看反馈，再手算、运行 Python、记录研究过程。无需交易账户或入金。

金融、公式或编程从零开始时，先读[零基础准备页](https://cybermaxluo.github.io/web3-quant-course/start.html)。[首次运行指南](https://cybermaxluo.github.io/web3-quant-course/resources.html#第一次运行-python)包括 macOS / Windows 操作、成功输出和改参示范；无需安装 Node.js 才能学习或运行 Python 实验。

- 30 篇完整课程，每课包含图解探索与自由参数实验。
- 90 道即时反馈选择题，以及 90 道开放题和参考答案。
- 26 个 Python 标准库实验、6 份研究记录模板。
- 中文全文搜索、明暗模式、手机阅读与本浏览器学习进度。

图解按概念采用不同操作：逐期画资金曲线、点击现金流折现、两张账对账、追溯信息来源、冻结后揭晓结果、逐档执行订单和检查参数矩阵。完成图解后，再用自由实验调整更多参数。

## 学习内容

| 阶段 | 主题 | 产物 |
| --- | --- | --- |
| Day 01—07 | 收益、现值、订单簿、成本、衍生品、Web3 机制 | 资金账与成本表 |
| Day 08—14 | 概率、贝叶斯、风险、抽样、回归、预测评分 | 概率卡与研究假设 |
| Day 15—21 | 结算规则、数据时点、划分、执行、记账与审计 | 冻结研究设计 |
| Day 22—30 | 前向日志、仓位、信息质量、压力测试与研究交付 | 可复核研究包 |

所有实验数字均为教学模拟，不代表现行费率、历史业绩或可交易机会。一个月的学习目标是入门研究能力，不是学完所有金融知识或证明策略盈利。

## 本地运行

需要 Node.js 22 或更新版本、npm；Python 实验需要 Python 3。

```sh
git clone https://github.com/cybermaxluo/web3-quant-course.git
cd "web3-quant-course"
npm ci
npm run dev
```

打开终端打印的地址，通常为 `http://127.0.0.1:5173/web3-quant-course/`。读者直接访问在线课程即可；以上步骤仅用于本地维护。

```sh
npm run check
npm run build
npm run preview
python3 "docs/public/exercises/day08.py"
```

`npm run check` 执行计算与存储测试、课程完整性检查以及全部 Python 实验。浏览器测试使用 Playwright，首次运行前执行 `npx playwright install chromium`，随后运行 `npm run test:browser`。

还会运行按课文改参数的 Python 回归，检查零期望、零成交、区间宽度与资金假设。维护者可用 `COURSE_BASE_URL="https://cybermaxluo.github.io/web3-quant-course/" npm run test:browser` 复核线上已部署版本；默认仍测试本地构建。

构建结果在 `docs/.vitepress/dist/`。站点部署到 GitHub Pages 的 `/web3-quant-course/` 子路径；改仓库名或自定义域名时，修改 `docs/.vitepress/config.mts` 的 `base` 与对应链接。

## 项目结构

```text
docs/lessons/                    30 课 Markdown 正文
docs/.vitepress/theme/activities/ 纯函数实验模型与测验数据
docs/.vitepress/theme/components/ 共用 Vue 交互组件
docs/public/exercises/           Python 标准库练习
docs/public/templates/           研究模板
tests/                          模型、状态和浏览器测试
scripts/                        课程校验与许可收集
```

自由实验参数、答题与完成记录保存在浏览器 localStorage，未发送到服务器。图解探索步骤不保存，重新进入课程会从头开始。存储不可用时仍可学习。跨设备同步与交易执行不在当前功能范围内。

## 贡献与许可

欢迎通过 Issue 和 PR 纠正计算、改进教学或补充可复算案例。请读 [贡献指南](CONTRIBUTING.md) 和 [审查记录](REVIEW.md)。

完整顺序实作见[模拟学员30课报告](LEARNER_WALKTHROUGH.md)和[逐课作业及复算包](examples/learner-run/README.md)。这是模型模拟实作，不是真人试教或真实交易业绩；建议先独立练习再看作业。

- 原创程序代码：[MIT](LICENSE)。
- 原创课程文字、题目与模板文字：[CC BY 4.0](LICENSE-CONTENT.md)。
- 第三方依赖和字体：[许可说明](THIRD_PARTY_NOTICES.md)。

基于 VitePress + Vue 构建，教学组织参考了 Datawhale easy-vibe 与 explorable explanations 的实践；未复制其课程正文或技能文件，也不表示这些项目的背书。
