# research/tio · 肿瘤相关骨软化症（TIO）临床试验快照（M4）

- 采集时间：2026-11-22（snapshotDate 见 manifest.json）
- 唯一入口：unified-trial-mcp（MCP stdio；采集脚本 `scripts/fetch-tio-trials-2026.mjs`）
- 查询词：
  1. `肿瘤相关骨软化症`（中文标准名）
  2. `肿瘤性骨软化症`（中文临床常见别名）
  3. `Tumor-induced osteomalacia`（英文标准名）
  4. `Tumor induced osteomalacia`（英文变体）
  5. `Phosphaturic mesenchymal tumor`（致病肿瘤 PMT 病理名）
  6. `低血磷性骨软化症`（获得性低血磷上位概念）
  7. `Hypophosphatemic osteomalacia`（获得性低血磷英文上位词）
- 快照总数：**233 条**（合并前 233 条；按来源分布：`chinadrugtrials=201`，`ictrp=32`）；**标题直接相关 29 条**（标题匹配 `/osteomalacia|tumor[- ]induced|phosphaturic|fgf[- ]*23|burosumab|低血磷|骨软化|间叶瘤/i`）。
- 通道终态汇总（7 个查询词 × 6 个通道 = 42 行 `source_statuses`）：
  - `chinadrugtrials`：SUCCESS（命中 201 条）
  - `ictrp`：SUCCESS（英文词命中 32 条）
  - `xyb_chinadrugtrials_archive`：NO_RESULTS（本地归档范围无命中）
  - `ctv`：NO_RESULTS
  - `chictr_online`：**FAILED**（上游连接异常，**不算「查过」、不计入覆盖率**）
  - `chictr_pancreatic_archive`：NEEDS_SETUP（仅胰腺癌覆盖）
- 快照四件套：
  1. `manifest.json`（元数据与各文件 sha256 校验）
  2. `trials-2026.jsonl`（233 条结构化试验记录，NDJSON 格式）
  3. `tio_trials_2026.sqlite`（SQLite 关系库，含 `trials` 表与 `source_statuses` 表）
  4. `README.md`（本说明文件）
- 对账命令：`node scripts/check-trial-snapshot.mjs research/tio`（确保 `manifest.recordCount === jsonl 行数 === sqlite trials 行数 === 233`）。
- 诚信与医学边界：
  - 登记 ≠ 有效 ≠ 安全 ≠ 可入组；状态一律标注「登记状态，未核实」。
  - 检索词命中才进候选池，不等于没有其他相关基础研究；临床试验检索仅供就诊参考，禁止替代专业医疗决策。
