---
title: 参与贡献
---

# 一起改进课程

欢迎纠正计算、补充反例、改善解释、完善无障碍交互，或分享不含个人信息的学习反馈。

## 报告问题

在 [GitHub Issues](https://github.com/cybermaxluo/web3-quant-course/issues) 写明课号、段落、实验参数、观察到的结果、预期结果与依据。金融机制优先引用官方规则或原始研究；不要仅以另一个 AI 的答案作为证据。

## 修改课程

正文位于 `docs/lessons/dayNN.md`，每课的实验与选择题位于 `docs/.vitepress/theme/activities/`。实验计算是纯函数，界面由共享 Vue 组件渲染。代码贡献请同步补上能够发现错误的具体算例测试，保留单位和假设说明。

本地运行方式见 [GitHub README](https://github.com/cybermaxluo/web3-quant-course#readme)。提交 PR 前运行 `npm run check` 与 `npm run build`；更改交互时补充浏览器测试。课程改写应保留原先正确的定义、边界和来源。

## 版权与署名

原创程序代码采用 MIT，原创课程正文、题目说明与模板文字采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。贡献到相应部分，表示你有权提供该内容，并同意沿用该部分许可。转载需署名、链接许可并注明修改。

第三方框架和字体按其原许可使用；外部参考文章属于各自作者。本项目没有复制 Datawhale easy-vibe 或其他课程的正文；教学结构参考不表示对方参与或背书。

## 维护边界

本项目保持静态、无账号、无交易执行。平台费用、资格和结算规则会变化，引用页面需标明复核日期；发现过时信息欢迎提交勘误。不要提交密钥、账户资料、真实资金记录或未经许可的数据集。
