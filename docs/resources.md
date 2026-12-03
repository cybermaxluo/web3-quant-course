---
title: 实验与模板
---

# 实验与模板

网页实验不需要安装。下面的 Python 文件用于在电脑上重算模型，全部使用标准库，不访问网络或交易接口。不需要下载整个网站，也不需要 Node.js。

## 第一次运行 Python

**1. 先确认环境。** macOS 打开“终端”，输入 `python3 --version`；Windows 打开“终端”或 PowerShell，输入 `py --version`。显示 `Python 3.x.x` 才继续。若提示找不到命令，从 [Python 官方下载页](https://www.python.org/downloads/)安装当前受支持的 Python 3，再重新打开终端；官方步骤分别见 [macOS](https://docs.python.org/3/using/mac.html) / [Windows](https://docs.python.org/3/using/windows.html)。已有 Python 3 时无需为了本课更换安装。

**2. 下载文件。** 点击 <ResourceLink path="/exercises/day01.py" text="下载 day01.py" />。以下命令假设保存在你自己的“下载 / Downloads”目录，文件名仍为 `day01.py`，没有额外的 `.txt` 或 `(1)`。若保存到了其他位置，在文件管理器中查看真实路径，用那个路径替换。

**3. 用完整路径运行。** 每次复制一行命令并回车；不复制终端原有的 `$`、`%`、`PS >` 提示符。

macOS：

```sh
python3 "$HOME/Downloads/day01.py"
```

Windows PowerShell：

```powershell
py "$env:USERPROFILE/Downloads/day01.py"
```

`$HOME` / `$env:USERPROFILE` 表示当前用户的个人目录，不用换成作者的用户名。路径两侧的英文双引号要保留。如果 Windows 的 `python --version` 可用而 `py` 不可用，可将上面开头的 `py` 换为 `python`。

**4. 对照成功输出。** 你应看到资金路径 `1000、1200、900、990`，以及：

```text
期末：990.00 U；累计收益：-1.00%
最大回撤：25.00%；从最低点回到峰值需涨：33.33%
```

没有报错、数字一致，才算复现成功。其他课只需替换文件名。课文中 `docs/public/exercises/...` 的命令专供已经下载完整仓库、并进入仓库根目录的读者；单独下载脚本时使用上面的实际文件路径。

## 第一次改参数与断言

先在文件管理器中复制 `day01.py` 为 `day01-my.py`，用纯文本编辑器打开副本（例如 Python 自带的 IDLE）。不要在 Word 里改代码。保留 `.py` 后缀，保存后运行新文件。暂时只需要认识三类行：

| 类型 | 例子 | 你要做什么 |
| --- | --- | --- |
| 输入 | `values = equity_path(1000, [0.20, -0.25, 0.10])` | 1000 是本金；方括号中是一组按顺序排列的收益率 |
| 计算 | `total_return = values[-1] / values[0] - 1` | `[-1]` 是最后一个数、`[0]` 是第一个数；先不改这条计算规则 |
| 检查 | `assert isclose(total_return, -0.01, abs_tol=1e-9)` | 核对实际结果是否接近事先手算的 −1% |

`assert` 的意思是“这件事应该成立，否则停止并报错”；`isclose` 允许计算机小数运算的微小误差，`1e-9` 是十亿分之一。它不会替你证明金融模型合理，也不能靠删除检查来证明正确。

第 1 课第二轮先在纸上算：`1000×1.5×0.5=750`。然后把**整行输入**改为：

```python
values = equity_path(1000, [0.50, -0.50])
```

把紧随计算后的四条**本情景预期**改为下面四行。其他计算行与独立示例检查保留：

```python
assert isclose(values[-1], 750, abs_tol=1e-9)
assert isclose(total_return, -0.25, abs_tol=1e-9)
assert isclose(drawdown, 0.50, abs_tol=1e-9)
assert isclose(recovery, 1.0, abs_tol=1e-9)
```

运行副本：期末 750 U、累计 −25%、最大回撤 50%、回到峰值需涨 100%。改参数前把手算预期写下来；不要先看程序打印什么，再把断言改成相同数字。

后续脚本会有两类检查：**固定情景预期**（例如期末应为 750）要随情景重算；**关系检查**（例如现金与持仓能对账、两种期望算法一致）仍须成立。一次输入可能影响后续多笔记录。例如第 18 课首次只买 20 份后，盘口还剩库存，下一单就不一定仍是零成交。遇到不理解的检查，回到该行依赖的数据，先解释为什么会变，不逐个机械删掉。

## 常见报错怎么处理

| 看到什么 | 先检查什么 |
| --- | --- |
| `can't open file` / `No such file` | 命令路径是否指向真正下载的文件；查看文件名、保存目录和 `.txt` 后缀 |
| `command not found` / 找不到命令 | 先确认 Python 3 安装和 `--version`，重新打开终端；不是课程公式出错 |
| 出现 `>>>` 后命令报语法错误 | 进入了 Python 交互窗口；输入 `exit()` 回到系统终端，再执行整条运行命令 |
| `AssertionError` | 从最后一个文件名和行号找到失败的 `assert`，区分旧情景预期、真实计算错误和小数容差问题 |
| `SyntaxError` / `IndentationError` | 是否少了括号、用了中文引号、误改缩进；与原始下载文件对照 |

这些步骤只负责复算提供的实验。想自己编写新策略程序时，还需要另行学习变量、分支、循环、函数和数据处理。

## Python 实验

- <ResourceLink path="/exercises/day01.py" text="day01 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day02.py" text="day02 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day03.py" text="day03 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day04.py" text="day04 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day05.py" text="day05 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day06.py" text="day06 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day07.py" text="day07 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day08.py" text="day08 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day09.py" text="day09 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day10.py" text="day10 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day11.py" text="day11 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day12.py" text="day12 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day13.py" text="day13 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day14.py" text="day14 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day15.py" text="day15 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day16.py" text="day16 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day17.py" text="day17 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day18.py" text="day18 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day19.py" text="day19 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day20.py" text="day20 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day22.py" text="day22 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day23.py" text="day23 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day25.py" text="day25 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day26.py" text="day26 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day27.py" text="day27 · 下载 Python 实验" />
- <ResourceLink path="/exercises/day30.py" text="day30 · 下载 Python 实验" />

Day 21、24、28、29 的主要任务是冻结方案、证据核查、研究报告与工具验证，因此没有独立 Python 文件；对应网页实验和作业仍完整提供。

## 研究模板

- <ResourceLink path="/templates/rule-card.md" text="规则卡 · rule-card.md" />
- <ResourceLink path="/templates/product-interview.md" text="工具需求访谈 · product-interview.md" />
- <ResourceLink path="/templates/forecast-log.csv" text="前向预测日志 · forecast-log.csv" />
- <ResourceLink path="/templates/research-report.md" text="研究报告 · research-report.md" />
- <ResourceLink path="/templates/learning-log.csv" text="学习记录 · learning-log.csv" />
- <ResourceLink path="/templates/data-dictionary.md" text="数据字典 · data-dictionary.md" />

Markdown 模板可以用普通文本编辑器打开。CSV 可用电子表格或文本编辑器打开；先复制到自己的研究目录，再填写数据。不要把个人记录提交到公开仓库。

## 如何复核

先复现默认输出，再改一个参数，写下预测方向、观察结果与原因。课程里没有真实行情数据集；练习输出不能作为个人交易业绩。综合交付要求见 [Day 30](/lessons/day30)。
