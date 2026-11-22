# 开发计划 · 小磷宝 PhosPal（肿瘤相关骨软化症工作台 · M0–M9）

## 认领与选择理由

- **病种定位**：肿瘤相关骨软化症（Tumor-Induced Osteomalacia, TIO）及致病微小肿瘤（Phosphaturic Mesenchymal Tumor, PMT），为罕见获得性低血磷骨软化症。
- **选择理由**：
  1. TIO 是一类由致病微小肿瘤过量分泌 FGF23 导致肾小管重吸收磷障碍的副肿瘤综合征，临床表现为严重多发骨痛、活动受限、假骨折与骨质疏松；
  2. 临床核心痛点在于「致病微小肿瘤极难定位」与「手术切除责任肿瘤后可获得临床治愈」；未定位或无法手术期间需长期口服中性磷酸盐每日多剂次与活性维生素D替代治疗；
  3. 随访数据围绕四组 8 项指标（血磷、空腹钙、TmP/GFR、FGF23、iPTH、1,25(OH)2D、ALP、血肌酐）展开，高度结构化；
  4. PMT 多模态影像排查（68Ga-DOTATATE PET/CT、奥曲肽显像、静脉分段取血 ASVS 等）与手术切除病理记录是其独特业务线，与已有罕见病工作台差异化明确。
- **样板与底本**：
  - 视觉与设计系统：小友宝 / 小橙宝 / 小肺宝 体系；
  - 临床试验快照：`unified-trial-mcp` 四通道实测（233 条快照存入 `research/tio/`）；
  - 全链工程与 MinerU 六部件底本：六部件完整闭环、原生 AI 对话面板 9 条契约。

## 里程碑推进表（M0–M9）

| 里程碑 | 目标与交付物 | 验收标准 | 闸口 |
| --- | --- | --- | --- |
| M0 骨架 | 仓工程初始化、`cordis.patch.yml` 补 `config.root: !!js dshHomePath('tio')` + 基础契约 | 文件齐备、无跨仓残留病种名 | — |
| M1 调研与 SPEC | 10 主题医学约束、用户研究、家族对比与 `DIFF-MATRIX.md` | 重名率实测数、K1–K6 红线落文档 | G1 |
| M2 原型 | `prototypes/v0.2/` 八件套（两套合成档案 A/B、核心指标监测卡、PMT 排查时间线、35 号临床试验三子页、MinerU 导入解析子页与设置、疾病概要三件套、风格预览） | 探针全绿、`check-probe-coverage` 22 条叶子全覆盖 | G2 |
| M3 数据模型 | `schema/0001_initial.sql` + `0002_app_setting.sql` + `freeze-contract.md`（sha256 账本）+ 判读列 0 断言 | `check-schema-words` 0 命中、迁移单测全过 | G3 |
| M4 临床库 | `scripts/fetch-tio-trials-2026.mjs` → `research/tio/` 四件套（233 条试验） | `manifest = jsonl = sqlite` 三方计数一致、`check-trial-snapshot` PASS | — |
| M5 开发版 | `dsh/` 服务层（八类写入 + 目录选择 + 临床匹配 + MinerU 六部件）+ `src/client.js` → `lib/client.js`（原生 AI 面板九条契约）+ `migrate-public.mjs` + 单测全套 | 六件门禁全 exit 0、`npm run check` / `npm test` / `npm run audit` 全绿 | V1 |
| M6 装机与 D1–D4 | D1 六门禁 → D2 独立体检 → D3 验收自修 → D4 `npm pack` + 装入本机 DSH Desktop `profiles/web` + `check-profile.mjs` 核验 | 装机副本 `check-profile` 通过 | V2/V3 |
| M7/M8 冻结草稿 | `docs/release-draft/` 备妥 Release Notes 与 BACKLOG 状态回填草稿 | 草稿落盘，未经授权不公开发布 | — |
| M9 经验回流 | 本轮实战新发现回流与文档完善 | 自检与单测全绿 | — |
