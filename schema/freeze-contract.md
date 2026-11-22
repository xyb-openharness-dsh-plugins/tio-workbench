# freeze-contract · 迁移冻结账本

## 规则

- `0001_initial.sql` 冻结于 2026-11-22（M3 阶段建账；肿瘤相关骨软化症 TIO 首次冻结数据模型，待晨审追认）。
- 结构变更只能新增 `000N_*.sql`；修改已冻结文件会被 check 拦下。
- 判读列 0：全库无 diagnosis / risk_level / activity_score / stage / 线序 / 疗效 / 复发评分列（scripts/check-schema-words.mjs 断言）。
- 派生值（低磷持续天数、距上次排查/手术天数、未发作天数）读时计算，不落库。

## sha256

| 文件 | sha256 | 冻结时点 |
| --- | --- | --- |
| schema/0001_initial.sql | `d7597522bab2271bc082b80830c521c94f7ba15bfff2c9ab4b47a850ba76b459` | 2026-11-22 M3（TIO 首次冻结） |
| schema/0002_app_setting.sql | `b166bdfaac6882a47e38202195e96bf5144e5eeae3d3c169e468ece140ed9db8` | 2026-11-22 M3（TIO 首次冻结） |
