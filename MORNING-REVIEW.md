# MORNING-REVIEW · 2026-11-22 晨审报告（肿瘤相关骨软化症工作台 · 小磷宝 PhosPal）

## 一、一句话结论

自动认领《86 个罕见病病种诊疗指南（2025 年版）》#82「肿瘤相关骨软化症」（[issue #93](https://github.com/xyb-openharness-dsh-plugins/.github/issues/93) `claim`+`claimed` 机器人回执）并走完 `tio-workbench` M0–M9 与 D1–D4：`npm run check` exit=0 / `npm test` 42/42 / `npm run audit` 44/44 / 六道强制门禁（含 `--self-test` 验红）全过 / 三探针 58·10·13 全绿 / 附带任务 B 原生 AI 面板九条契约一次验证通过无需修改 / 品牌定名为「小磷宝」（小磷宝 PhosPal · slug: `tio`）/ `v0.1.0` 已打包安装到本机 DSH Desktop profile（`check-profile` 本仓 1/1 通过）；宿主重启后的真机点按（V3）按纪律标「未验证 / 待人工」。

## 二、原型与开发版审查入口

- 静态原型预览：浏览器打开 `prototypes/v0.2/index.html`（采用官方新母题「澄净冷青 Clinical Sage」，含首页英雄卡内外观切换器 `[data-style-picker]`，可即时体验冷青、暖纸、晨曦大字与病房低照度暗纸）。
- 独立开发版服务：`npm start -- --root <本机资料目录>`（默认端口 `7809`，硬拒主目录/桌面/下载根/tmp）。
- 截图墙：`README.md`「关键功能」10 张 1280×860 真实渲染截图（`docs/screenshots/v0.1-01-dashboard-A.png` ～ `v0.1-10-clinical-search.png`）。
- 探针复核命令：
  - `node scripts/probe-tio-m2.mjs`（58/58 全过）
  - `node scripts/probe-disease-primer.mjs --url http://127.0.0.1:8124/prototypes/v0.2/index.html`（10/10 全过）
  - `node scripts/probe-page-view.mjs --url http://127.0.0.1:8123/prototypes/v0.2/index.html`（13/13 全过）

## 三、自动签认清单（全部待晨审追认）

| 闸口 | 范围 | 实测结论 | 报告位置 |
| --- | --- | --- | --- |
| **G1** | 需求与方向（M0+M1） | 文档套装齐全（SPEC/USER-RESEARCH/SCENARIOS 等），十主题医学约束已对账，S01–S08 台账齐备；0 访谈 / 0 临床审核如实声明；`DIFF-MATRIX` 重名率 0% | `docs/signoffs/G1-自动签认.md` |
| **G2** | 交互原型（M2） | A/B 双合成档案不串档；四组 8 项指标 3D 翻转卡（定高 194px）；32 号整页视图与 36 号四段疾病概要双入口齐备；M2 探针 58/58、primer 探针 10/10、page-view 探针 13/13 | `docs/signoffs/G2-自动签认.md` |
| **G3** | 数据模型（M3） | 首次冻结 19 表；`freeze-contract.md` SHA-256 账本一致；0 判读列；派生值读时计算不落库；`is_demo` 区分真实档案；`in_use=0` 候选隔离 | `docs/signoffs/G3-自动签认.md` |
| **V1** | 开发版检查链（M5） | `npm run check` exit=0；六道强制门禁及所有 `--self-test` 验红全部通过；`npm test` 42/42；`npm run audit` 44/44 通过；十处版本同源 | `docs/signoffs/V1-自动签认.md` |
| **V2** | 装机验证（M6/D4） | 打包生成 `release/xyb-community-tio-workbench-0.1.0.tgz`（3.1MB），安装至本机 DSH Desktop profile `profiles/web`，`check-profile` 1/1 通过 | `docs/signoffs/V2V3-自动签认.md` |
| **V3** | 宿主重启真机走查 | 严守夜间硬边界，**不关闭、不重启正在运行的 DSH Desktop**；真机点击行为标「未验证 / 待人工」 | `docs/signoffs/V2V3-自动签认.md` |

## 四、需晨审追认的决策项与默认值

1. **品牌定名「小磷宝」（小磷宝 PhosPal · slug: `tio`）**：
   - 为避免与家族已有工作台（小板宝、小凝宝、小友宝、小包宝等）重名，依据病种特征（肾性失磷、获得性低磷骨软化、中性磷酸盐补充）定名为「小磷宝」，Logo 标识单字定为「磷」。
2. **主视觉默认采用官方新母题「澄净冷青 Clinical Sage」**：
   - 清冷纸底 `#f4f7f6` + 冷青主色 `#1f5f5b`（对比度 5.36:1 AA），在原型提供外观选择器方便对比评测。
3. **M7 发版与 M8 BACKLOG 回填授权**：
   - `v0.1.0` Release 草稿（`docs/release-draft/RELEASE-NOTES-0.1.0.md`）与 `.github/BACKLOG.md` #82 状态回填 PR 步骤（`docs/release-draft/BACKLOG-PR-STEPS.md`）已就绪冻结，确认后即可打 tag 发 Release 并提 PR。
4. **附带任务 B 原生 AI 面板契约**：
   - 验证通过，无需修改（九条契约全部合规，`check-agent-pane-contract.mjs` 12/12 PASS 且 `--self-test` 8 条反例全部精准捕获）。

## 五、未验证与异常记录

- **宿主重启后真机 UI 点按（V3）**：严守「不关闭、不重启正在运行的 DSH Desktop」纪律，装机已完成到 `profiles/web` 落盘与 `check-profile.mjs` 静态校验通过，重启后列表展示与面板真机点击标「未验证 / 待人工」。
- **外部通道与文献原件异常（已如实披露）**：
  - 国家卫健委 2025 版《86 个罕见病病种诊疗指南》官方 PDF 直连下载出现 SSL 连接重置（`curl exit 35`），按纪律不伪造页码细节，在 `docs/SOURCES-LEDGER.md`（S04）与 `primer-data.js` 如实标注 `original: false`（据国家卫健委官方通知页目录二次来源，页码待核），并以协和夏维波/邢小平权威综述与国际最新文献支撑医学事实。
  - 临床试验采集：`unified-trial-mcp` 真实快照共 233 条（直接相关 29 条），快照一致性核验 233/233 通过。
  - MinerU 云端解析链路因本机无真实有效云 Token，实测了真实请求返回 `HTTP 401 -> kind: 'UNAUTHORIZED'` 的诚实分类路径；真实有效 Token 云解析成功路径标「未实测 — 本机无有效 MinerU 云 Token」。
