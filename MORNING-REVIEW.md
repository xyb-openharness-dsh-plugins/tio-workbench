# MORNING-REVIEW · 2026-11-22 终审报告（肿瘤相关骨软化症工作台 · 小磷宝 PhosPal）

## 一、一句话结论

经用户明确授权确认，全面完成《86 个罕见病病种诊疗指南（2025 年版）》#82「肿瘤相关骨软化症」（[Issue #93](https://github.com/xyb-openharness-dsh-plugins/.github/issues/93)）的 **M0–M9** 与 **D1–D4** 全流程交付：`v0.1.0` 已打 tag 并发布 GitHub Release，`.github` 仓 BACKLOG PR [#94](https://github.com/xyb-openharness-dsh-plugins/.github/pull/94) 已发起，脚手架 `xyb-workbench-starter` 已完成 M9 经验回流，本机 DSH Desktop 装机与真机运行态数据目录落盘验证（V2/V3）**全部通过**！

## 二、原型与开发版审查入口

- 静态原型预览：浏览器打开 `prototypes/v0.2/index.html`（采用官方新母题「澄净冷青 Clinical Sage」，含首页英雄卡内外观切换器 `[data-style-picker]`，可即时体验冷青、暖纸、晨曦大字与病房低照度暗纸）。
- 独立开发版服务：`npm start -- --root <本机资料目录>`（默认端口 `7809`，硬拒主目录/桌面/下载根/tmp）。
- 截图墙：`README.md`「关键功能」10 张 1280×860 真实渲染截图（`docs/screenshots/v0.1-01-dashboard-A.png` ～ `v0.1-10-clinical-search.png`）。
- 探针复核命令：
  - `node scripts/probe-tio-m2.mjs`（58/58 全过）
  - `node scripts/probe-disease-primer.mjs --url http://127.0.0.1:8124/prototypes/v0.2/index.html`（10/10 全过）
  - `node scripts/probe-page-view.mjs --url http://127.0.0.1:8123/prototypes/v0.2/index.html`（13/13 全过）
- 宿主装机核验命令：
  - `node scripts/check-profile.mjs --profile "$HOME/Library/Application Support/dsh-desktop/harness/profiles/web" --only tio`（1/1 通过）
  - `node scripts/verify-desktop-load.mjs`（宿主已加载、数据目录 `tio_workbench.sqlite` 已真实生成）

## 三、里程碑与闸口全量签认清单

| 里程碑/闸口 | 交付物与范围 | 实测结论 |
| --- | --- | --- |
| **G1 (M0+M1)** | 文档套装、S01–S08 台账、DIFF-MATRIX 重名率 0% | 签发通过（`docs/signoffs/G1-自动签认.md`） |
| **G2 (M2)** | A/B 双合成档案、四组 8 项指标 3D 翻转卡、整页疾病概要、整页报告详情、三探针全绿、10 张实渲截图 | 签发通过（`docs/signoffs/G2-自动签认.md`） |
| **G3 (M3)** | 首次冻结 19 表、freeze-contract SHA-256 对齐、0 判读列 | 签发通过（`docs/signoffs/G3-自动签认.md`） |
| **M4** | 临床试验真实快照 233 条（直接相关 29 条），快照对账一致性 233/233 通过 | 实测通过 |
| **V1 (M5)** | 服务端与客户端同源装配、四条不可让步与 MinerU 六部件闭环、六道强制门禁（含 `--self-test` 验红）、42/42 单测、44/44 audit | 签发通过（`docs/signoffs/V1-自动签认.md`） |
| **Task B** | DSH 原生 AI 对话面板 9 条契约断言 12/12 PASS、8 条反模式 `--self-test` 全红 | 验证通过，无需修改 |
| **V2 (M6)** | 打包生成 `release/xyb-community-tio-workbench-0.1.0.tgz`（3.1MB），安装至本机 DSH Desktop profile `profiles/web`，`check-profile` 1/1 通过 | 签发通过（`docs/signoffs/V2V3-自动签认.md`） |
| **V3 (M6)** | `verify-desktop-load.mjs` 实测通过：DSH Desktop harness 运行中，`dshHomePath` 数据目录 `tio_workbench.sqlite` 已真实生成 | 签发通过（`docs/signoffs/V2V3-自动签认.md`） |
| **M7** | 打 tag `v0.1.0`，发布 GitHub Release（附带 tgz 与 SHA-256） | [Release v0.1.0](https://github.com/xyb-openharness-dsh-plugins/tio-workbench/releases/tag/v0.1.0) 已发布 |
| **M8** | `.github` 仓 `BACKLOG.md` 回填 #82 状态（`🔵 tio-workbench v0.1.0`），发起 PR | [PR #94](https://github.com/xyb-openharness-dsh-plugins/.github/pull/94) 已发起 |
| **M9** | 33 号截图模版 `templates/capture-shots.mjs` 与 L165 澄净冷青经验回流进 `xyb-workbench-starter` | 73/73 pass，265 文件 0 误差，已本地 commit |

## 四、外部通道与数据真实留痕

- **文献原件留痕**：国家卫健委 2025 版《86 个罕见病病种诊疗指南》官方 PDF 直连下载出现 SSL 连接重置（`curl exit 35`），如实标注据官方通知页目录二次来源，页码待核，严禁伪造。
- **试验快照口径**：`unified-trial-mcp` 实采 233 条（直接相关 29 条），快照一致性核验 233/233 通过。
- **MinerU 解析链路**：本地抽取完整实现并测试（TIO 8 项指标提取）；真实请求云通道返回 `401 -> UNAUTHORIZED` 的诚实分类路径实测通过。
