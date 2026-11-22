# 小磷宝 PhosPal · 肿瘤相关骨软化症工作台（TIO 工作台）

肿瘤相关骨软化症（Tumor-Induced Osteomalacia，TIO）患者与照护者的本机病程资料工作台：血磷与钙磷骨代谢趋势监测（`P` / `TmP/GFR` / `FGF23` / `ALP`）、致病微小肿瘤（PMT）多模态显像排查（68Ga-DOTATATE PET/CT、ASVS 静脉分段采血、手术探查与病理）、口服中性磷酸盐与活性维生素 D 替代治疗按次登记、骨痛活动度与复诊准备清单。**只做信息整理与就诊准备，不做诊断、不给治疗建议、不做出血或肿瘤严重度判定。**

- 认领：[issue #93](https://github.com/xyb-openharness-dsh-plugins/.github/issues/93)（claim+claimed，bot 回执 2026-11-22）
- 版本：v0.1.0 · 状态：开发版（MinerU 全链接通）（V2/V3 装机验证见 docs/signoffs/）
- 官方母题：澄净冷青（Clinical Sage）清冷纸底 + 冷青主色（对比度 5.36:1 AA），支持治愈暖纸、晨曦大字与病房低照度暗纸（Paper Twilight）
- 家族口径：排查—手术病理—生化随访事实表达；0 访谈 · 0 临床审核如实声明（docs/USER-RESEARCH.md）

## 疾病概要

肿瘤相关骨软化症（Tumor-Induced Osteomalacia，TIO）是一种罕见的获得性肾性失磷性代谢性骨病，通常由微小、隐匿的磷酸盐尿性间叶肿瘤（PMT）异常过量分泌成纤维细胞生长因子 23（FGF23）引起。已列入中国《第二批罕见病目录》（序号 82）；《86 个罕见病病种诊疗指南（2025 年版）》第 82 篇收录（未取得官方 PDF 原件，据国家卫健委官方通知页目录二次来源核实，页码待核）。

工作台顶栏「?」与首页状态卡可打开**整页疾病概要**，四段固定：定义 → 医学资料规范和指南情况 → 目前治疗全景概要 → 发展趋势；每段带来源行（docs/SOURCES-LEDGER.md S 编号），未取得原件如实标注。概要只做解释层信息，不生成任何判断；"选哪个方案"固定出口是「这一句需要问你的医生」。

### 定义
肿瘤相关骨软化症（Tumor-Induced Osteomalacia，TIO）又称肿瘤性骨软化症，是一种罕见的获得性肾性失磷性代谢性骨病。通常由分泌成纤维细胞生长因子 23（FGF23）的微小间叶源性肿瘤（PMT）引起。过量 FGF23 抑制近端小管对磷的重吸收并抑制 1,25(OH)2D 的合成，导致持续重度低磷血症、骨矿化障碍，临床表现为进行性骨痛、肌无力及病理性骨折。

### 医学资料规范和指南情况
中国规范 = 国家卫生健康委等六部门《第二批罕见病目录》（国卫医政发〔2023〕26 号）序号 82 及《86 个罕见病病种诊疗指南（2025 年版）》第 82 篇「肿瘤相关骨软化症」；国际权威资料 = Minisola S 等 Endocr Rev 2017 全球综述（PMC5424754）、Bosman A 等 Front Endocrinol 2022 综述（PMC7211116）及 MedlinePlus 遗传百科。

### 目前治疗全景概要
按临床场景与机制排列：定位明确的外科手术扩大切除（病因根治手段，切缘阴性切除后 FGF23 迅速转阴、血磷恢复正常）；未定位、无法手术或复发时的药物替代支持（口服中性磷酸盐每日多剂次分散服药 + 联合活性维生素D骨化三醇/阿法骨化醇）；抗 FGF23 全人源单抗（布罗索尤单抗 Burosumab）新型靶向治疗；不代表任何一项适合你，具体治疗需要问你的医生。

### 发展趋势
新型功能显像（68Ga-DOTATATE PET/CT 与 PET/MRI）使极微小隐匿 PMT 定位准确度显著提高；术中伽马探测仪与分段静脉采血（ASVS）微导管技术提高微创完整切除率；抗 FGF23 靶向单抗为不可切除或难治性患者带来新选择；FN1-FGFR1 等融合基因分子病理机制深化研究。真实试验快照 233 条（直接相关 29 条，2026-11-22 采集）。

## 关键功能（真实渲染截图，1280×860）

![速览：状态卡与快捷入口](docs/screenshots/v0.1-01-dashboard-A.png)
速览把「稳定随访 / 距上次排查 / 近 90 天就诊与排查次数」放在最上面——这些数字由你记录的事件算出，不是医生判断。

![AI 对话（演示态）](docs/screenshots/v0.1-02-agent-pane.png)
开发版/独立打开时 AI 面板明说未接通；装机态由 DSH 宿主提供原生对话，草稿只填不发。

![一图秀（B 档案）](docs/screenshots/v0.1-03-onechart-B.png)
血磷与钙代谢（`P` / `Ca` / `TmP/GFR`）、致病调磷与内分泌（`FGF23` / `iPTH` / `1,25(OH)2D`）、骨转换与肾功能（`ALP` / `Cr`）多组分开画；不同医院/方法不合并不连线，只标末点数值。

![PMT 肿瘤排查与手术时间线（B 档案）](docs/screenshots/v0.1-04-timeline-B.png)
微小间叶肿瘤（PMT）68Ga-DOTATATE PET/CT、手术探查切除与病理活检节点分层展示；私密记录不进看板聚合。

![指标卡 3D 翻面](docs/screenshots/v0.1-05-metric-flipped.png)
卡片正面是最近值/可比差值/次数/来源，背面固定高度翻转出趋势折线；方法变化自动拆组断线。

![服药记录折叠卡（收起）](docs/screenshots/v0.1-06-fold-collapsed.png)
![服药记录折叠卡（展开）](docs/screenshots/v0.1-07-fold-expanded.png)
口服中性磷酸盐每日多剂次与骨化三醇替代治疗按折叠卡记录，照抄处方原话，不做剂量换算与疗效推断。

![疾病概要整页](docs/screenshots/v0.1-08-disease-primer.png)
四段整页面板，Esc 与返回键一层一退，关闭后焦点回到触发按钮。

![报告详情整页视图](docs/screenshots/v0.1-09-page-view.png)
报告/登记页走整页视图：返回与关闭双入口，历史栈只退一层。

![临床研究检索](docs/screenshots/v0.1-10-clinical-search.png)
真实快照 233 条（直接相关 29 条，2026-11-22 采集）；检索按条件排序不掺分数，匹配页给「n/m 项对得上」分母与证据链三态。

## 怎么用

1. **装机态（推荐）**：在 DSH Desktop 安装本包后打开；业务资料默认落在 `dshHomePath('tio')`，顶栏「配置目录」可改（主目录/桌面/下载根/tmp 会被硬拒）。
2. **记排查**：致病小肿瘤排查 → 记一次排查 → 填开始/结束/部位自述（如足部、股骨、鼻腔鼻窦微小病灶）/显像或病理原话 → 保存到本机数据库。
3. **归档化验**：化验与指标 → 记一笔 → 指标（`P` / `Ca` / `TmP/GFR` / `FGF23` / `iPTH` / `1,25(OH)2D` / `ALP` / `Cr`）/日期/数值/方法/机构；缺项留空。
4. **记服药**：替代治疗 → 记服药日志 → 日期/中性磷酸盐与骨化三醇每日剂次与原话/胃肠道反应与副作用备注。
5. **门诊前**：复诊准备 → 问题清单收集想问的问题（可标私密）→ 档案总览导出带走。
6. **新建我的档案**：侧栏档案按钮 → 切换档案 → ＋ 新建我的档案 → 填名称/标签 → 创建后自动切换（写入 sqlite，`is_demo=0`，与演示档案并存，演示档案不可删）。
7. **看疾病概要**：顶栏「?」或首页状态卡 → 整页四段。
8. **看研究**：临床研究 → 匹配/检索/收藏三步；登记状态一律「未核实」，是否适合你问医生。

## 数据与口径

- 数据只存本机（SQLite + 用户资料目录）；卸载不删除资料目录。
- 演示档案 A/B 为**合成示例**并明示标注；新建档案从空记录开始，与演示数据隔离（`is_demo=0` 标记）。
- 私密记录三出口（导出/摘要预览/AI 上下文）代码级过滤；页面标注「N 条中私密 M 条未计入」。
- 无判读列：没有诊断/分级/疗效字段；「稳定随访第 N 天」等派生值读时计算，不落库。
- 医学阈值一律【待核】占位（0 临床审核）；来源台账 `docs/SOURCES-LEDGER.md`（S01–S08）。
- 临床试验快照：`research/tio/` 四件套（manifest/jsonl/sqlite/README），233 条 · 直接相关 29 条 · 检索词命中才进池，不等于全库扫描。

## 开发与验证

```bash
npm install
npm run check        # 语法+合同+检查链+单测（exit 0）
npm run audit        # 家族一致性审计（44/44 通过）
npm run build        # 构建客户端与同步静态资源
npm start -- --root <用户资料目录>   # 独立启动开发版（硬拒主目录/桌面/下载根/tmp）
node scripts/probe-tio-m2.mjs
node scripts/probe-disease-primer.mjs --url http://127.0.0.1:8124/prototypes/v0.2/index.html
node scripts/probe-page-view.mjs --url http://127.0.0.1:8123/prototypes/v0.2/index.html
```

- 文档套装：SPEC / USER-RESEARCH / SCENARIOS / PATIENT-FLOW / DIFF-MATRIX / INTERACTION-DESIGN / CLINICAL-DATA / DEV-REQUIREMENTS。
- 闸口签认：docs/signoffs/（自动签认，全部待晨审追认）。
- M7/M8 发布与 BACKLOG 回填草稿冻结在 docs/release-draft/，未获明确授权不执行。

---

初始化来源记录见 `.dsh-wb-starter.json`。许可证、作者由项目维护者确认后填写；模板默认为 private/UNLICENSED。感谢小x宝社区、DataElement 社区，以及 sam / hhx / 繁华的 ❤️ 贡献。
