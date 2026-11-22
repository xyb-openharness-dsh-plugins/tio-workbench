# 临床数据与试验快照台账 · 小磷宝 PhosPal（肿瘤相关骨软化症工作台）

> **0 临床审核 · 0 患者访谈**：本文件汇总结算 M1 医学证据边界与 M4 临床研究快照（`research/tio/` 四件套）口径。

## 一、十主题医学约束摘要（详见 `docs/SOURCES-LEDGER.md`）

| 主题 | 核心事实边界 | 产品约束（K1–K6 红线） |
| --- | --- | --- |
| T1 定义与机制 | 获得性低磷骨软化症，多由微小良性间叶组织肿瘤（磷酸盐尿性间叶肿瘤 PMT）异位过量分泌成纤维细胞生长因子 23（FGF23）引起，导致近端肾小管排磷过多（TmP/GFR 显著下降）、活性维生素 D 合成受抑，进而出现严重低血磷、广泛进行性骨矿化障碍与肌无力 | 不自动诊断，不推断病因分型，仅原样抄录确诊病历与病理原话 |
| T2 核心化验四组 8 项指标 | ① `phos_ca`（血磷 P、空腹钙 Ca、TmP/GFR）② `endocrine`（FGF23、iPTH、1,25(OH)2D）③ `turnover_renal`（碱性磷酸酶 ALP、血肌酐 Cr）④ `routine_elec`（血常规与电解质） | 四组指标独立建模；不同实验室与检测方法（如 FGF23 的 cFGF23 vs iFGF23、ELISA vs 化学发光）分可比组，跨组不合并、不连线 |
| T3 致病小肿瘤 PMT 排查 | 责任肿瘤绝大多数为良性或低度恶性 PMT，体积微小（常数毫米至 1–2 厘米），可潜伏于全身骨骼与软组织；生长抑素受体显像（68Ga-DOTATATE PET/CT）为定位金标准，必要时辅以分段静脉采血（ASVS）测 FGF23 梯度 | 提供致病肿瘤排查折叠卡（记录 68Ga-DOTATATE 显像部位、SUVmax、大小、手术探查记录），只如实记录影像与病理原件，绝不推断未发现病灶位置 |
| T4 骨软化与肌肉肌力谱 | 广泛进行性全身负重骨与肋骨骨痛、假骨折（Looser 带）、下肢肌无力（鸭步/站立困难）、严重者身高变矮脊柱畸形；长期误诊率极高（常误诊为骨质疏松、强直性脊柱炎、风湿关节炎） | 疼痛与活动障碍日志记录受累部位与自述，不内置患者自测诊断题，不作误诊倾向性判定 |
| T5 根治手术与术后血磷复常 | 完整手术扩大切除 PMT 是目前唯一根治手段；彻底切除后血清 FGF23 迅速骤降，血磷在数小时至数天内迅速回升至正常 | 记录手术时间、切缘情况及术后即刻血磷/FGF23 动态复查，不生成“已治愈/复发率高低”式算法断言 |
| T6 口服中性磷酸盐+骨化三醇日常服药 | 未定位、无法手术或术后残留者，需口服中性磷酸盐合剂（Joulie 液或片剂，每日 4–6 次频服）+ 骨化三醇（Calcitriol）联合替代治疗；口服磷易引起恶心/腹泻 | 32 号折叠卡按次记录每次口服磷（毫克/毫升/片）与骨化三醇微克数、随餐时间与胃肠不适，不自动计算或调整剂量 |
| T7 安全监测红线 | 长期服用中性磷酸盐需防范**继发性/三发性甲状旁腺功能亢进**（血 iPTH 升高）以及**高尿钙与肾脏钙盐沉积/肾结石**（需监测 24h 尿钙、血肌酐与泌尿系 B 超） | 就诊准备单提供「服药安全性监测核对清单」（iPTH、24h 尿钙、血肌酐、肾脏超声），阈值照抄医院参考区间 |
| T8 靶向生物制剂与前沿疗法 | 抗 FGF23 单抗布罗索尤单抗（Burosumab / Crysvita）境外已获批用于无法手术切除或病灶未定位的 TIO 患者，阻断过量 FGF23 | 中国 NMPA 批准状态与医保报销严格标【待核】，不从境外审批外推中国内科处方权 |
| T9 骨愈合与康复防护 | 骨软化完全矿化修复通常需要术后 6–12 个月持续平衡；活动需防范跌倒与二次病理性骨折 | 康复记录专注日常行动能力记录与防护核对，不推荐高风险对抗运动 |
| T10 中国规范与快照事实 | 《第二批罕见病目录》#82（2023）、《86 个罕见病病种诊疗指南（2025 年版）》#82「肿瘤相关骨软化症」、《中国低血磷性佝偻病/骨软化症诊疗指南》；临床试验实采快照见 `research/tio/`（233 条） | 官方原件 PDF 未取得如实声明；试验登记一律标「登记状态，未核实」 |

## 二、M4 临床试验快照事实（`research/tio/` 四件套）

- **采集入口**：`scripts/fetch-tio-trials-2026.mjs`（唯一入口 `unified-trial-mcp` MCP stdio，快照日期 `2026-11-22`）。
- **查询词口径**（7 个标准与扩展词）：
  1. `肿瘤相关骨软化症`（中文标准名）
  2. `肿瘤性骨软化症`（中文临床常见别名）
  3. `Tumor-induced osteomalacia`（英文标准名）
  4. `Tumor induced osteomalacia`（英文变体）
  5. `Phosphaturic mesenchymal tumor`（致病肿瘤 PMT 病理名）
  6. `低血磷性骨软化症`（获得性低血磷上位概念）
  7. `Hypophosphatemic osteomalacia`（获得性低血磷英文上位词）
- **实测数字**：
  - `manifest.recordCount` = `trials-2026.jsonl` 行数 = `tio_trials_2026.sqlite` `trials` 表行数 = **233 条**（按来源：`chinadrugtrials=201`、`ictrp=32`）。
  - 标题相关命中（`/osteomalacia|tumor[- ]induced|phosphaturic|fgf[- ]*23|burosumab|低血磷|骨软化|间叶瘤/i`）= **29 条**（`relevant=29`）。
  - `source_statuses` 表 = **42 行**（7 个查询词 × 6 个通道）。
- **逐通道终态**：
  - `chinadrugtrials`：`SUCCESS`（中文与英文查询词均有效响应，共 201 条）
  - `ictrp`：`SUCCESS`（英文查询词成功召回 32 条；中文词 unavailable 返回 FAILED，如实记录）
  - `xyb_chinadrugtrials_archive`：`NO_RESULTS`（本地静态归档在此疾病口径下无命中）
  - `ctv`：`NO_RESULTS`（无命中）
  - `chictr_online`：**`FAILED`**（`UPSTREAM_UNKNOWN_ERROR`，上游网络连接异常，**不算“查过”、不计入覆盖率**）
  - `chictr_pancreatic_archive`：`NEEDS_SETUP`（`PATH_MISSING`，仅胰腺癌语料覆盖）
- **四件套对账**：`research/tio/{manifest.json, trials-2026.jsonl, tio_trials_2026.sqlite, README.md}`；由 `node scripts/check-trial-snapshot.mjs research/tio` 强制对账 `manifest.recordCount === jsonl 行数 === sqlite trials 行数`（233 = 233 = 233）。
- **界面三处同口径展示**：
  1. 临床研究·匹配页卡头：展示「已载 N 条 / 快照 233 条 · 相关 29 条 · 不是全库扫描」+ 快照日期 `2026-11-22`；明写「检索词命中才进池、不等于没有其他研究」。
  2. 临床研究·检索页：按关键词/状态/阶段/地区筛选，**按条件排、不掺分数（0 个 `%`）**。
  3. 设置·临床数据库 tab：逐通道展示 `sourceStatuses` 终态（`SUCCESS / NO_RESULTS / FAILED / TIMEOUT / NEEDS_SETUP`），**`FAILED`（`chictr_online`）不算“查过”、不计入覆盖率**。
- **诚实边界**：演示数据中的示例研究显式标记 `fictional: true`（不含真实可用登记号），与真实快照 `realSample` 严格分离；所有登记条目均附 `honestyNote`（含「未核实」「需人工核对」「快照会过期」）。
