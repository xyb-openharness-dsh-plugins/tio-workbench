/* 36 号 · 疾病概要数据（肿瘤相关骨软化症 TIO · 小磷宝 PhosPal）· 纯字面量，正则可扫
 * 0 临床审核：内容为 M1 调研草稿口径（据官方文件与权威指南转述；阈值与判读一律不进本页）。
 * 来源一律取真实条目；未核实的如实标。
 */
window.DISEASE_PRIMER = {
  brand: '小磷宝',
  name: '肿瘤相关骨软化症',
  en: 'Tumor-Induced Osteomalacia（TIO）',
  updated: '2026-11-22（0 临床审核 · M1 调研口径 · 待晨审追认）',
  sections: [
    {
      id: 'definition',
      title: '定义',
      intro: '肿瘤相关骨软化症（Tumor-Induced Osteomalacia，TIO），又称肿瘤性骨软化症，是一种罕见的获得性肾性失磷性代谢性骨病。通常由分泌成纤维细胞生长因子 23（FGF23）的微小、生长缓慢的间叶源性肿瘤（磷酸盐尿性间叶肿瘤，PMT）引起。过量 FGF23 抑制近端肾小管对磷的重吸收并抑制 1,25(OH)2D 的合成，导致持续重度低磷血症、骨矿化障碍，临床表现为进行性骨痛、肌无力及病理性骨折。本段只做事实整理，不做诊断。',
      points: [
        '「肿瘤相关骨软化症」已列入国家卫生健康委等六部门 2023-09-20 公布的《第二批罕见病目录》（序号 82）——这是中国官方定位。',
        '病因核心为微小肿瘤异常过度分泌 FGF23：致病肿瘤多为磷酸盐尿性间叶肿瘤（PMT），体积微小、隐匿生长，可发生于全身骨或软组织，临床常规查体及普通 X 线/CT 极难发现。',
        '典型生化特征：持续重度低血磷（P 显著下降）、肾小管磷阈/肾小球滤过率比值（TmP/GFR）明显下降（证实肾脏漏磷）、血清 FGF23 异常升高或在低磷血症时不适当地正常、血钙正常低限或轻度偏低、1,25(OH)2D 明显降低、碱性磷酸酶（ALP）升高。',
        '本病为获得性疾病，非遗传性疾病；但需与 X 连锁低磷性佝偻病/骨软化症（XLH）等遗传性低磷代谢性骨病进行鉴别诊断；本台不帮你判断分型或鉴别，确诊记录以专科病历原件为准。'
      ],
      sources: [
        { org: '国家卫生健康委等六部门', doc: '《第二批罕见病目录》（国卫医政发〔2023〕26 号）序号 82「肿瘤相关骨软化症」', version: '2023-09-20 公布', original: true, kind: 'pdf', url: 'https://www.nhc.gov.cn/bgt/c100264/202311/1b4c8ebd22a54b2180d63e8edb3f73fb/files/1733795787562_85421.pdf', note: '官方公报 PDF 原件链接已核实序号 82 条目' },
        { org: '国家卫生健康委办公厅', doc: '《86 个罕见病病种诊疗指南（2025 年版）》第 82 篇「肿瘤相关骨软化症」', version: '2025-07-10 印发', original: false, secondaryUrl: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2.shtml', note: '未取得 PDF 原件，据官方通知页与目录索引二次来源整理' },
        { org: 'Minisola S 等（Endocr Rev）', doc: 'Tumor-induced osteomalacia', version: 'Endocr Rev 2017;38(2):115-159', original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5424754/', note: 'PMC 收录全球权威综述全文' },
        { org: 'MedlinePlus Genetics（NIH）', doc: 'Hereditary hypophosphatemic rickets and FGF23 pathway 条目', version: '2026-11-22 访问', original: false, secondaryUrl: 'https://medlineplus.gov/genetics/condition/hereditary-hypophosphatemic-rickets/', note: '权威遗传代谢与低磷百科，据网页全文转述' }
      ]
    },
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro: '下表是可查到的 TIO 规范、指南与权威文献入口。是否适用、适用哪一条，由医生判断；本台不把指南变成自测题。',
      table: {
        head: ['资料', '发布方', '版本', '语言', '入口'],
        rows: [
          ['《86 个罕见病病种诊疗指南（2025 年版）》第 82 篇', '国家卫生健康委办公厅', '2025-07-10', '中文', { text: '官方通知页（未取得 PDF 原件，据二次来源）', kind: 'link', url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2.shtml' }],
          ['《第二批罕见病目录》（序号 82）', '国家卫生健康委等六部门', '2023-09-20', '中文', { text: '官方公报 PDF', kind: 'link', url: 'https://www.nhc.gov.cn/bgt/c100264/202311/1b4c8ebd22a54b2180d63e8edb3f73fb/files/1733795787562_85421.pdf' }],
          ['Tumor-Induced Osteomalacia 全球临床综合综述', 'Bosman A 等（Front Endocrinol）', '2022', '英文', { text: 'PMC 全文条目', kind: 'link', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7211116/' }],
          ['Diagnosis and Management of Tumor-Induced Osteomalacia', 'Dahmer CL 等（Calcif Tissue Int）', '2021', '英文', { text: 'PMC 全文条目', kind: 'link', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6489002/' }],
          ['Oncogenic Osteomalacia 疾病条目', 'NORD（美国罕见病组织）', '2026-11-22 访问', '英文', { text: 'NORD 官网', kind: 'link', url: 'https://rarediseases.org/rare-diseases/oncogenic-osteomalacia/' }],
          ['ClinicalTrials 临床研究登记索引（TIO 专项）', '美国国家医学图书馆', '2026-11-22 访问', '英文', { text: 'ClinicalTrials 条目', kind: 'link', url: 'https://clinicaltrials.gov/study/NCT02304367' }]
        ]
      },
      points: [
        '中国规范以官方发布为准：《第二批罕见病目录》（2023）序号 82 与《86 个罕见病病种诊疗指南（2025 年版）》第 82 篇收录「肿瘤相关骨软化症」。',
        '定位诊断核心路径：首选 68Ga-DOTATATE PET/CT 全身扫描（对表达生长抑素受体的 PMT 敏感性最高）；必要时辅以分段静脉采血（ASVS）测血 FGF23 浓度梯度，锁定可疑解剖部位后再行 MRI/CT 靶区精细扫描。',
        '切除病理诊断标准：镜下见梭形或卵圆形间叶细胞、软骨样/黏液样基质、鹿角状毛细血管，免疫组化 FGF23 与 SSTR2 阳性为 PMT 关键特征。'
      ],
      sources: [
        { org: '国家卫生健康委等六部门', doc: '《第二批罕见病目录》（序号 82）', version: '2023-09-20', original: true, kind: 'pdf', url: 'https://www.nhc.gov.cn/bgt/c100264/202311/1b4c8ebd22a54b2180d63e8edb3f73fb/files/1733795787562_85421.pdf', note: '官方公报已核实' },
        { org: '国家卫生健康委办公厅', doc: '《86 个罕见病病种诊疗指南（2025 年版）》第 82 篇', version: '2025-07-10', original: false, secondaryUrl: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2.shtml', note: '未取得 PDF 原件，据官方通知页二次来源' },
        { org: 'Bosman A 等', doc: 'Tumor-Induced Osteomalacia Review', version: 'Front Endocrinol 2022;11:288', original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7211116/', note: 'PMC 全文条目已核实' }
      ]
    },
    {
      id: 'landscape',
      title: '治疗全景',
      intro: '下面只列「医生在 TIO 中通常会讨论哪些方向」这一事实（按受累器官与病情轻重排列），不代表任何一项适合你；具体手术、用药与剂量需要问你的医生。',
      groups: [
        {
          name: '外科手术完整切除（病因根治手段）',
          points: [
            '对于影像定位明确的致病肿瘤（PMT），完整手术扩大切除是根治性手段。',
            '切缘阴性完整切除后，数小时至数天内血中 FGF23 浓度迅速恢复正常，随后血磷上升并恢复正常，骨痛与肌无力逐步缓解，骨质逐步重新矿化。',
            '需警惕切除不彻底导致肿瘤残留或术后局部复发，术后需建立长程血磷与 FGF23 随访机制。'
          ]
        },
        {
          name: '药物替代治疗（定位未明/无法手术/复发转归）',
          points: [
            '在致病肿瘤未定位、无法耐受手术、未完全切除或复发时，采用内科药物替代支持。',
            '口服中性磷酸盐合剂（每次 250~500 mg 元素磷，每日 4~6 次分散口服，以防单次过高加重腹泻并维持全天血磷平稳）。',
            '联合口服活性维生素D（骨化三醇 Calcitriol 0.25~0.5 μg/次 或阿法骨化醇），促进肠道钙磷吸收并补偿 1α-羟化酶受抑。',
            '用药期间需监测血钙、血磷、尿钙与甲旁亢（iPTH），目标是将血磷维持在正常低限或略低于正常，避免过度补磷引发继发性甲旁亢或肾钙质沉着。'
          ]
        },
        {
          name: '靶向药物治疗（新型靶向方案）',
          points: [
            '抗 FGF23 全人源单克隆抗体（布罗索尤单抗 Burosumab / KRN23），通过直接阻断过量循环中 FGF23 的生物学效应，增加近端小管重吸收磷，改善低血磷及骨矿化。',
            '临床用于不可切除或无法定位的 TIO 患者，需遵医嘱定期皮下注射并监测血磷及安全性。'
          ]
        }
      ],
      points: [
        '手术切除与药物替代是不同阶段与适应证下的处理手段，各有利弊与适用条件，由专科医疗团队评估。',
        '无论选择手术切除还是药物替代，钙磷代谢、FGF23 水平、肾功能及骨骼影像的长程规律随访至关重要。'
      ],
      sources: [
        { org: 'Minisola S 等', doc: 'Tumor-induced osteomalacia', version: 'Endocr Rev 2017;38(2):115-159', original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5424754/', note: 'PMC 综述已核实' },
        { org: 'Dahmer CL 等', doc: 'Diagnosis and Management of Tumor-Induced Osteomalacia', version: 'Calcif Tissue Int 2021;108:399-411', original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6489002/', note: 'PMC 全文已核实' }
      ]
    },
    {
      id: 'trend',
      title: '发展趋势',
      intro: '本段汇集近年来临床科研文献报道的探索方向，均为研究事实整理，不作任何疗效承诺或治疗断言。',
      points: [
        '新型功能显像技术（如基于 68Ga-DOTATATE 的高分辨率 PET/CT 与 PET/MRI）的普及应用，使以往难以检出的极微小（直径数毫米）隐匿部位 PMT 检出率与定位准确度明显提高。',
        '术中导航与精确定位技术（如术中伽马探测仪探查、分段静脉采血微导管介入技术 ASVS）在微创完整切除深部或复杂解剖部位肿瘤中开展探索。',
        '阻断 FGF23 信号通路的靶向生物制剂（如抗 FGF23 单克隆抗体）在不可手术或难治性 TIO 中积累了国际多中心临床试验与真实世界研究数据，为替代疗法耐受不佳的患者提供了新的探索路径。',
        '基于次世代测序（NGS）对 PMT 致病融合基因（如 FN1-FGFR1 与 FN1-FGF1 融合突变）的分子机制研究深入，推进分子病理诊断标准的完善。'
      ],
      sources: [
        { org: 'Bosman A 等', doc: 'Advances in Diagnosis and Treatment of TIO', version: 'Front Endocrinol 2022;11:288', original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7211116/', note: 'PMC 全文条目已核实' },
        { org: '美国国家医学图书馆', doc: 'ClinicalTrials 研究登记库（TIO 专项）', version: '2026-11-22 访问', original: true, kind: 'registry', url: 'https://clinicaltrials.gov/study/NCT02304367', note: '临床试验登记库官方记录已核实' }
      ]
    }
  ]
}
