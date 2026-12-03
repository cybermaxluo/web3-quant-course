# 预测日志字段与口径

配套 forecast-log.csv 只有表头，无假装真实的记录。复制一份再填写。所有时间使用 ISO 8601 UTC，例如 2026-12-03T12:00:00Z。原始时区必须保留在来源快照。

| 字段 | 定义与检查 |
|---|---|
| data_kind | synthetic / observed；模拟与真实数据不得混用 |
| event_id | 稳定事件标识；同一事件的多个快照保持一致 |
| event_group | 共享结果或信息的事件组；用于分组和集中风险检查 |
| question / rule_version | 题目与规则版本；不能仅用标题匹配合约 |
| forecast_at_utc | 你真正生成预测的时间，不允许事后回填成更早时间 |
| recorded_at_utc | 这条记录实际写入日志的时间；与生成预测时间分别记录，不覆盖历史版本 |
| information_cutoff_utc | 本次预测允许使用的信息截止时间 |
| p_model | 你对YES的概率估计，范围[0,1]；不是事实概率 |
| p_market | 同一预测时点的市场参考概率；记录计算方法，不当作可成交价 |
| best_bid_yes / best_ask_yes | YES买一/卖一报价，美元/份；买入按卖价，卖出按买价 |
| quote_available_at_utc | 此报价首次可被你的流程获得的时间 |
| fee_per_share | 教学线性费用时使用美元/份；真实非线性费用另留完整计算明细 |
| requested_shares / filled_shares | 请求/实际模拟成交数量；不得默认全成交 |
| actual_fill_price | 量加权实际模拟成交价；已经含价格滑移，不再次扣同一滑点 |
| fill_at_utc | 模拟执行时刻；不得早于决策及必要延迟 |
| action / reason | buy / sell / hold / skip；不交易也要保留理由 |
| model_version | 规则和参数的冻结版本标识 |
| settled_at_utc | 实际确认结算时间；不能用计划日期代替 |
| outcome | 标准有效二元结算时为0或1；未结算留空，取消按规则另处理 |
| status | pending / settled / cancelled / disputed / missing；缺失不是失败结果 |
| evidence_url | 原始证据位置；若敏感则留本地引用并控制分享 |
| evidence_snapshot_ref | 保存证据内容的本地快照路径或内容哈希；多条证据时引用独立证据清单，逐项保留来源和时间 |
| evidence_available_at_utc | 单条证据首次可被本研究流程获得的时间；多条证据时本列写最晚可得时间，清单中保留每条时间 |

## 最小数据检查

- p_model必须是有限数字，且处于[0,1]。
- bid不大于ask；数据异常必须标记，不自动改成顺眼的值。
- 预测用的所有证据首次可得时间不得晚于信息截止时间。
- 已结算和未结算记录分开评价；不能只保留好看的已结算交易。
- 同一事件重复快照会增加行数，不增加独立事件数量。
- 真实交易费用、有效深度和争议处理以实际市场规则为准。
