# 项目规格 · 小磷宝 PhosPal（肿瘤相关骨软化症 TIO 工作台）v0.1

状态：无人值守草案（0 访谈 · 0 临床审核）；确认人/日期：待晨审追认。

## 服务主体与价值

已确诊肿瘤相关骨软化症（TIO）的成人患者本人（+家属/照料者代记）：将散落的钙磷骨代谢化验单（血磷 P、空腹钙 Ca、肾排磷 TmP/GFR、致病因子 FGF23、活性维生素 D 与骨转换 ALP、血肌酐）、微小致病肿瘤（PMT）生长抑素受体显像（68Ga-DOTATATE PET/CT）排查记录、口服中性磷酸盐与骨化三醇每日 4–6 次频服打卡日志、长期服药防范继发性甲旁亢与肾钙化监测清单、根治性手术切除时间轴以及医生原话，整理为结构化、可追溯、防混淆的医学数字工作台。在门诊前明确知晓要带哪几张单子、问哪三句话。全程坚决不出现任何“肿瘤良恶性预测/你这是不是 TIO/该怎么调整服药剂量”等算法诊断或干预结论。

## 参考基准（WORKBENCH-DEV-CHECKLIST §1）

- **主视觉母题**：「澄净冷青 Clinical Sage」（主基调：冷青色阶搭配骨代谢清爽纯净质感），并支持治愈暖纸（Healing Paper）、晨曦大字与病房低照度暗纸（Paper Twilight）。
- **结构与交互基准**：
  - 首页 Hero 与疾病概要（Disease Primer）顶栏双入口。
  - 8 项 194px 定高 3D 翻转卡（最近值、参考区间、变动方向、最近 3 次趋势迷你图、检测机构与方法）。
  - 一图秀（OneChart）：全期时间轴归一化展示，血磷与骨代谢多指标同屏比对，单点不连线，跨方法/跨医院自动断开。
  - 32 号折叠卡：微小致病肿瘤（PMT）排查折叠卡与口服磷酸盐按次服药打卡卡片。
  - 视口锁高与右侧原生 AI 面板 35% 布局（遵循 9 条契约）。
  - 原型保留 `SHOW_STYLE_PICKER = true` 供动态风格切换演示。

## 页面与数据

- **一级 9 页 / 二级 21 叶子**（路由清单见 `docs/INTERACTION-DESIGN.md` 与交互原型）：
  1. 速览 `dash`（`summary` / `stage`）
  2. 化验与指标 `labs`（`cards` / `onechart` / `table`）
  3. 肿瘤排查与手术 `pmt`（`imaging` / `surgery` / `asvs`）
  4. 日常服药日志 `meds`（`daily_phos` / `calcitriol` / `safety`）
  5. 就诊准备 `visits`（`questions` / `checklist` / `hospitals`）
  6. 报告归档 `reports`（`list` / `mineru` / `docs`）
  7. 心理与康复 `mind`（`rehab` / `notes`）
  8. 档案管理 `records`（`overview` / `export` / `privacy`）
  9. 临床研究 `clinical`（`match` / `search` / `saved`）
- **数据模型**：
  `subjects`（含 `is_demo` 标记）+ `lab_results`（四组 8 项专属建模）+ `pmt_events`（PMT 排查定位与手术）+ `med_logs`（每日多次口服磷与骨化三醇打卡）+ `treatment_events`（手术切除/放疗/靶向药）+ `visit_questions` + `hospitals` + `reports` + `documents` + `mind_notes` + `profile_facts` + 导入三表（`import_batches` / `import_candidates` / `import_conflicts`）+ `saved_trials` + `app_setting`；判读列 0；派生值全在读时动态计算。
- **演示数据两套**（`prototypes/v0.2/demo-data.js` 唯一源）：
  - **A 套（未定位/内科保守替代期）**：青年患者，重度低血磷、进行性骨痛下肢无力，初筛发现 FGF23 显著增高，已行一次 68Ga-DOTATATE 未见明确高摄取病灶，正在每日分 5 次服用中性磷合剂与骨化三醇，指标监测提示需防范继发性甲旁亢。
  - **B 套（成功定位并完整切除康复期）**：中年患者，经历 3 年误诊，经 68Ga-DOTATATE 成功在右足跟部软组织发现 1.2cm PMT 病灶，已行完整扩大切除术，术后血磷迅速复常，目前随访 1 年假骨折骨愈合与步态恢复。

## 关键口径

- **核心化验四组 8 项**：
  - `phos_ca`（磷钙稳态代谢）：血磷 P（mmol/L）、空腹血钙 Ca（mmol/L）、肾小管最大磷重吸收率/肾小球滤过率 TmP/GFR（mmol/L）。
  - `endocrine`（致病调磷与内分泌）：成纤维细胞生长因子 23 FGF23（pg/mL 或 RU/mL）、完整甲状旁腺素 iPTH（pg/mL）、1,25-二羟维生素 D 1,25(OH)2D（pmol/L 或 pg/mL）。
  - `turnover_renal`（骨转换与肾功能）：碱性磷酸酶 ALP（U/L）、血肌酐 Cr（μmol/L）。
  - `routine_elec`（血常规与常规电解质）：常规辅助。
- **可比组原则**：`method + org`（检测方法 + 检验机构 + 单位），不同检测方法（如 iFGF23 与 cFGF23）绝不合并不连线。
- **私密三出口过滤**：看板摘要、档案导出、AI 面板上下文共用同一代码级过滤函数，私密记录绝不流出。
- **临床试验四段（35 号标准）**：
  1. 建档：仅已确认入库的真实字段参与匹配。
  2. 检索：按关键词/状态/阶段/地区筛选，无任何主观掺分（0 个 `%`）。
  3. 匹配：`pct = 符合 ÷ 已对照`，待确认按 0 计算，已对照 <2 不出百分数，严格四档分层与诚实三态证据链。
  4. 呈现与收藏：完整字段卡片、外链三步兜底（新标签打开 / 复制链接 / 扫码）与无副作用本地收藏。
- **MinerU 六部件闭环（18 号标准）**：
  1. 密钥 `0600` 落盘 + 后 4 位掩码回显。
  2. 导入登记。
  3. 本机抽取 E2E + 云链真实实现。
  4. 候选 `in_use=0`。
  5. 勾选核对入库 + 重复进 `import_conflicts`。
  6. 状态回显与四步接入指引。

## 验收门禁

- 六件门禁全部通过：
  1. `check-data-dir`（数据目录与持久化）
  2. `check-trial-chain`（临床试验四段链路）
  3. `check-patient-create`（档案新建与切换）
  4. `check-trial-snapshot`（快照四件套一致性：233 = 233 = 233）
  5. `check-trial-matching`（匹配纯函数与规则）
  6. `check-placeholder-free`（0 占位符、0 假入口）
- 三探针验证：
  1. M2 交互原型业务探针（叶子路由与交互断言）
  2. `probe-disease-primer`（P1–P9 疾病概要全绿）
  3. `probe-page-view`（A1–A10 全页报告详情断言）
- 原生 AI 面板 9 条契约合规。
