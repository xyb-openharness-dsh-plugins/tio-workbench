# 开发需求与默认值 · 小磷宝 PhosPal（肿瘤相关骨软化症工作台）

> 无人值守开发窗口（2026-11-22）：不提问、不停等；以下默认值汇总进报告待追认。

## 一、范围

- 服务主体：已确诊肿瘤相关骨软化症（TIO）的成人患者本人与照护者/家属代记（见 `docs/USER-RESEARCH.md`）。
- 病程覆盖：低磷血症排查定位（多模态显像与静脉分段采血）—口服中性磷酸盐与活性维生素D替代—手术切除责任肿瘤后生化与骨骼随访；不含自动诊断或未发现病灶推断。
- 一期场景：`docs/SCENARIOS.md` S1–S10。

## 二、四条不可让步（本仓落点）

1. **配置目录真入口**：顶栏「配置目录」优先调用 `bridge.uiWorkspace.pickDirectory()`，拿不到才降级 `showDirectoryPicker`；主目录本身 / 桌面 / 下载根目录 / tmp 在客户端与服务端双重硬拒；落点 `cordis.patch.yml` 的 `config.root: !!js dshHomePath('tio')` + `dsh/index.js` 真读 `config.root`，选完回显并持久化至 `app_setting`。
2. **临床试验四段齐全**：按 35 号实现建档（仅已确认字段）→ 检索（关键词/病理/状态/阶段/地区，按条件排、不掺分）→ 匹配（`pct = 符合 ÷ 已对照`、待确认按 0 计、四档分层、可对照 <2 不给百分数、证据链三态）→ 呈现/收藏（`saved_trial`，拒收零副作用）；卡头写清候选池口径与快照日期，`trialMatch` 返回全表计数 `total` 与 `honestyNote`。
3. **demo 之外可新建患者并写进 sqlite**：顶栏/侧栏档案级「新建我的档案」→ `POST /api/tio/subjects`（及 `/subjects` 别名兼容）→ `INSERT INTO subjects(..., is_demo=0)`；新建后立即切换、整页联动；多档案可列可切，会话与草稿按档案隔离；八类记录（`pmt / lab / treat / meds / q / hospital / report / doc / feel / family`）与私密切换均走 API 落库，刷新仍在。
4. **模块完整性（MinerU 六部件零占位）**：接通路由、services（`dsh/index.js` 与独立形态同源）、UI（设置 MinerU tab 真表单 + 报告归档「导入解析」子页四步指南与候选核对表）、测试（`test/mineru.test.mjs` 四组 E2E）；全站零「表单为占位 / 未接入 MinerU」桩文案。

## 三、验收门禁

- 六件门禁（随 `npm run check`）：`check-data-dir` / `check-trial-chain` / `check-patient-create` / `check-trial-snapshot` / `check-trial-matching` / `check-placeholder-free`；每件 `--self-test` 必须能红。
- 面板契约：`node scripts/check-agent-pane-contract.mjs .`（含 `--self-test`）。
- 探针：`probe-tio-m2.mjs` · `probe-disease-primer.mjs` · `probe-page-view.mjs`，且 `--self-test` 能红。
- 家族一致性：`npm run audit`（`check-conformance.mjs`）0 失败。

## 四、隐私三出口

私密行（`is_private=1` 或 `private: true`）在读模型与前端过滤函数层统一排除：看板摘要预览 / 导出 / AI 上下文三出口共用同一过滤函数；页面内显式标注「N 条中私密 M 条未计入」；更正保留历史版本标记。

## 五、可回退默认值

| # | 默认值项 | 取值 | 说明 |
| --- | --- | --- | --- |
| D-1 | 品牌名 | 小磷宝 PhosPal（肿瘤相关骨软化症工作台） | 十处版本/品牌位同步 |
| D-2 | 病种选择 | 肿瘤相关骨软化症（TIO）/ 致病微小肿瘤（PMT） | 见 `docs/DEV-PLAN.md` |
| D-3 | 服务主体 | 已确诊 TIO 的成人患者本人 + 照护者代记 | 见 `docs/USER-RESEARCH.md` |
| D-4 | 视觉风格 | 治愈浅鼠尾草（clinical-sage）+ keycap 按钮 | 原型保留选择器，开发版置 `false` |
| D-5 | MinerU 接入 | 六部件全链接通：密钥落 `~/.tio-workbench/mineru-token`（0600） | 本机抽取必过 E2E，云通道如实返回 |
| D-6 | 冻结基准日 | `2026-11-22` | 宿主态由 `/api/bootstrap` 注入 |
| D-7 | 医学阈值与适应证 | 血磷、FGF23、TmP/GFR 参考范围与手术指征一律照录原件 | 只做信息整理，不作诊断与推荐 |
| D-8 | 对外发布冻结 | Release Notes 与 BACKLOG 存 `docs/release-draft/` | 不执行公开发布 |

## 六、来源与红线（K1–K6）

- **K1 不做诊断与定位推断**：不根据生化指标自动判定未发现病灶，不推测肿瘤位置。
- **K2 不做风险与活动度分级**：不输出“重度骨软化/预后不良”，不自动计算疾病活动评分。
- **K3 不推荐用药与手术方案**：不建议“调整磷剂量/立即手术”，只记录医嘱原话与就诊沟通备忘。
- **K4 真实来源证据**：国内指南与专家共识优先，境外研究与药物状态如实标注中国【待核】。
- **K5 私密三出口代码级隔离**：心理自述、就医记录等标私密后绝不进入看板摘要、导出文件与 AI 提示词。
- **K6 0 访谈 0 临床审核诚实声明**：在首页、疾病概要、README 与签认文档中显式标注。
