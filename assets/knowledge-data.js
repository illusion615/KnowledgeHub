// ======================================
// Knowledge Tree — 唯一数据源（邻接表）
// ======================================
//
// 维护规则：
//   - parentId: null → 根节点（顶级主题，渲染为最大星球）
//   - parentId: 'xxx' → 挂在 id=xxx 节点下，层级无限制
//   - type: 'topic' → 分支节点，可展开，Galaxy 渲染为球体
//   - type: 'article' → 叶子节点，有 url，Galaxy 渲染为小点
//
// 添加新知识点：
//   1. 创建 posts/{slug}/index.html
//   2. 在下方数组末尾加一条 { id, parentId, type:'article', ... }
//
// 添加新分类/分组：
//   加一条 { id, parentId, type:'topic', label:{zh,en}, color }
//
// Galaxy 渲染参数：
//   - orbitIndex: 仅根节点需要（0/1/2/3 → 决定绕中心第几条轨道）
//   - phase: 初始角度（弧度），错开避免重叠
//   - speed: 公转速度倍率
//   - relations: 文章间关联线（hover 时显示）
//
var knowledgeTree = [

  // ════════════════════════════════════════
  // 根节点（顶级主题）
  // ════════════════════════════════════════
  {
    id: 'ai-engineering-practice',
    parentId: null,
    type: 'topic',
    label: { zh: 'AI研究', en: 'AI Research' },
    color: '#0d8f8c',
    orbitIndex: 0, phase: 2.4, speed: 0.5
  },
  {
    id: 'microsoft-ai',
    parentId: null,
    type: 'topic',
    label: { zh: 'Microsoft AI', en: 'Microsoft AI' },
    color: '#7c3aed',
    orbitIndex: 1, phase: 1.0, speed: 0.55
  },
  {
    id: 'ai-project-practice',
    parentId: null,
    type: 'topic',
    label: { zh: 'AI项目实践', en: 'AI Project Practice' },
    color: '#0f766e',
    orbitIndex: 2, phase: 5.1, speed: 0.5
  },

  // ════════════════════════════════════════
  // 二级分组
  // ════════════════════════════════════════
  {
    id: 'ai-research-model',
    parentId: 'ai-engineering-practice',
    type: 'topic',
    label: { zh: '模型', en: 'Models' },
    color: '#0ea5e9',
    phase: 0.1, speed: 0.9
  },
  {
    id: 'ai-research-vibe-coding',
    parentId: 'ai-engineering-practice',
    type: 'topic',
    label: { zh: 'Vibe Coding', en: 'Vibe Coding' },
    color: '#14b8a6',
    phase: 1.4, speed: 0.88
  },
  {
    id: 'ai-industry-watch',
    parentId: 'ai-engineering-practice',
    type: 'topic',
    label: { zh: 'AI 时事雷达', en: 'AI News Radar' },
    color: '#38bdf8',
    phase: 2.0, speed: 0.87
  },
  {
    id: 'ai-research-agent',
    parentId: 'ai-engineering-practice',
    type: 'topic',
    label: { zh: '智能体', en: 'Agents' },
    color: '#f97316',
    phase: 2.9, speed: 0.86
  },
  {
    id: 'fc-agentic',
    parentId: 'ai-engineering-practice',
    type: 'topic',
    label: { zh: 'Function Calling & Agentic', en: 'Function Calling & Agentic' },
    color: '#6366f1',
    phase: 4.5, speed: 0.84
  },
  {
    id: 'multi-agent-swarm-practices',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: '多智能体蜂群协作：从行业进展到可落地的最佳实践',
      en: 'Multi-Agent Swarm Collaboration: Industry Progress and Practical Engineering Patterns'
    },
    summary: {
      zh: '基于已复核的官方工程文档与多智能体失败研究，用技术选型案例解释模式选择、产物共享、单写者、权限隔离、成本和可验证交付。',
      en: 'Uses verified engineering documentation and multi-agent failure research to explain topology selection, artifact sharing, single-writer boundaries, permissions, costs, and verified delivery.'
    },
    tags: ['Multi-Agent', 'Agent Swarm', 'Orchestration', 'AI Engineering', 'Best Practices'],
    date: '2026-11-02',
    url: 'posts/multi-agent-swarm-practices/index.html',
    color: '#6366f1',
    phase: 4.7, speed: 0.85,
    relations: ['enterprise-agent-arch', 'pi-coding-harness', 'mcp-principles-development', 'fc-engineering-optimization']
  },
  {
    id: 'claw-code',
    parentId: 'ai-research-agent',
    type: 'topic',
    label: { zh: 'Claw Code', en: 'Claw Code' },
    color: '#fb923c',
    phase: 2.5, speed: 0.84
  },
  {
    id: 'copilot-studio',
    parentId: 'microsoft-ai',
    type: 'topic',
    label: { zh: 'Copilot Studio', en: 'Copilot Studio' },
    color: '#9333ea',
    phase: 0.4, speed: 0.9
  },
  {
    id: 'ignite-2026',
    parentId: 'microsoft-ai',
    type: 'topic',
    label: { zh: 'Microsoft Ignite 2026', en: 'Microsoft Ignite 2026' },
    color: '#ea580c',
    phase: 1.9, speed: 0.82
  },
  {
    id: 'power-apps',
    parentId: 'microsoft-ai',
    type: 'topic',
    label: { zh: 'Power Apps', en: 'Power Apps' },
    color: '#742fa5',
    phase: 3.2, speed: 0.85
  },
  {
    id: 'power-platform',
    parentId: 'microsoft-ai',
    type: 'topic',
    label: { zh: 'Power Platform', en: 'Power Platform' },
    color: '#8b5cf6',
    phase: 3.9, speed: 0.84
  },
  {
    id: 'business-ai-solution',
    parentId: 'microsoft-ai',
    type: 'topic',
    label: { zh: 'Business AI Solution', en: 'Business AI Solution' },
    color: '#a855f7',
    phase: 5.0, speed: 0.84
  },
  {
    id: 'agentic-crm-solution',
    parentId: 'business-ai-solution',
    type: 'topic',
    label: { zh: 'Agentic CRM Solution', en: 'Agentic CRM Solution' },
    color: '#b56cf5',
    phase: 5.1, speed: 0.85
  },
  {
    id: 'agentic-crm',
    parentId: 'agentic-crm-solution',
    type: 'topic',
    label: { zh: 'Agentic Sales', en: 'Agentic Sales' },
    color: '#c084fc',
    phase: 5.2, speed: 0.86
  },
  {
    id: 'agentic-service',
    parentId: 'agentic-crm-solution',
    type: 'topic',
    label: { zh: 'Agentic Service', en: 'Agentic Service' },
    color: '#818cf8',
    phase: 5.3, speed: 0.86
  },
  {
    id: 'agentic-service-mobile',
    parentId: 'agentic-crm-solution',
    type: 'topic',
    label: { zh: 'Agentic Field Service', en: 'Agentic Field Service' },
    color: '#60a5fa',
    phase: 5.4, speed: 0.86
  },
  {
    id: 'industry-solution',
    parentId: 'business-ai-solution',
    type: 'topic',
    label: { zh: 'Industry Solution', en: 'Industry Solution' },
    color: '#d8b4fe',
    phase: 5.4, speed: 0.85
  },
  {
    id: 'ai-mud',
    parentId: 'ai-project-practice',
    type: 'topic',
    label: { zh: 'AI Mud', en: 'AI Mud' },
    color: '#e0b04b',
    phase: 4.1, speed: 0.82
  },
  {
    id: 'knowledge-hub',
    parentId: 'ai-project-practice',
    type: 'topic',
    label: { zh: 'Knowledge Hub', en: 'Knowledge Hub' },
    color: '#14b8a6',
    phase: 2.2, speed: 0.86
  },
  {
    id: 'aye-aye-captain',
    parentId: 'ai-project-practice',
    type: 'topic',
    label: { zh: 'Aye aye Captain', en: 'Aye aye Captain' },
    color: '#b11f4b',
    phase: 3.1, speed: 0.84
  },
  {
    id: 'aye-aye-captain-architecture-review',
    parentId: 'aye-aye-captain',
    type: 'article',
    title: {
      zh: 'Aye aye Captain 阶段架构评审：问题、方案与整改台账',
      en: 'Aye aye Captain Architecture Review: Findings, Options, and Remediation'
    },
    summary: {
      zh: '基于当前工作树的阶段评审：10 项发现、源码证据、方案取舍与整改台账，优先修复状态门禁、执行生命周期和目标偏差。',
      en: 'A source-grounded stage review: 10 findings, solution tradeoffs, and a remediation ledger covering state gates, execution lifecycle, and goal alignment.'
    },
    tags: ['Architecture Review', 'Local-First', 'Agent Engineering', 'SQLite', 'Quality Gates'],
    date: '2026-09-08',
    url: 'posts/aye-aye-captain-architecture-review/index.html',
    color: '#b11f4b',
    phase: 0.7, speed: 0.86,
    relations: []
  },

  // ════════════════════════════════════════
  // 文章 — Business AI Solution
  // ════════════════════════════════════════
  {
    id: 'copilot-studio-customer-innovation',
    parentId: 'business-ai-solution',
    type: 'topic',
    label: { zh: 'Agentic AI Innovation Accelerator', en: 'Agentic AI Innovation Accelerator' },
    color: '#0d8f8c',
    phase: 5.5, speed: 0.86
  },
  {
    id: 'agentic-ai-innovation-governance',
    parentId: 'copilot-studio-customer-innovation',
    type: 'topic',
    label: { zh: '治理', en: 'Governance' },
    color: '#c9a227',
    phase: 1.1, speed: 0.87
  },
  {
    id: 'copilot-studio-innovation-activation-program',
    parentId: 'copilot-studio-customer-innovation',
    type: 'article',
    title: {
      zh: 'Agentic AI Innovation Accelerator',
      en: 'Agentic AI Innovation Accelerator'
    },
    summary: {
      zh: '基于 Deloitte 证据分析 AI ROI 挑战与根因，并用五阶段、五道决策闸推进试点验证和 CoE 交接。',
      en: 'A Deloitte-grounded diagnosis of AI ROI barriers, followed by a five-phase, five-gate path to pilot evidence and CoE handoff.'
    },
    tags: ['Copilot Studio', 'Customer Enablement', 'Operating Guide', 'AI Innovation', 'Decision Gates', 'CoE'],
    date: '2026-08-14',
    url: 'posts/copilot-studio-innovation-activation-program/index.html',
    color: '#0d8f8c',
    phase: 0.4, speed: 0.88,
    relations: ['agentic-business-process-platform', 'agentic-ai-adoption', 'copilot-studio-overview']
  },
  {
    id: 'agentic-ai-innovation-governance-guide',
    parentId: 'agentic-ai-innovation-governance',
    type: 'article',
    title: {
      zh: 'Copilot Studio Agent 企业治理体系：平台基座与专项控制',
      en: 'Copilot Studio Agent Enterprise Governance: Platform Foundation and Specialized Controls'
    },
    summary: {
      zh: '面向 CoE 与 IT：在项目启动前建立 Zone、环境、数据、访问、发布与监督规则。',
      en: 'For CoE and IT: establish zones, environments, data, access, release, and oversight rules before projects begin.'
    },
    tags: ['Copilot Studio', 'Agent Governance', 'Power Platform', 'CoE', 'Security'],
    date: '2026-08-27',
    url: 'posts/agentic-ai-innovation-governance/index.html',
    color: '#c9a227',
    phase: 1.2, speed: 0.87,
    relations: ['copilot-studio-innovation-activation-program', 'copilot-studio-agent-project-management', 'agentic-ai-adoption', 'power-platform-governance', 'copilot-studio-overview']
  },
  {
    id: 'copilot-studio-agent-project-management',
    parentId: 'agentic-ai-innovation-governance',
    type: 'article',
    title: {
      zh: 'Copilot Studio Agent 项目管理：在治理框架内交付',
      en: 'Copilot Studio Agent Project Management: Delivery Within Governance'
    },
    summary: {
      zh: '面向业务 Owner 和项目团队：在既定 Zone、环境和控制规则内申请、构建、测试、发布和运营 Agent。',
      en: 'For business owners and delivery teams: request, build, test, release, and operate agents within established zones and controls.'
    },
    tags: ['Copilot Studio', 'Agent Delivery', 'Project Management', 'ALM', 'Governance'],
    date: '2026-08-28',
    url: 'posts/copilot-studio-agent-project-management/index.html',
    color: '#0d8f8c',
    phase: 1.55, speed: 0.89,
    relations: ['agentic-ai-innovation-governance-guide', 'copilot-studio-innovation-activation-program', 'agentic-ai-adoption']
  },
  {
    id: 'agentic-ai-adoption',
    parentId: 'copilot-studio-customer-innovation',
    type: 'article',
    title: {
      zh: 'Agentic AI 导入实践：用成熟度模型规划企业落地',
      en: 'Agentic AI Adoption Practice: Planning Enterprise Rollout with a Maturity Model'
    },
    summary: {
      zh: '梳理企业导入 Agentic AI 的五级成熟度模型与五大能力支柱，规划从试点到规模化运营的落地节奏。',
      en: 'Maps the five maturity levels and capability pillars for enterprise agentic AI adoption, from pilot to scalable operations.'
    },
    tags: ['Agentic AI', 'Adoption', 'Maturity Model', 'Copilot Studio', 'Operating Model'],
    date: '2026-04-09',
    url: 'posts/agentic-ai-adoption-practice/index.html',
    color: '#14b8a6',
    phase: 0.6, speed: 0.87,
    relations: ['copilot-studio-innovation-activation-program', 'enterprise-agent-arch', 'agentic-skill-exec']
  },

  {
    id: 'evidence-grounded-rfp-review',
    parentId: 'business-ai-solution',
    type: 'article',
    title: {
      zh: 'Evidence-Grounded RFP Review：可追溯的企业招标文件智能审查方案',
      en: 'Evidence-Grounded RFP Review: An Auditable Enterprise Solution'
    },
    summary: {
      zh: '面向客户的 RFP 智能审查方案：业务挑战、目标收益、架构组件、产品配置与实施路线。',
      en: 'A customer-ready RFP review solution covering challenges, outcomes, architecture, products, benefits, and delivery.'
    },
    tags: ['RFP Review', 'Power Apps', 'Copilot Studio', 'Copilot Studio Workflow', 'Dataverse', 'SharePoint', 'Human-in-the-Loop', 'Document Intelligence'],
    date: '2026-07-29',
    url: 'posts/evidence-grounded-rfp-review/index.html',
    color: '#a855f7',
    phase: 0.42, speed: 0.88,
    relations: ['agentic-business-process-platform', 'power-platform-governance', 'dataverse-intelligence', 'copilot-studio-overview']
  },

  {
    id: 'agentic-business-process-platform',
    parentId: 'business-ai-solution',
    type: 'article',
    title: {
      zh: 'Agentic Business Process Platform：基于 Copilot Studio 的企业审批 Agent 平台',
      en: 'Agentic Business Process Platform: Approval Agents on Copilot Studio'
    },
    summary: {
      zh: '以 Copilot Studio 与 Dataverse 构建审批智能体平台，涵盖独立规则、动态任务、版本发布、运营与驻留条件，并提供产品及收益评估。',
      en: 'Connects extensible and fixed systems through source adapters, then unifies approvals with Copilot Studio Workflows, integration sizing, pricing, and ROI.'
    },
    tags: ['Copilot Studio', 'Copilot Studio Workflows', 'Source Integration', 'Desktop Flows', 'Power Pages', 'Human-in-the-Loop', 'Approvals', 'Dataverse', 'Business Process'],
    date: '2026-07-27',
    url: 'posts/agentic-business-process-platform/index.html',
    color: '#a855f7',
    phase: 0.44, speed: 0.87,
    relations: ['power-platform-governance', 'power-platform-pricing-quote-tool', 'dataverse-intelligence', 'agentic-crm-business-cycle']
  },

  {
    id: 'ai-era-build-route-decision',
    parentId: 'business-ai-solution',
    type: 'article',
    title: {
      zh: 'AI时代业务应用战法：基于微软业务平台的策略、方法与实践',
      en: 'AI-Era Business Application Playbook: Strategy, Method, and Practice on Microsoft Business Platforms'
    },
    summary: {
      zh: '四案例对照平台复用与自研责任，覆盖七层风险、参考架构、五年成本与选型判据；不提供通用实测占比。',
      en: 'Four cases: platform reuse vs custom duties; seven risk layers, reference architecture, five-year costs, selection criteria. No universal measured shares.'
    },
    tags: ['Power Platform', 'Copilot Studio', 'AI-Assisted Development', 'Platform Strategy', 'TCO', 'Governance'],
    date: '2026-09-02',
    url: 'posts/ai-era-build-route-decision/index.html',
    color: '#7c3aed',
    phase: 0.46, speed: 0.88,
    relations: ['agentic-business-process-platform', 'evidence-grounded-rfp-review', 'copilot-studio-innovation-activation-program', 'agentic-crm-business-cycle']
  },

  {
    id: 'agentic-crm-business-cycle',
    parentId: 'agentic-crm-solution',
    type: 'article',
    title: {
      zh: 'Agentic CRM：重构 AI 时代的客户经营',
      en: 'Agentic CRM: Reinventing Customer Operations for the AI Era'
    },
    summary: {
      zh: '以六阶段客户生命周期重定义 Agentic CRM，映射 24 个场景，并提供 ROI、启动时机与扩展规模的评估框架。',
      en: 'Frames Agentic CRM across six lifecycle stages, maps 24 scenarios, and provides a framework for ROI, launch timing, and scale decisions.'
    },
    tags: ['Agentic CRM', 'Customer Lifecycle', 'AI ROI', 'AI Scenario Map', 'BizApps', 'Microsoft Foundry'],
    date: '2026-07-17',
    url: 'posts/agentic-crm-business-cycle/index.html',
    color: '#a855f7',
    phase: 0.48, speed: 0.86,
    relations: ['agentic-sales-mobile-proposal', 'agentic-service-mobile-solution', 'dynamics-365-contact-center-ccaas', 'dataverse-intelligence']
  },

  {
    id: 'agentic-service-mobile-solution',
    parentId: 'agentic-service-mobile',
    type: 'article',
    title: {
      zh: 'Agentic Field Service：重构 Agent 赋能的现场服务',
      en: 'Agentic Field Service: Rebuilding Field Service Around Agents'
    },
    summary: {
      zh: '以一次上门完成服务为目标：串联当日排序、访前背景、过程中采集与关单确认，兼顾一次修复率与开票周期。',
      en: 'Aimed at completing service in one visit: day sequencing, pre-visit context, capture during work, and closure review, improving first-time fix and invoicing.'
    },
    tags: ['Power Platform', 'Field Service', 'Copilot Studio', 'Mobile AI', 'Voice'],
    date: '2026-07-11',
    url: 'posts/agentic-service-mobile-solution/index.html',
    color: '#60a5fa',
    phase: 0.54, speed: 0.88,
    relations: ['agentic-crm-business-cycle', 'agentic-sales-mobile-proposal', 'dynamics-365-contact-center-ccaas', 'power-apps-code-app']
  },

  {
    id: 'agentic-sales-mobile-proposal',
    parentId: 'agentic-crm',
    type: 'article',
    title: {
      zh: '销售 CRM 移动 AI 智能体方案：基于 Power Platform',
      en: 'Sales CRM Mobile AI Agent Proposal: Built on Power Platform'
    },
    summary: {
      zh: '为一线销售设计的移动优先 · 语音驱动 · Agent 编排 CRM 方案，与既有 CRM 共生，6 个月四阶段交付。',
      en: 'Mobile-first, voice-driven, agent-orchestrated CRM solution for field sales teams, coexisting with the legacy CRM, delivered in four phases over six months.'
    },
    tags: ['Power Platform', 'Copilot Studio', 'CRM', 'Mobile AI', 'Legacy CRM Integration'],
    date: '2026-04-30',
    url: 'posts/agentic-sales-mobile-proposal/index.html',
    color: '#c084fc',
    phase: 0.5, speed: 0.9,
    relations: ['agentic-crm-business-cycle', 'low-code-ai-era', 'enterprise-agent-arch', 'copilot-studio-overview']
  },

  {
    id: 'agentic-sales-mobile-architecture',
    parentId: 'agentic-crm',
    type: 'article',
    title: {
      zh: 'Agentic Sales Mobile 架构：从一句话到正确的工具调用',
      en: 'Agentic Sales Mobile Architecture: From One Sentence to the Right Tool Calls'
    },
    summary: {
      zh: '把一句话翻译成正确工具调用的端到端操作流：理解、计划、带确认与接地执行、落地到后端；读路径接地作答并按需出可下钻图表。',
      en: 'From one sentence to correct tool calls: understand, plan, execute with confirmation and grounding, land on the backend; reads stay grounded and can chart.'
    },
    tags: ['Architecture', 'LLM Pipeline', 'Agent', 'Power Apps', 'Dataverse'],
    date: '2026-07-04',
    url: 'posts/agentic-sales-mobile-architecture/index.html',
    color: '#fb923c',
    phase: 0.58, speed: 0.87,
    relations: ['agentic-sales-mobile-design', 'agentic-sales-mobile-proposal']
  },

  {
    id: 'agentic-sales-mobile-data-model',
    parentId: 'agentic-crm',
    type: 'article',
    title: {
      zh: 'Agentic Sales Mobile 数据模型：18 张 Dataverse 表的取舍',
      en: 'Agentic Sales Mobile Data Model: 18 Dataverse Tables'
    },
    summary: {
      zh: '当前注册的真实数据源：标准表复用（account/contact/活动族）、自定义 crf5c 业务表、活动多态结构与适配层选项集/查找字段处理。',
      en: 'The real registered data sources: standard-table reuse, custom crf5c business tables, the polymorphic activity model, and adapter handling of choices and lookups.'
    },
    tags: ['Data Model', 'Dataverse', 'Schema', 'Power Apps', 'CRM'],
    date: '2026-06-13',
    url: 'posts/agentic-sales-mobile-data-model/index.html',
    color: '#38bdf8',
    phase: 0.6, speed: 0.86,
    relations: ['agentic-sales-mobile-architecture', 'agentic-sales-mobile-design']
  },

  {
    id: 'agentic-sales-mobile-features',
    parentId: 'agentic-crm',
    type: 'article',
    title: {
      zh: 'Agentic Sales Mobile 功能特性：时态活动、洞察简报与数据安全',
      en: 'Agentic Sales Mobile Features: Tense Activities, Insights, Briefings, Security'
    },
    summary: {
      zh: '六个功能域加跨切底座：活动、客户联系人、商机、查询规划、洞察语音简报；底座四条共同规则为确认、个性化、安全与新增的离线韧性。',
      en: 'Six functional domains plus a foundation whose four shared rules are confirm, personalize, secure, and the newly added offline resilience.'
    },
    tags: ['Features', 'Voice', 'Insights', 'Security', 'Offline', 'CRM'],
    date: '2026-07-04',
    url: 'posts/agentic-sales-mobile-features/index.html',
    color: '#2dd4bf',
    phase: 0.62, speed: 0.85,
    relations: ['agentic-sales-mobile-architecture', 'agentic-sales-mobile-data-model']
  },

  {
    id: 'agentic-sales-mobile-design',
    parentId: 'agentic-crm',
    type: 'article',
    title: {
      zh: '销售 Agentic CRM 设计文档：六阶段实施手册',
      en: 'Sales Agentic CRM Design Doc: Six-Stage Implementation Manual'
    },
    summary: {
      zh: '八章实施手册：02 Plan + Bootstrap 搭数据骨架，04 五屏 Canvas App Vibe Coding，05 Power Automate Flow + Copilot Studio Agent。',
      en: 'Eight-chapter manual: Ch02 Plan + Bootstrap for data skeleton, Ch04 five-screen Canvas App Vibe Coding, Ch05 Power Automate Flows + Copilot Studio Agent.'
    },
    tags: ['Design Doc', 'Vibe Coding', 'Prototype', 'CRM', 'Prompt'],
    date: '2026-05-01',
    url: 'posts/agentic-sales-mobile-design/index.html',
    color: '#a78bfa',
    phase: 0.6, speed: 0.85,
    relations: ['agentic-sales-mobile-proposal']
  },

  {
    id: 'agentic-sales-mobile-prototype',
    parentId: 'agentic-crm',
    type: 'article',
    title: {
      zh: 'Sales Copilot Mobile 原型设计：Code App 动态基线',
      en: 'Sales Copilot Mobile Prototype: Code App Baseline'
    },
    summary: {
      zh: '原型基线：Code App 工作台、全局 Copilot、语音播报、确认卡片、Dataverse 详情页与开发导入入口。',
      en: 'Prototype baseline for the Code App workspace, global Copilot, voice briefing, confirmation cards, Dataverse detail pages, and dev-only import.'
    },
    tags: ['Prototype', 'Mobile UI', 'Demo', 'Power Apps', 'CRM'],
    date: '2026-05-02',
    url: 'posts/agentic-sales-mobile-prototype/index.html',
    color: '#fb923c',
    phase: 0.7, speed: 0.88,
    relations: ['agentic-sales-mobile-proposal', 'agentic-sales-mobile-design']
  },

  {
    id: 'agentic-sales-mobile-generative-ui',
    parentId: 'agentic-crm',
    type: 'article',
    title: {
      zh: '生成式数据界面可行性评估：元数据 + 技能驱动的动态控件',
      en: 'Generative Data UI Feasibility: Metadata- and Skill-Driven Dynamic Controls'
    },
    summary: {
      zh: '从「加实体零前端改动」到完整方案：实体描述符驱动通用渲染、运行时元数据支点、技能即数据（自建 Dataverse 表 + MDA 维护与测试）、三层护栏与分阶段路线。',
      en: 'Front-end edits to a full solution: descriptor-driven rendering, a runtime-metadata linchpin, and skills-as-data in a Dataverse table maintained via an MDA.'
    },
    tags: ['Generative UI', 'Metadata-Driven', 'Dataverse', 'Feasibility', 'Architecture'],
    date: '2026-06-25',
    url: 'posts/agentic-sales-mobile-generative-ui/index.html',
    color: '#818cf8',
    phase: 0.72, speed: 0.86,
    relations: ['agentic-sales-mobile-architecture', 'agentic-sales-mobile-data-model']
  },

  {
    id: 'agentic-sales-mobile-voice',
    parentId: 'agentic-crm',
    type: 'article',
    title: {
      zh: 'Agentic Sales Mobile 语音架构：跨设备实时语音的 Azure Speech 方案',
      en: 'Agentic Sales Mobile Voice Architecture: Cross-Device Real-Time Speech on Azure'
    },
    summary: {
      zh: '把移动端语音从依赖设备能力变成跨设备一致与安全：Code App 沙箱禁止直连，改由自定义连接器经 SDK 调服务端 Azure 语音代理；朗读近实时、听写点按转写。',
      en: 'From device-dependent to cross-device voice: the Code App sandbox forbids direct egress, so a custom connector calls a server-side Azure speech proxy.'
    },
    tags: ['Voice', 'Azure Speech', 'Custom Connector', 'TTS', 'STT', 'Architecture'],
    date: '2026-07-06',
    url: 'posts/agentic-sales-mobile-voice/index.html',
    color: '#f472b6',
    phase: 0.64, speed: 0.85,
    relations: ['agentic-sales-mobile-architecture', 'agentic-sales-mobile-features']
  },

  {
    id: 'voice-speech-setup-guide',
    parentId: 'agentic-crm',
    type: 'article',
    title: {
      zh: 'Azure 语音平台搭建指南',
      en: 'Azure Voice Platform Setup Guide'
    },
    summary: {
      zh: '在 Azure 建语音后端（Speech + 持密钥 Function 代理），导入含连接器与连接引用的 Managed Solution，填 endpoint 与 api-key 即可接入应用。',
      en: 'Build a voice backend in Azure (Speech + a key-holding Function proxy), then import our Managed solution and enter only the endpoint and api-key.'
    },
    tags: ['Setup Guide', 'Azure Speech', 'Function', 'Custom Connector', 'API Key', 'Power Platform'],
    date: '2026-07-06',
    url: 'posts/voice-speech-setup-guide/index.html',
    color: '#34d399',
    phase: 0.68, speed: 0.8,
    relations: ['agentic-sales-mobile-voice']
  },

  {
    id: 'dynamics-365-contact-center-ccaas',
    parentId: 'agentic-service',
    type: 'article',
    title: {
      zh: 'Dynamics 365 Contact Center：CCaaS 评估指南',
      en: 'Dynamics 365 Contact Center: CCaaS Evaluation Guide'
    },
    summary: {
      zh: 'D365 Contact Center 选型指南：能力、ROI、客户证据、ServiceNow/语音接入架构、许可成本与治理边界。',
      en: 'A D365 Contact Center evaluation guide covering capabilities, ROI, customer proof, ServiceNow and voice architecture, licensing, cost, and governance.'
    },
    tags: ['Dynamics 365', 'Contact Center', 'CCaaS', 'Customer Service', 'Copilot', 'ServiceNow', 'ROI'],
    date: '2026-07-07',
    url: 'posts/dynamics-365-contact-center-ccaas/index.html',
    color: '#a855f7',
    phase: 5.35, speed: 0.84,
    relations: ['agentic-crm-business-cycle', 'power-platform-governance', 'copilot-studio-overview', 'life-science-ai-blueprint']
  },

  // ════════════════════════════════════════
  // 文章 — Industry Solution
  // ════════════════════════════════════════
  {
    id: 'medtech-agent-platform-blueprint',
    parentId: 'industry-solution',
    type: 'article',
    title: {
      zh: 'AI 共创进度汇报暨敏捷化企业智能体平台蓝图展望',
      en: 'AI Co-Creation Progress Report & Agile Enterprise Agent Platform Blueprint'
    },
    summary: {
      zh: '面向医疗器械行业：4 个 PoC、28 项企业机会及新增服务方向，按三种状态呈现，并给出四波次三年路线。',
      en: 'For MedTech: 4 PoCs, 28 enterprise opportunities plus new service directions, shown by status with a four-wave, three-year roadmap.'
    },
    tags: ['MedTech', 'Industry Solution', 'Copilot Studio', 'Power Platform', 'Dynamics 365'],
    date: '2026-05-15',
    url: 'posts/medtech-agent-platform-blueprint/index.html',
    color: '#d8b4fe',
    phase: 0.4, speed: 0.87,
    relations: ['agentic-sales-mobile-proposal', 'enterprise-agent-arch', 'copilot-studio-overview']
  },
  {
    id: 'life-science-ai-blueprint',
    parentId: 'industry-solution',
    type: 'article',
    title: {
      zh: 'Life Science 行业 AI 场景蓝图：基于微软 AI Business Application',
      en: 'Life Science AI Scenario Blueprint: Microsoft AI Business Application'
    },
    summary: {
      zh: '7 阶段药物价值链 x 4 大微软产品栈 = 28 个 AI 场景交叉蓝图，覆盖 Pharma/Biotech/MedTech/CRO/Dx 五细分，附三阶段实施路线。',
      en: '7 drug value chain stages x 4 Microsoft product pillars = 28 AI scenario cross-reference blueprint across 5 subsectors, with a 3-phase rollout roadmap.'
    },
    tags: ['Life Science', 'Pharma', 'Industry Solution', 'Copilot Studio', 'Dynamics 365', 'Power Platform'],
    date: '2026-05-18',
    url: 'posts/life-science-ai-blueprint/index.html',
    color: '#c4b5fd',
    phase: 0.8, speed: 0.85,
    relations: ['medtech-agent-platform-blueprint', 'enterprise-agent-arch', 'copilot-studio-overview']
  },
  {
    id: 'zava-claims-360-solution',
    parentId: 'industry-solution',
    type: 'article',
    title: {
      zh: 'Zava Claims 360：Power Platform + Copilot Studio 解决方案架构',
      en: 'Zava Claims 360: Power Platform + Copilot Studio Solution Architecture'
    },
    summary: {
      zh: '面向能源企业 Zava 的解决方案：用 Power Platform 现代化理赔系统，Copilot Studio 构建 AI 客服，Managed Environments 保障合规治理。',
      en: 'Solution architecture for Zava: modernize claims with Power Platform, deploy AI agent via Copilot Studio, enforce governance with Managed Environments.'
    },
    tags: ['Copilot Studio', 'Power Platform', 'Solution Architecture', 'Enterprise ALM', 'Energy', 'Industry Solution'],
    date: '2026-04-22',
    url: 'posts/zava-claims-360-solution/index.html',
    color: '#c084fc',
    phase: 1.2, speed: 0.84,
    relations: ['copilot-studio-overview', 'copilot-studio-vs-agent-sdk', 'dataverse-security-roles']
  },

  // ════════════════════════════════════════
  // 文章 — 企业智能体架构
  // ════════════════════════════════════════
  {
    id: 'enterprise-agent-arch',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: '企业智能体架构设计与应用',
      en: 'Enterprise Agent Architecture Design & Application'
    },
    summary: {
      zh: '企业智能体作为现有应用之上的认知层，由 AI 驱动感知上下文、自主推理，通过自然语言意图协调 ERP、CRM 与业务 API 协同执行。',
      en: 'Enterprise agents form a cognitive layer above existing apps, using AI to perceive context, reason autonomously, and orchestrate ERP, CRM, and business APIs through natural language intent.'
    },
    tags: ['AI Agent', 'Enterprise Architecture'],
    date: '2026-04-08',
    url: 'posts/enterprise-agent-architecture/index.html',
    color: '#ff9340',
    phase: 0, speed: 1,
    relations: ['copilot-harness-eng', 'agentic-skill-exec']
  },

  // ════════════════════════════════════════
  // 文章 — AI 工程实践
  // ════════════════════════════════════════
  {
    id: 'copilot-harness-eng',
    parentId: 'ai-research-vibe-coding',
    type: 'article',
    title: {
      zh: 'AI 编码助手的 Harness Engineering 初始化',
      en: 'Harness Engineering for AI Coding Assistants'
    },
    summary: {
      zh: '通过结构化约定文件、上下文框架和指令体系，在项目初期为 AI 编码助手建立持续演进的协作架构。',
      en: 'Establishes a continuously evolving collaboration architecture for AI coding assistants through structured conventions, context files, and instruction hierarchies.'
    },
    tags: ['AI Engineering', 'Copilot', 'DevEx'],
    date: '2026-04-08',
    url: 'posts/copilot-harness-engineering/index.html',
    color: '#12b5b2',
    phase: 1.2, speed: 0.9,
    relations: ['enterprise-agent-arch', 'ai-mud-retro']
  },
  {
    id: 'ai-industry-watch-2026-06-10',
    parentId: 'ai-industry-watch',
    type: 'article',
    title: {
      zh: 'AI 时事雷达：Agent 应用、AI 编码代理与算力基础设施',
      en: 'AI News Radar: Agentic Apps, AI Coding Agents, and Infrastructure Scale'
    },
    summary: {
      zh: 'AI 时事雷达：Google Agentic Gemini、GitHub Copilot custom agents、Anthropic 企业分发与 NVIDIA 算力平台。',
      en: 'AI news radar: Google Agentic Gemini, GitHub Copilot custom agents, Anthropic enterprise distribution, and NVIDIA infrastructure.'
    },
    tags: ['AI Industry', 'Agentic Apps', 'AI Coding', 'Enterprise AI', 'Infrastructure'],
    date: '2026-06-10',
    url: 'posts/ai-industry-watch-2026-06-10/index.html',
    color: '#38bdf8',
    phase: 0.55, speed: 0.9,
    relations: ['copilot-harness-eng', 'enterprise-agent-arch', 'fc-landscape']
  },
  {
    id: 'copilot-deep-dive',
    parentId: 'ai-research-vibe-coding',
    type: 'article',
    title: {
      zh: 'GitHub Copilot 深度解析：产品全景、竞品对比与人机协同最佳实践',
      en: 'GitHub Copilot Deep Dive: Product Landscape, Competitor Analysis & Human-AI Collaboration Best Practices'
    },
    summary: {
      zh: '梳理 GitHub Copilot 八大模块，与 Cursor、Windsurf、Claude Code 等竞品结构化对比，给出三层委托执行的人机协同最佳实践。',
      en: 'Overview of Copilot\'s 8 modules, structured competitive comparison, and best practices for the three-tier human-AI delegation model.'
    },
    tags: ['GitHub Copilot', 'Vibe Coding', 'AI Engineering', 'Best Practices'],
    date: '2026-04-12',
    url: 'posts/copilot-deep-dive/index.html',
    color: '#14b8a6',
    phase: 3.8, speed: 0.86,
    relations: ['copilot-harness-eng', 'enterprise-agent-arch', 'claw-code']
  },
  {
    id: 'open-design-research',
    parentId: 'ai-research-vibe-coding',
    type: 'article',
    title: {
      zh: 'Open Design 解析：让 AI 帮你做设计的开源工作台',
      en: 'Open Design: An Open-Source AI Design Workbench'
    },
    summary: {
      zh: '拆解 OD 的六步设计流程、五道质量闸门与三层架构，以及它如何打开 Claude Design 的四把锁。',
      en: 'How OD unlocks Claude Design with a six-step flow, five quality gates, three-layer architecture, and BYOK model flexibility.'
    },
    tags: ['Open Source', 'AI Design', 'BYOK', 'Skills'],
    date: '2026-05-05',
    url: 'posts/open-design-research/index.html',
    color: '#a78bfa',
    phase: 4.4, speed: 0.84,
    relations: ['copilot-deep-dive', 'claw-code-analysis', 'copilot-harness-eng']
  },
  {
    id: 'generative-ui-landscape',
    parentId: 'ai-research-vibe-coding',
    type: 'article',
    title: {
      zh: '生成式 UI 全景：从设计时生成到运行时界面',
      en: 'The Generative UI Landscape: From Design-Time Generation to Runtime Interfaces'
    },
    summary: {
      zh: '用三层范式（设计时生成 / 运行时组件 / 运行时界面）梳理 Generative UI，覆盖 v0、Claude Artifacts、Gemini 3 等代表产品与一张定位象限图。',
      en: 'Maps generative UI in three paradigms (design-time, runtime components, runtime interfaces), with v0, Claude Artifacts, Gemini 3, and a positioning map.'
    },
    tags: ['Generative UI', 'AI UX', 'Vibe Coding', 'Product Landscape', 'Design Systems'],
    date: '2026-06-10',
    url: 'posts/generative-ui-landscape/index.html',
    color: '#8b5cf6',
    phase: 4.7, speed: 0.83,
    relations: ['open-design-research', 'copilot-deep-dive', 'ai-era-app-evolution']
  },
  {
    id: 'copilot-model-benchmark',
    parentId: 'ai-research-vibe-coding',
    type: 'article',
    title: {
      zh: 'GitHub Copilot 模型基准评测：DeepSeek V4 Pro vs GPT 5.6 Sol vs Gemini 3.1 Pro vs Grok 4.6',
      en: 'GitHub Copilot Model Benchmark: DeepSeek V4 Pro vs GPT 5.6 Sol vs Gemini 3.1 Pro vs Grok 4.6'
    },
    summary: {
      zh: '五维 CLI 基准对比 GPT、Gemini 与 Grok，覆盖质量、长程稳定性和速度；说明 DeepSeek 当前不可用。',
      en: 'Five-dimension CLI benchmark of GPT, Gemini, and Grok across quality, long-horizon stability, and speed; DeepSeek is currently unavailable.'
    },
    tags: ['GitHub Copilot', 'Benchmark', 'Model Comparison', 'DeepSeek', 'GPT', 'Gemini', 'Grok'],
    date: '2026-08-25',
    url: 'posts/copilot-model-benchmark/index.html',
    color: '#f59e0b',
    phase: 5.2, speed: 0.82,
    relations: ['copilot-deep-dive']
  },
  {
    id: 'text-to-image-prompting',
    parentId: 'ai-research-model',
    type: 'article',
    title: {
      zh: '文生图提示词工程：五种模型的提示策略对比与可复用模式',
      en: 'Text-to-Image Prompt Engineering: Prompting Strategies Across 5 Models'
    },
    summary: {
      zh: '对比 GPT Image、Midjourney、SD/SDXL、FLUX.1 四种模型的提示词机制差异，提炼 SES、迭代精修、约束优先三种可复用模式。',
      en: 'Compares prompting mechanisms across 4 text-to-image models and distills 3 reusable patterns: SES, Iterative Refinement, and Constraint-First.'
    },
    tags: ['Prompt Engineering', 'Text-to-Image', 'Best Practices'],
    date: '2026-04-10',
    url: 'posts/text-to-image-prompting/index.html',
    color: '#0ea5e9',
    phase: 3.8, speed: 0.9,
    relations: ['mlx-optimization']
  },
  {
    id: 'jev-system-one-research',
    parentId: 'ai-research-model',
    type: 'article',
    title: {
      zh: '结构化决策模型研究',
      en: 'Structured Decision Models'
    },
    summary: {
      zh: '比较 Jev、NanoJev 与 Laya 的定位、架构与证据，结合本地运行时、客服与坦克对战实验，说明评估方法、应用边界和企业采用条件。',
      en: 'Compares Jev, NanoJev, and Laya through architecture, evidence, local runtimes, support and tank-arena experiments, with evaluation limits and enterprise adoption conditions.'
    },
    tags: ['Structured Decision Models', 'Jev', 'NanoJev', 'Laya', 'MLX', 'Model Evaluation'],
    date: '2026-10-03',
    url: 'posts/jev-system-one-research/index.html',
    color: '#0ea5e9',
    phase: 2.6, speed: 0.88,
    relations: ['fc-best-practices', 'enterprise-agent-arch', 'm4-max-local-models']
  },
  {
    id: 'hermes-open-model',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: 'NousResearch Hermes：面向工具调用与用户对齐的开源微调模型',
      en: 'NousResearch Hermes: Open-Source Fine-Tuned LLM for Tool Use & User Alignment'
    },
    summary: {
      zh: '梳理 Hermes 开源模型系列（1→2→2 Pro→3）的 neutral alignment 理念、训练方法、function calling 协议与 GOAP 推理框架。',
      en: 'Overview of the Hermes model series covering neutral alignment, SFT+DPO training, function calling protocols, and GOAP reasoning.'
    },
    tags: ['Open Source LLM', 'Function Calling', 'Hermes'],
    date: '2026-04-10',
    url: 'posts/hermes-open-model/index.html',
    color: '#38bdf8',
    phase: 5.2, speed: 0.92,
    relations: ['enterprise-agent-arch', 'agentic-skill-exec']
  },
  {
    id: 'fc-landscape',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: 'Function Calling 模型全景：主流 LLM 工具调用能力深度对比',
      en: 'Function Calling Models Landscape: Deep Comparison of LLM Tool Use Capabilities'
    },
    summary: {
      zh: '基于 BFCL V4 数据，对比 109 个模型在 Agentic / Multi-Turn / Hallucination 维度的 function calling 表现，提供按场景选型指南。',
      en: 'Compares 109 models on function calling across Agentic/Multi-Turn/Hallucination dimensions using BFCL V4 data, with scenario-based selection guide.'
    },
    tags: ['Function Calling', 'LLM Benchmark', 'AI Agent', 'Tool Use'],
    date: '2026-04-11',
    url: 'posts/function-calling-landscape/index.html',
    color: '#0ea5e9',
    phase: 0.8, speed: 0.88,
    relations: ['hermes-open-model', 'enterprise-agent-arch', 'agentic-skill-exec']
  },
  {
    id: 'fc-best-practices',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: 'Function Calling 工程实践指南：最佳实践、模型差异与避坑手册',
      en: 'Function Calling Engineering Guide: Best Practices, Model Differences & Pitfalls'
    },
    summary: {
      zh: '基于生产经验总结 function calling 工程实践：schema 设计、错误处理、模型间差异对比和常见陷阱与解法。',
      en: 'Production-tested function calling practices: schema design, error handling, cross-model differences, and common pitfalls with solutions.'
    },
    tags: ['Function Calling', 'Best Practices', 'AI Engineering'],
    date: '2026-04-16',
    url: 'posts/function-calling-best-practices/index.html',
    color: '#0ea5e9',
    phase: 1.6, speed: 0.88,
    relations: ['fc-landscape', 'enterprise-agent-arch']
  },
  {
    id: 'fc-engineering-optimization',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: 'Function Calling 工程化提效：同一模型下提升调用成功率的系统方法',
      en: 'Function Calling Engineering Optimization: Systematic Methods to Improve Call Success Rate'
    },
    summary: {
      zh: '从 Schema 工程、工具路由、上下文管理、错误恢复和架构模式五个维度，系统化提升 Function Calling 准确率和可靠性。',
      en: 'Improves function calling accuracy across five dimensions: schema engineering, tool routing, context management, error recovery, and architecture.'
    },
    tags: ['Function Calling', 'Engineering', 'Optimization', 'AI Agent'],
    date: '2026-04-29',
    url: 'posts/fc-engineering-optimization/index.html',
    color: '#6366f1',
    phase: 3.2, speed: 0.86,
    relations: ['fc-best-practices', 'fc-landscape', 'enterprise-agent-arch']
  },
  {
    id: 'intellygoal-fc-review',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: 'IntellyGoal Function Calling 代码 Review：Pydantic-as-Schema 的优雅实现与 5 个待修补的工程缝隙',
      en: 'IntellyGoal Function Calling Code Review: Elegant Pydantic-as-Schema and 5 Engineering Gaps to Fix'
    },
    summary: {
      zh: '对 IntellyGoal-by-W 后端 Agent 模块（registry/runtime/tools 共 1049 行）按五维度做 ABCD 评级，列出 5 个 P0/P1 改进项与可执行 patch。',
      en: 'ABCD review of IntellyGoal-by-W agent module (1049 LOC) across five dimensions, with 5 P0/P1 improvements and executable patches.'
    },
    tags: ['Code Review', 'Function Calling', 'Python', 'FastAPI'],
    date: '2026-04-30',
    url: 'posts/intellygoal-fc-review/index.html',
    color: '#6366f1',
    phase: 3.4, speed: 0.86,
    relations: ['fc-engineering-optimization', 'fc-best-practices', 'enterprise-agent-arch']
  },
  {
    id: 'mcp-principles-development',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: 'MCP 原理与开发指南：协议解剖与 TypeScript 落地实操',
      en: 'MCP Principles & Development Guide: Protocol Anatomy and TypeScript Delivery'
    },
    summary: {
      zh: '面向架构师的 MCP 全解：Host/Client/Server 架构、六原语、生命周期与两种传输，并用 TypeScript 实操 server 构建与安全落地。',
      en: 'Architect\'s guide to the Model Context Protocol: Host/Client/Server model, six primitives, lifecycle, two transports, plus a hands-on TypeScript server build.'
    },
    tags: ['MCP', 'Model Context Protocol', 'AI Agent', 'Tool Use', 'TypeScript'],
    date: '2026-07-01',
    url: 'posts/mcp-principles-development/index.html',
    color: '#4f46e5',
    phase: 2.7, speed: 0.86,
    relations: ['fc-landscape', 'fc-best-practices', 'enterprise-agent-arch']
  },
  {
    id: 'llm-literary-creation',
    parentId: 'ai-research-model',
    type: 'article',
    title: {
      zh: 'LLM 文学创作可行性研究：最新模型格局、商业案例与经营逻辑',
      en: 'LLM Literary Creation Feasibility: Model Landscape, Cases & Business Logic'
    },
    summary: {
      zh: '以 2025-2026 最新模型、专项 benchmark 与 8 个商业案例为基线，分析 LLM 文学创作的结构性短板、模型分工和 AI 写作生意的经营逻辑。',
      en: 'Uses 2025-2026 model docs, specialized benchmarks, and 8 business cases to analyze structural limits, model specialization, and the business logic of AI writing.'
    },
    tags: ['LLM', 'Creative Writing', 'Model Landscape', 'Business Cases'],
    date: '2026-04-15',
    url: 'posts/llm-literary-creation/index.html',
    color: '#0ea5e9',
    phase: 1.6, speed: 0.86,
    relations: ['text-to-image-prompting', 'hermes-open-model']
  },
  {
    id: 'claw-code-analysis',
    parentId: 'claw-code',
    type: 'article',
    title: {
      zh: 'Claw Code 总览：自主编码代理的开源 Harness',
      en: 'Claw Code Overview: Open-Source Harness for Autonomous Coding Agents'
    },
    summary: {
      zh: '总览篇。梳理三层协作架构、Rust 工作区路径、工具规格与五阶段 Roadmap，适合作为入口阅读。',
      en: 'Series overview. Maps three-layer architecture, Rust workspace layout, tool specs, and five-phase roadmap; suitable as entry reading.'
    },
    tags: ['Coding Agent', 'Open Source', 'Rust', 'Overview'],
    date: '2026-04-11',
    url: 'posts/claw-code-analysis/index.html',
    color: '#fb923c',
    phase: 2.5, speed: 0.86,
    relations: ['claw-code-user-manual', 'claw-code-worker-protocol', 'copilot-harness-eng']
  },
  {
    id: 'claw-code-user-manual',
    parentId: 'claw-code',
    type: 'article',
    title: {
      zh: 'Claw Code 用户手册：从安装到精通的实操指南',
      en: 'Claw Code User Manual: A Practical Guide from Installation to Mastery'
    },
    summary: {
      zh: '面向用户的实操手册，覆盖环境、三种运行模式、内置工具、配置层级、权限模型、Slash 命令与 MCP/Hooks/多代理进阶用法。',
      en: 'Hands-on user manual covering env, three run modes, built-in tools, config hierarchy, permissions, slash commands, MCP/hooks/multi-agent workflows.'
    },
    tags: ['Coding Agent', 'User Manual', 'CLI', 'Tutorial'],
    date: '2026-04-21',
    url: 'posts/claw-code-user-manual/index.html',
    color: '#fb923c',
    phase: 2.8, speed: 0.82,
    relations: ['claw-code-analysis', 'claw-code-worker-protocol']
  },
  {
    id: 'claw-code-worker-protocol',
    parentId: 'claw-code',
    type: 'article',
    title: {
      zh: 'Claw Code 工作器协议：状态机、信任门、Lane 事件与恢复配方',
      en: 'Claw Code Worker Protocol: State Machine, Trust Gate, Lane Events & Recovery Recipes'
    },
    summary: {
      zh: '拆解 worker_boot 等 8 个 runtime 模块（6 状态、10 事件、16 Lane 事件、11 失败分类、7 恢复配方），逐项对齐 ROADMAP §1–§11。',
      en: 'Dissects 8 runtime modules around worker_boot (6 states, 10 events, 16 lane events, 11 failure classes, 7 recovery recipes); maps each to ROADMAP §1–§11.'
    },
    tags: ['Coding Agent', 'State Machine', 'Rust', 'Event-Native'],
    date: '2026-04-22',
    url: 'posts/claw-code-worker-protocol/index.html',
    color: '#fb923c',
    phase: 2.6, speed: 0.84,
    relations: ['claw-code-analysis', 'claw-code-user-manual', 'enterprise-agent-arch']
  },
  {
    id: 'claw-code-runtime-anatomy',
    parentId: 'claw-code',
    type: 'article',
    title: {
      zh: 'Claw Code 运行时解剖：会话循环、压缩、提示装配与计费',
      en: 'Claw Code Runtime Anatomy: Turn Loop, Compaction, Prompt Builder & Usage'
    },
    summary: {
      zh: '拆解 conversation/compact/prompt/usage/hooks 共 5,829 行：run_turn 9 步、Sink 7 回调、压缩 4/10K 窗口、四维计费。',
      en: 'Dissects 5,829 LOC of runtime: 9-step run_turn, 7 sink callbacks, 4/10K compaction window, 4K/12K prompt budget, four-axis billing.'
    },
    tags: ['Coding Agent', 'Runtime', 'Rust', 'Token Budget'],
    date: '2026-04-22',
    url: 'posts/claw-code-runtime-anatomy/index.html',
    color: '#fb923c',
    phase: 2.7, speed: 0.83,
    relations: ['claw-code-worker-protocol', 'claw-code-analysis', 'claw-code-user-manual']
  },
  {
    id: 'claw-code-mcp-hardening',
    parentId: 'claw-code',
    type: 'article',
    title: {
      zh: 'Claw Code MCP 硬化：11 阶段生命周期、错误面与降级模式',
      en: 'Claw Code MCP Hardening: 11-Phase Lifecycle, Error Surface & Degraded Mode'
    },
    summary: {
      zh: '拆解 4,899 行 MCP 模块：11 阶段生命周期、6 字段 ErrorSurface、4 维降级报告、15+ JSON-RPC 强类型与 stdio 通道。',
      en: '4,899-LOC MCP teardown: 11-phase lifecycle, 6-field ErrorSurface, 4-axis degraded report, 15+ typed JSON-RPC, stdio transport.'
    },
    tags: ['Coding Agent', 'MCP', 'Rust', 'Lifecycle'],
    date: '2026-04-22',
    url: 'posts/claw-code-mcp-hardening/index.html',
    color: '#fb923c',
    phase: 2.8, speed: 0.82,
    relations: ['claw-code-runtime-anatomy', 'claw-code-worker-protocol', 'claw-code-analysis']
  },
  {
    id: 'claw-code-permission-bash',
    parentId: 'claw-code',
    type: 'article',
    title: {
      zh: 'Claw Code 权限层：5 种模式、6 阶段授权与 1004 行 bash 校验',
      en: 'Claw Code Permission Layer: 5 Modes, 6-Stage Auth & 1,004-LOC Bash Validation'
    },
    summary: {
      zh: '拆解 2,954 行权限模块：5 种 PermissionMode、6 阶段授权流水、6 段 bash 子模块、3 种沙箱隔离与 EnforcementResult 三态。',
      en: '2,954-LOC permission stack: 5 PermissionModes, 6-stage authorize, 6 bash submodules, 3 sandbox modes, tri-state EnforcementResult.'
    },
    tags: ['Coding Agent', 'Permissions', 'Bash', 'Sandbox'],
    date: '2026-04-22',
    url: 'posts/claw-code-permission-bash/index.html',
    color: '#fb923c',
    phase: 2.9, speed: 0.81,
    relations: ['claw-code-runtime-anatomy', 'claw-code-worker-protocol', 'claw-code-mcp-hardening']
  },
  {
    id: 'claw-code-app-client',
    parentId: 'claw-code',
    type: 'article',
    title: {
      zh: 'Claw Code App 客户端：UDS daemon、line-protocol 与 SwiftUI 包装层',
      en: 'Claw Code App Client: UDS Daemon, Line-Protocol & SwiftUI Wrapper'
    },
    summary: {
      zh: '拆解 1,009 行 claw-daemon：3 类 Message、5 个 Request 方法、6 种 Event；映射 7 个 sink 回调到 SwiftUI App 与 BYO 客户端。',
      en: '1,009-LOC daemon: 3 Message kinds, 5 Request methods, 6 Event types; maps 7 sink callbacks to SwiftUI App and BYO clients.'
    },
    tags: ['Coding Agent', 'Daemon', 'IPC', 'SwiftUI'],
    date: '2026-04-22',
    url: 'posts/claw-code-app-client/index.html',
    color: '#fb923c',
    phase: 3.0, speed: 0.80,
    relations: ['claw-code-runtime-anatomy', 'claw-code-mcp-hardening', 'claw-code-permission-bash']
  },

  // ════════════════════════════════════════
  // 文章 — Vibe Coding Practice
  // ════════════════════════════════════════
  {
    id: 'llm-client-arch',
    parentId: 'ai-mud',
    type: 'article',
    title: {
      zh: 'LLM Client 架构重构：多 Provider 运行时设计实践',
      en: 'LLM Client Refactor: Multi-Provider Runtime Design'
    },
    summary: {
      zh: '将 1905 行单体 llm_client 重构为 Role API / Dispatch / Provider 分离的多 Provider 架构，补上熔断与连接池复用机制。',
      en: 'Refactors a 1905-line monolithic client into multi-provider architecture with separated Role API, dispatch, circuit breakers, and connection pooling.'
    },
    tags: ['LLM Runtime', 'Architecture', 'Reliability'],
    date: '2026-04-09',
    url: 'posts/llm-client-architecture/index.html',
    color: '#18b7ab',
    phase: 4.8, speed: 0.92,
    relations: ['copilot-harness-eng', 'agentic-skill-exec', 'ai-mud-retro', 'mlx-optimization']
  },
  {
    id: 'director-agent-engine-replacement',
    parentId: 'ai-mud',
    type: 'article',
    title: {
      zh: '导演台智能体引擎替换：低风险重构专项记录',
      en: 'DirectorStudio Agent Engine Replacement: A Low-Risk Refactoring Study'
    },
    summary: {
      zh: '结合原Skill架构与当前代码，记录Pi嵌入设计、行为契约、同条件验证、迁移回滚和进度；引擎尚未替换，收益尚未证实。',
      en: 'A living study of Pi embedding, domain contracts, controlled tests, migration, rollback, and progress. No engine replacement or proven benefit yet.'
    },
    tags: ['AI Agent', 'Pi SDK', 'Architecture', 'Refactoring'],
    date: '2026-09-23',
    url: 'posts/director-agent-engine-replacement/index.html',
    color: '#18b7ab',
    phase: 3.2, speed: 0.9,
    relations: ['agentic-skill-exec', 'llm-client-arch', 'ai-mud-retro']
  },
  {
    id: 'agentic-skill-exec',
    parentId: 'ai-mud',
    type: 'article',
    title: {
      zh: '智能体技能执行架构设计实践',
      en: 'Agentic Skill Execution Design Practice'
    },
    summary: {
      zh: '记录 AI-MUD 导演台从同步工具调用到两阶段异步 Skill 编排的架构演进，涵盖行为控制、记忆管理和角色分派。',
      en: 'Documents the Director System\'s evolution from sync tool calls to two-phase async Skill orchestration, covering behavior control and memory management.'
    },
    tags: ['AI Agent', 'Game Dev', 'Architecture'],
    date: '2026-04-09',
    url: 'posts/agentic-skill-execution/index.html',
    color: '#e8c34a',
    phase: 0, speed: 1.1,
    relations: ['enterprise-agent-arch', 'ai-mud-retro', 'mlx-optimization', 'llm-client-arch']
  },
  {
    id: 'ai-mud-retro',
    parentId: 'ai-mud',
    type: 'article',
    title: {
      zh: 'AI-MUD 项目回顾：产品级 Vibe Coding 实践',
      en: 'AI-MUD Project Retro: Product-Grade Vibe Coding'
    },
    summary: {
      zh: '回顾 156+ 轮迭代、14 次代码审查和 17 个架构决策，分享 Vibe Coding 与产品级工程质量兼顾的实战经验。',
      en: 'Retrospective on 156+ iterations, 14 code reviews, and 17 ADRs — balancing vibe coding agility with product-grade engineering quality.'
    },
    tags: ['Vibe Coding', 'Project Management', 'DevEx'],
    date: '2026-04-09',
    url: 'posts/ai-mud-project-retro/index.html',
    color: '#d4a83a',
    phase: 2.1, speed: 0.85,
    relations: ['copilot-harness-eng', 'agentic-skill-exec', 'mlx-optimization', 'llm-client-arch']
  },
  {
    id: 'mlx-optimization',
    parentId: 'ai-mud',
    type: 'article',
    title: {
      zh: 'Apple Silicon 上的 MLX 模型优化实践',
      en: 'MLX Model Optimization on Apple Silicon'
    },
    summary: {
      zh: '基于 MLX 框架构建 FLUX 图像管线，实现 23GB→6GB 的 4-bit 量化，通过分阶段内存释放使 16GB Mac 运行 6B 模型。',
      en: 'Built a FLUX pipeline on MLX with 4-bit quantization (23GB→6GB), enabling 6B models on 16GB Macs via phased memory release.'
    },
    tags: ['MLX', 'Apple Silicon', 'Model Optimization'],
    date: '2026-04-09',
    url: 'posts/mlx-model-optimization/index.html',
    color: '#c8962e',
    phase: 4.2, speed: 0.95,
    relations: ['agentic-skill-exec', 'ai-mud-retro', 'llm-client-arch']
  },

  // ════════════════════════════════════════
  // 文章 — Microsoft AI（直属）
  // ════════════════════════════════════════
  {
    id: 'ms-ai-customer-cases',
    parentId: 'microsoft-ai',
    type: 'article',
    title: {
      zh: 'Microsoft AI 客户案例全景：1000+ 企业转型故事',
      en: 'Microsoft AI Customer Cases: 1000+ Enterprise Transformation Stories'
    },
    summary: {
      zh: '精选 Microsoft Cloud Blog 代表性案例，按产品、行业、业务成果分类，涵盖痛点、方案、量化收益，支持交互式筛选。',
      en: 'Curated Microsoft AI customer cases by product, industry, and outcomes, with pain points, solutions, and interactive filtering.'
    },
    tags: ['Customer Cases', 'AI Transformation', 'Microsoft AI'],
    date: '2026-04-10',
    url: 'posts/microsoft-ai-customer-cases/index.html',
    color: '#ff7a00',
    phase: 4.5, speed: 0.78,
    relations: ['enterprise-agent-arch', 'agentic-ai-adoption']
  },

  {
    id: 'low-code-ai-era',
    parentId: 'power-apps',
    type: 'article',
    title: {
      zh: '低代码的 AI 时代生死局：以 Power Apps 为例的演进分析',
      en: 'Low-Code in the AI Era: Evolution Analysis with Power Apps'
    },
    summary: {
      zh: '以 Power Apps 为案例追溯低代码四阶段演进（表单→平台→AI→Agent），提炼决定平台存亡的六项关键属性与趋势预测。',
      en: 'Traces low-code evolution through four phases using Power Apps, distilling six survival attributes and future trend predictions.'
    },
    tags: ['Low-Code', 'Power Apps', 'AI Era', 'Platform Strategy'],
    date: '2026-04-11',
    url: 'posts/low-code-ai-era/index.html',
    color: '#a855f7',
    phase: 3.8, speed: 0.82,
    relations: ['ms-ai-customer-cases', 'copilot-studio-overview', 'enterprise-agent-arch']
  },
  {
    id: 'powerapps-vibe-coding',
    parentId: 'power-apps',
    type: 'article',
    title: {
      zh: 'Power Apps Vibe Coding：设计理念、双轨架构与竞品对比',
      en: 'Power Apps Vibe Coding: Design Philosophy, Dual-Track Architecture & Competitive Comparison'
    },
    summary: {
      zh: '分析 Microsoft Vibe Coding 双轨方案：浏览器端 Power Apps Vibe 和 IDE 端 MCP Plugin，与 Cursor/Bolt/Lovable 做六维对比。',
      en: 'Analyzes Microsoft\'s dual-track Vibe Coding: browser-based Power Apps Vibe and IDE-based MCP Plugin, with six-dimension competitive comparison.'
    },
    tags: ['Vibe Coding', 'Power Apps', 'MCP', 'AI Development'],
    date: '2026-04-11',
    url: 'posts/powerapps-vibe-coding/index.html',
    color: '#9333ea',
    phase: 1.4, speed: 0.88,
    relations: ['low-code-ai-era', 'copilot-harness-eng']
  },
  {
    id: 'dataverse-security-roles',
    parentId: 'power-platform',
    type: 'article',
    title: {
      zh: 'Dataverse Security Role 完全指南：概念、预定义角色与最佳实践',
      en: 'Dataverse Security Role Guide: Concepts, Predefined Roles & Best Practices'
    },
    summary: {
      zh: '系统梳理 Dataverse 安全角色体系：核心概念、9 个预定义角色权限矩阵、角色分配策略和生产环境最佳实践。',
      en: 'Comprehensive guide to Dataverse security roles: concepts, 9 predefined role permission matrices, assignment strategies, and production best practices.'
    },
    tags: ['Dataverse', 'Security', 'Power Platform', 'RBAC'],
    date: '2026-04-16',
    url: 'posts/dataverse-security-roles/index.html',
    color: '#a855f7',
    phase: 2.4, speed: 0.82,
    relations: ['low-code-ai-era']
  },
  {
    id: 'dataverse-intelligence',
    parentId: 'power-apps',
    type: 'article',
    title: {
      zh: 'Dataverse Intelligence 入门：业务上下文层、Business Skills 与 MCP Server',
      en: 'Dataverse Intelligence Primer: Business Context Layer, Business Skills & MCP Server'
    },
    summary: {
      zh: 'Work IQ 在业务数据维度的延伸：用 Business Skills 沉淀组织流程，通过 Dataverse MCP Server preview 让所有 agent 复用。',
      en: 'Work IQ extended to business data: capture org processes as reusable Business Skills, exposed to all agents via Dataverse MCP Server preview.'
    },
    tags: ['Dataverse', 'MCP', 'Copilot', 'Business Skills', 'Power Platform'],
    date: '2026-05-20',
    url: 'posts/dataverse-intelligence/index.html',
    color: '#06b6d4',
    phase: 2.7, speed: 0.84,
    relations: ['dataverse-security-roles', 'copilot-studio-overview', 'power-platform-governance']
  },

  {
    id: 'power-platform-governance',
    parentId: 'power-platform',
    type: 'article',
    title: {
      zh: 'Power Platform 治理速览：从许可到运维落地',
      en: 'Power Platform Governance Quickstart: Licensing to Operations'
    },
    summary: {
      zh: '基于微软官方文档，先用 7 阶段项目流程讲清"哪个角色在哪个阶段做什么"，再依次拆解许可、容量、环境、权限与治理监控，并给出 30 天落地路径。',
      en: '7-stage project process showing who does what when, then licensing, capacity, environments, access, and monitoring — plus a 30-day plan.'
    },
    tags: ['Power Platform', 'Governance', 'Licensing', 'Dataverse Capacity', 'Enterprise IT'],
    date: '2026-05-12',
    url: 'posts/power-platform-governance/index.html',
    color: '#8b5cf6',
    phase: 4.2, speed: 0.83,
    relations: ['low-code-ai-era', 'copilot-studio-overview', 'agentic-sales-mobile-proposal']
  },
  {
    id: 'power-platform-pay-as-you-go-billing-plan',
    parentId: 'power-platform',
    type: 'article',
    title: {
      zh: 'Power Platform按量付费开通指南',
      en: 'Power Platform Pay-as-You-Go Billing Plan Setup Guide'
    },
    summary: {
      zh: '面向客户团队，逐步交接开通前提、平台与 Azure 权限，完成计费计划、环境和产品核对，再安排成本告警与安全停用。',
      en: 'A customer setup manual with per-step prerequisites and scoped roles for billing plans, environments, product checks, cost alerts, and safe disabling.'
    },
    tags: ['Power Platform', 'Pay-as-you-go', 'Azure', 'Billing', 'Permissions'],
    date: '2026-11-11',
    url: 'posts/power-platform-pay-as-you-go-billing-plan/index.html',
    color: '#8b5cf6',
    phase: 4.4, speed: 0.83,
    relations: ['power-platform-governance', 'copilot-studio-overview']
  },
  {
    id: 'dynamics-365-ce-tenant-separation',
    parentId: 'power-platform',
    type: 'article',
    title: {
      zh: 'CRM 系统拆分评估指南：可行性、架构与实现路径',
      en: 'CRM System Separation Assessment: Feasibility, Architecture, and Delivery Paths'
    },
    summary: {
      zh: '以 Success by Design 五阶段与三道评审闸门为主线，覆盖五项可行性闸门、三条路径、目标架构、数据边界与分阶段实施。',
      en: 'A reusable CRM separation guide anchored on Success by Design, covering feasibility gates, three paths, architecture, data boundaries, and phased delivery.'
    },
    tags: ['CRM', 'Carve-Out', 'Separation Assessment', 'Success by Design', 'Dynamics 365', 'Dataverse', 'Power Platform'],
    date: '2026-07-15',
    url: 'posts/dynamics-365-ce-tenant-separation/index.html',
    color: '#7c3aed',
    phase: 4.5, speed: 0.84,
    relations: ['power-platform-governance', 'dataverse-security-roles']
  },
  {
    id: 'power-platform-pricing-quote-tool',
    parentId: 'power-platform',
    type: 'article',
    title: {
      zh: 'Power Platform 报价体系与互动估算器：从需求到产品配置',
      en: 'Power Platform Pricing System & Interactive Estimator: From Requirements to Product Configuration'
    },
    summary: {
      zh: '梳理 Power Platform 计费规则，含 AI Credit、方案对比、交互式报价器与 BVM ROI 自助测算。',
      en: 'Power Platform pricing with AI credits, option comparison, an interactive quote estimator, and BVM ROI calculator.'
    },
    tags: ['Power Platform', 'Pricing', 'Licensing', 'Estimator', 'ROI'],
    date: '2026-04-17',
    url: 'posts/power-platform-pricing-quote-tool/index.html',
    color: '#7e22ce',
    phase: 5.6, speed: 0.84,
    relations: ['powerapps-vibe-coding', 'low-code-ai-era', 'copilot-studio-overview']
  },
  {
    id: 'power-platform-skills',
    parentId: 'power-apps',
    type: 'article',
    title: {
      zh: 'Power Platform Skills：微软官方 AI Agent 插件市场解析',
      en: 'Power Platform Skills: Microsoft Official AI Agent Plugin Marketplace Analysis'
    },
    summary: {
      zh: '解析微软开源的 AI Agent 插件市场，4 个插件 26+ Skills 覆盖 Power Platform 创建→部署→数据→认证全流程。',
      en: 'Analyzes Microsoft\'s open-source plugin marketplace for Claude Code/Copilot CLI, with 4 plugins and 26+ skills covering the full Power Platform lifecycle.'
    },
    tags: ['Power Platform', 'AI Agent', 'Plugin', 'MCP', 'Claude Code'],
    date: '2026-04-28',
    url: 'posts/power-platform-skills/index.html',
    color: '#9333ea',
    phase: 4.2, speed: 0.86,
    relations: ['powerapps-vibe-coding', 'low-code-ai-era', 'copilot-harness-eng']
  },
  {
    id: 'power-apps-code-app',
    parentId: 'power-apps',
    type: 'article',
    title: {
      zh: 'Power Apps Code App：专业开发者的托管应用新路径',
      en: 'Power Apps Code App: A New Managed App Path for Pro Developers'
    },
    summary: {
      zh: '梳理 Code App 架构、开发与部署，并提供 2026 年 8 月官方 Copilot Studio Agent 基础连接流程。',
      en: 'Covers Code App architecture, development, deployment, and the August 2026 official workflow for basic Copilot Studio Agent connectivity.'
    },
    tags: ['Power Apps', 'Code App', 'Copilot Studio', 'AI Agent', 'React', 'TypeScript'],
    date: '2026-09-03',
    url: 'posts/power-apps-code-app/index.html',
    color: '#7c3aed',
    phase: 4.5, speed: 0.84,
    relations: ['power-platform-governance', 'powerapps-vibe-coding', 'power-platform-skills']
  },

  // ════════════════════════════════════════
  // 文章 — Copilot Studio（挂在二级分组下，共 57 篇；含创新治理子分组合计 61 篇）
  // ════════════════════════════════════════
  {
    id: 'copilot-studio-constraints',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: 'Microsoft Copilot Studio 约束条件与工程边界',
      en: 'Microsoft Copilot Studio: Constraints & Engineering Boundaries'
    },
    summary: {
      zh: '整理 Copilot Studio 的 RPM 配额、Topics/Instructions 硬限制、知识源同步约束和 generative orchestration 已知限制。',
      en: 'Catalogs Copilot Studio quotas, hard limits on Topics/Instructions, knowledge source sync constraints, and orchestration limitations.'
    },
    tags: ['Copilot Studio', 'Platform Constraints', 'Enterprise Agent'],
    date: '2026-04-09',
    url: 'posts/copilot-studio-constraints/index.html',
    color: '#7c3aed',
    phase: 0, speed: 0.88,
    relations: ['enterprise-agent-arch', 'agentic-ai-adoption']
  },
  {
    id: 'copilot-studio-streaming-verification',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: '验证 Copilot Studio 流式输出：Classic 与 New Agent 的两条运行时路径',
      en: 'Verifying Copilot Studio Streaming Across Classic and New Agent Runtimes'
    },
    summary: {
      zh: '区分 Classic/New Agent 与 D2E 身份模式，定义 app-only S2S Gateway 的挑战、定位、架构、API、会话隔离、SSE 与验收规范。',
      en: 'Separates Classic/New Agent paths and defines the challenges, role, architecture, API, isolation, SSE, and acceptance contract for an app-only S2S gateway.'
    },
    tags: ['Copilot Studio', 'Livestreaming', 'Direct Line', 'Direct Engine', 'S2S Gateway'],
    date: '2026-06-15',
    url: 'posts/copilot-studio-streaming-verification/index.html',
    color: '#0ea5e9',
    phase: 1.6, speed: 0.85,
    relations: ['copilot-studio-constraints', 'copilot-studio-vs-agent-sdk']
  },
  {
    id: 'copilot-studio-memory',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: 'Copilot Studio 记忆管理机制：变量作用域、对话历史与知识检索',
      en: 'Copilot Studio Memory Management: Variable Scopes, Conversation History & Knowledge Retrieval'
    },
    summary: {
      zh: '整理 Copilot Studio 四层记忆机制：Topic 变量、Global 变量、对话历史和知识检索，包含 5 项缺失能力的变通方案。',
      en: 'Catalogs four memory layers in Copilot Studio agents with workarounds for 5 missing capabilities across variables, history, and retrieval.'
    },
    tags: ['Copilot Studio', 'Memory Management', 'State Architecture'],
    date: '2026-04-09',
    url: 'posts/copilot-studio-memory/index.html',
    color: '#9333ea',
    phase: 3.2, speed: 0.82,
    relations: ['copilot-studio-constraints']
  },
  {
    id: 'copilot-studio-overview',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: 'Microsoft Copilot Studio：定位、能力、落地路径与费用',
      en: 'Microsoft Copilot Studio: Positioning, Capabilities, Adoption & Pricing'
    },
    summary: {
      zh: '按2026年11月微软官方资料更新：三大Harness、Apps与托管运行时预览、推理模型缓存及Computer Use计费、身份治理和可复算费用示例。',
      en: 'Updated against November 2026 Microsoft documentation: three harnesses, Apps and Managed Runtime preview, reasoning cache and computer-use billing, identity governance, and reproducible cost examples.'
    },
    tags: ['Copilot Studio', 'Platform Overview', 'Licensing'],
    date: '2026-11-02',
    url: 'posts/copilot-studio-overview/index.html',
    color: '#6d28d9',
    phase: 1.6, speed: 0.85,
    relations: ['copilot-studio-constraints', 'copilot-studio-memory', 'copilot-studio-ignite-2026-whats-new']
  },
  {
    id: 'copilot-studio-vs-agent-sdk',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: 'Copilot Studio 与 Agents SDK：产品定位、协作关系与场景选型',
      en: 'Copilot Studio vs Agents SDK: Positioning, Relationship & Scenario Selection'
    },
    summary: {
      zh: '基于官方文档对比 Copilot Studio（低代码）与 M365 Agents SDK（Pro-code）的职责边界、协作模式和六个场景选型依据。',
      en: 'Compares Copilot Studio (low-code) with M365 Agents SDK (pro-code) on scope, collaboration, and 6 scenario-based selection criteria.'
    },
    tags: ['Copilot Studio', 'Agent SDK', 'Architecture Decision', 'Foundry'],
    date: '2026-04-16',
    url: 'posts/copilot-studio-vs-agent-sdk/index.html',
    color: '#7c3aed',
    phase: 4.8, speed: 0.80,
    relations: ['copilot-studio-overview', 'copilot-studio-constraints', 'enterprise-agent-arch']
  },
  {
    id: 'copilot-studio-cua',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: 'Copilot Studio CUA：让 Agent 操作网页与桌面应用的能力、边界与成本',
      en: 'Copilot Studio CUA: GUI Automation Capability, Limits & Cost'
    },
    summary: {
      zh: '梳理 Copilot Studio CUA 的能力、三种运行方式、成功率边界、日志治理与 5 Credits/step 成本，判断何时该用 GUI 自动化。',
      en: 'Explains Copilot Studio CUA across runtime options, reliability limits, logging, and 5-credits-per-step economics for GUI automation decisions.'
    },
    tags: ['Copilot Studio', 'Computer Use', 'GUI Automation', 'Agent Governance'],
    date: '2026-04-22',
    url: 'posts/copilot-studio-cua/index.html',
    color: '#7c3aed',
    phase: 3.5, speed: 0.83,
    relations: ['copilot-studio-overview', 'copilot-studio-constraints', 'copilot-studio-vs-agent-sdk']
  },
  {
    id: 'copilot-studio-mcp-cross-tenant',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: 'Copilot Studio 跨租户 MCP：Global 调通 21Vianet',
      en: 'Cross-Tenant MCP: Global Copilot Studio Reaches 21Vianet'
    },
    summary: {
      zh: 'Global Copilot Studio 实测调通 21Vianet Dataverse MCP，跨云边界存在可行路径。',
      en: 'Global Copilot Studio verified reaching 21Vianet Dataverse MCP — a workable path across the cloud boundary.'
    },
    tags: ['Copilot Studio', 'MCP', 'Dataverse', 'Cross-Tenant', 'Sovereign Cloud'],
    date: '2026-05-28',
    url: 'posts/copilot-studio-mcp-cross-tenant/index.html',
    color: '#8b5cf6',
    phase: 5.4, speed: 0.81,
    relations: ['copilot-studio-overview', 'dataverse-security-roles', 'copilot-studio-constraints']
  },
  {
    id: 'copilot-studio-new-agent-knowledge-query',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: 'Copilot Studio New Agent 知识问答迁移：Dataverse 检索与答案规范',
      en: 'Copilot Studio New Agent Knowledge QA: Dataverse Retrieval And Answer Rules'
    },
    summary: {
      zh: '复刻经典 Knowledge Agent：用 faq_topic 列域、faq_article 检索、unbound action 参数契约和答案规范控制 New Agent。',
      en: 'Reproduces classic Knowledge Agent behavior with faq_topic domains, faq_article retrieval, unbound action contracts, and answer rules.'
    },
    tags: ['Copilot Studio', 'New Agent', 'Dataverse', 'Knowledge QA', 'Adaptive Cards'],
    date: '2026-06-15',
    url: 'posts/copilot-studio-new-agent-knowledge-query/index.html',
    color: '#8b5cf6',
    phase: 5.8, speed: 0.82,
    relations: ['copilot-studio-mcp-cross-tenant', 'copilot-studio-constraints', 'dataverse-security-roles']
  },

  // ════════════════════════════════════════
  // 文章 — AI 工程实践（项目设计文档）
  // ════════════════════════════════════════
  {
    id: 'study-room-design',
    parentId: 'knowledge-hub-design-docs',
    type: 'article',
    title: {
      zh: 'Knowledge Hub 设计文档：交互式知识图谱的架构与实现',
      en: 'Knowledge Hub Design Document: Architecture of an Interactive Knowledge Graph'
    },
    summary: {
      zh: '更新版设计文档：覆盖四视图首页、单数据源架构、自动讲解/录屏/邮件分享能力与研究到发布闭环。',
      en: 'Updated design document on the four-view homepage, single-source data model, narration/recording/email sharing, and the research-to-publish workflow.'
    },
    tags: ['Design Document', 'Architecture', 'Knowledge Graph'],
    date: '2026-04-11',
    url: 'posts/study-room-design/index.html',
    color: '#0fb5ae',
    phase: 3.8, speed: 0.75,
    relations: ['copilot-harness-eng', 'presentation-narration-design']
  },
  {
    id: 'presentation-narration-design',
    parentId: 'knowledge-hub-design-docs',
    type: 'article',
    title: {
      zh: '演示模式自动讲解：LLM Narrative 生成与语音合成设计',
      en: 'Presentation Auto-Narrate: LLM Narrative Generation & Speech Synthesis Design'
    },
    summary: {
      zh: '为演示模式增加 LLM 驱动的自动讲解，含四层架构、状态机、Look-ahead pipeline 和 Web Speech API 集成。',
      en: 'Adds LLM-driven auto-narration to presentation mode with four-layer architecture, state machine, look-ahead pipeline, and Web Speech API.'
    },
    tags: ['Design Document', 'Presentation', 'LLM', 'Speech'],
    date: '2026-04-14',
    url: 'posts/presentation-narration-design/index.html',
    color: '#7c3aed',
    phase: 4.5, speed: 0.7,
    relations: ['study-room-design', 'presentation-style-optimization']
  },
  {
    id: 'presentation-style-optimization',
    parentId: 'knowledge-hub-design-docs',
    type: 'article',
    title: {
      zh: '演示模式内容与式样优化设计',
      en: 'Presentation Mode Content & Style Optimization Design'
    },
    summary: {
      zh: '针对排版可读性、讲解认知负荷和移动端录制三个维度，基于五款产品基准分析提出三层渐进式优化方案。',
      en: 'Three-phase optimization for presentation typography, narration focus mode, and mobile recording viewport, benchmarked against five industry products.'
    },
    tags: ['Design Document', 'Presentation', 'UX', 'Mobile'],
    date: '2026-04-20',
    url: 'posts/presentation-style-optimization/index.html',
    color: '#7c3aed',
    phase: 5.2, speed: 0.72,
    relations: ['presentation-narration-design', 'study-room-design', 'mobile-present-design']
  },
  {
    id: 'mobile-present-design',
    parentId: 'knowledge-hub-design-docs',
    type: 'article',
    title: {
      zh: '演示模式手机端优化设计（已下线）',
      en: 'Mobile Presentation Mode (Retired)'
    },
    summary: {
      zh: '归档设计：独立手机演示模式已于 2026-07-30 下线，9:16 录制比例继续保留。',
      en: 'Archived design: the standalone mobile presentation mode was retired on 2026-07-30; 9:16 recording remains available.'
    },
    tags: ['Design Document', 'Presentation', 'Mobile', 'UX'],
    date: '2026-04-21',
    url: 'posts/mobile-present-design/index.html',
    color: '#7c3aed',
    phase: 5.8, speed: 0.68,
    relations: ['presentation-style-optimization', 'presentation-narration-design', 'study-room-design']
  },
  {
    id: 'markdown-rendering-pipeline',
    parentId: 'knowledge-hub-design-docs',
    type: 'article',
    title: {
      zh: 'Markdown 渲染管线：内容与展现解耦',
      en: 'Markdown Rendering Pipeline: Decoupling Content from Presentation'
    },
    summary: {
      zh: '提出从纯 HTML 向 Markdown 渲染管线演进的方案：三阶段路线图、技术选型对比和渐进式迁移策略。',
      en: 'Proposes evolving from pure HTML to a Markdown rendering pipeline: three-phase roadmap, tech comparison, and incremental migration strategy.'
    },
    tags: ['Architecture', 'Markdown', 'Content Pipeline', 'Knowledge Hub'],
    date: '2026-04-16',
    url: 'posts/markdown-rendering-pipeline/index.html',
    color: '#0fb5ae',
    phase: 2.8, speed: 0.75,
    relations: ['study-room-design', 'study-room-standards']
  },
  {
    id: 'knowledge-hub-diagram-engine',
    parentId: 'knowledge-hub-design-docs',
    type: 'article',
    title: {
      zh: 'Knowledge Hub 图表引擎：从文章语义到 Draw.io 与双语 SVG',
      en: 'Knowledge Hub Diagram Engine: From Article Semantics to Draw.io and Bilingual SVG'
    },
    summary: {
      zh: '用 DiagramSpec、确定性布局和质量闸门生成可编辑 Draw.io 与双语 SVG，以真实架构图、流程图和时序图验证完整链路。',
      en: 'Turns article semantics into editable Draw.io and bilingual SVG through DiagramSpec, validated by real architecture, flow, and sequence diagrams.'
    },
    tags: ['Architecture', 'DiagramSpec', 'Draw.io', 'Content Pipeline'],
    date: '2026-08-08',
    url: 'posts/knowledge-hub-diagram-engine/index.html',
    color: '#0d8f8c',
    phase: 3.2, speed: 0.78,
    relations: ['study-room-design', 'article-design-system', 'markdown-rendering-pipeline']
  },

  // ════════════════════════════════════════
  // 二级分组 — Knowledge Hub 审查报告
  // ════════════════════════════════════════
  {
    id: 'knowledge-hub-reviews',
    parentId: 'knowledge-hub',
    type: 'topic',
    label: { zh: '审查报告', en: 'Review Reports' },
    color: '#0d8f8c',
    phase: 5.0, speed: 0.82
  },
  {
    id: 'knowledge-hub-design-docs',
    parentId: 'knowledge-hub',
    type: 'topic',
    label: { zh: '设计文档', en: 'Design Docs' },
    color: '#0fb5ae',
    phase: 4.2, speed: 0.8
  },

  // ════════════════════════════════════════
  // 文章 — Knowledge Hub（治理与审查）
  // ════════════════════════════════════════
  {
    id: 'study-room-standards',
    parentId: 'knowledge-hub-design-docs',
    type: 'article',
    title: {
      zh: 'Knowledge Hub 内容治理规范：研究、撰写、布局与审核',
      en: 'Knowledge Hub Content Governance: Research, Writing, Layout & Audit Standards'
    },
    summary: {
      zh: '涵盖研究、撰写、首页模块架构、布局组件、演示和审核七个维度的单一权威设计规范（v1.1）。',
      en: 'Authoritative spec v1.1 covering research, writing, homepage modules, layout components, presentation, and audit standards.'
    },
    tags: ['Design Standards', 'Content Governance', 'Knowledge Hub'],
    date: '2026-04-13',
    url: 'posts/study-room-standards/index.html',
    color: '#14b8a6',
    phase: 1.2, speed: 0.82,
    relations: ['study-room-design']
  },
  {
    id: 'study-room-review-2026q2',
    parentId: 'knowledge-hub-reviews',
    type: 'article',
    title: {
      zh: 'Knowledge Hub 首次代码审查报告（2026-Q2）',
      en: 'Knowledge Hub Code Review #1 (2026-Q2)'
    },
    summary: {
      zh: '基于 9 维度 ABCD 框架对 18 篇文章和首页代码进行全面审查，总体 B+ 级，附 7 项行动计划。',
      en: 'Comprehensive B+ review of 18 articles and homepage using the 9-dimension ABCD framework, with 7 action items.'
    },
    tags: ['Code Review', 'Quality Audit', 'Knowledge Hub'],
    date: '2026-04-11',
    url: 'posts/study-room-review-2026q2/index.html',
    color: '#0d8f8c',
    phase: 5.0, speed: 0.78,
    relations: ['study-room-standards', 'study-room-design']
  },
  {
    id: 'architecture-review-2026-0415',
    parentId: 'knowledge-hub-reviews',
    type: 'article',
    title: {
      zh: 'Knowledge Hub 周期架构复盘（2026-04-15）',
      en: 'Knowledge Hub Periodic Architecture Review (2026-04-15)'
    },
    summary: {
      zh: '第二次 9 维度审查：40 篇文章、演示脚本 +64.3% 膨胀、CSS 突破红线，综合 C+，含拆分方案与 7 项行动计划。',
      en: 'Second 9-dimension review: 40 articles, presentation script +64.3% bloat, CSS past red line, overall C+, with split plan and 7 action items.'
    },
    tags: ['Architecture Review', 'Code Review', 'Knowledge Hub'],
    date: '2026-04-15',
    url: 'posts/architecture-review-2026-0415/index.html',
    color: '#0d8f8c',
    phase: 1.5, speed: 0.80,
    relations: ['study-room-review-2026q2', 'homepage-architecture-review', 'study-room-standards']
  },
  {
    id: 'study-room-code-architecture-review-2026-06-15',
    parentId: 'knowledge-hub-reviews',
    type: 'article',
    title: {
      zh: 'Knowledge Hub 代码与架构审查报告（2026-06-15）',
      en: 'Knowledge Hub Code and Architecture Review (2026-06-15)'
    },
    summary: {
      zh: '第三次代码与架构审查：111 篇公开文章、3 篇暂不公开页面、145 个知识节点，识别平台化重构窗口。',
      en: 'Third code and architecture review: 111 public articles, 3 intentionally private pages, 145 knowledge nodes, and a platform refactor roadmap.'
    },
    tags: ['Architecture Review', 'Code Review', 'Knowledge Hub', 'Quality Audit'],
    date: '2026-06-15',
    url: 'posts/study-room-code-architecture-review-2026-06-15/index.html',
    color: '#0d8f8c',
    phase: 2.2, speed: 0.79,
    relations: ['architecture-review-2026-0415', 'homepage-architecture-review', 'study-room-standards']
  },
  {
    id: 'knowledge-graph-org',
    parentId: 'knowledge-hub',
    type: 'article',
    title: {
      zh: '知识图谱组织方案研究：六种范式的理论基础、实现逻辑与对比分析',
      en: 'Knowledge Graph Organization Research: Theoretical Foundations, Implementation & Comparison of Six Paradigms'
    },
    summary: {
      zh: '基于认知科学与信息可视化理论，对比层级树、概念图等六种知识组织范式，制定三阶段混合架构演进路线。',
      en: 'Compares six knowledge organization paradigms grounded in cognitive science, with a three-phase hybrid architecture roadmap.'
    },
    tags: ['Knowledge Graph', 'Information Visualization', 'Knowledge Organization', 'Architecture'],
    date: '2026-04-12',
    url: 'posts/knowledge-graph-organization/index.html',
    color: '#14b8a6',
    phase: 0.5, speed: 0.80,
    relations: ['study-room-design', 'study-room-standards', 'study-room-review-2026q2']
  },
  {
    id: 'homepage-architecture-review',
    parentId: 'knowledge-hub-reviews',
    type: 'article',
    title: {
      zh: '首页 index.html 架构审查报告',
      en: 'Homepage index.html Architecture Review'
    },
    summary: {
      zh: '对 5,608 行首页深度架构审查：4 种布局耦合分析、2 个上帝函数拆分方案、模块化重构路线图。',
      en: 'Deep architecture review of the 5,608-line homepage: coupling analysis across 4 layouts, god-function splits, and modular refactoring roadmap.'
    },
    tags: ['Architecture Review', 'Code Review', 'Knowledge Hub', 'Refactoring'],
    date: '2026-04-13',
    url: 'posts/homepage-architecture-review/index.html',
    color: '#0d8f8c',
    phase: 3.8, speed: 0.78,
    relations: ['study-room-review-2026q2', 'study-room-design', 'study-room-standards']
  },
  {
    id: 'article-design-system',
    parentId: 'knowledge-hub-design-docs',
    type: 'article',
    title: {
      zh: '文章设计系统：视觉规范与组件样式文档',
      en: 'Article Design System: Visual Specification & Component Style Guide'
    },
    summary: {
      zh: '完整记录文章页面视觉规范——色彩令牌、字体系统、间距圆角、阴影层级、核心组件样式与响应式断点。',
      en: 'Full article page visual spec: color tokens, typography, spacing/radius, shadow tiers, core component styles, and responsive breakpoints.'
    },
    tags: ['Design System', 'CSS', 'Visual Specification'],
    date: '2026-04-20',
    url: 'posts/article-design-system/index.html',
    color: '#ff7a00',
    phase: 5.2, speed: 0.72,
    relations: ['study-room-design', 'study-room-standards']
  },
  {
    id: 'pptx-export-design',
    parentId: 'knowledge-hub-design-docs',
    type: 'article',
    title: {
      zh: 'PPT 导出设计：布局网格、字体令牌与标注示例',
      en: 'PPT Export Design: Layout Grid, Typography Tokens & Annotated Examples'
    },
    summary: {
      zh: 'PptxGenJS 导出管线的完整视觉规范——幻灯片网格、三级字体层级、色彩令牌、五类布局标注示例与导出约定。',
      en: 'Full visual spec for PptxGenJS export: slide grid, 3-tier typography, color tokens, 5 annotated slide examples, and layout conventions.'
    },
    tags: ['PPT Export', 'Design System', 'PptxGenJS', 'Visual Specification'],
    date: '2026-04-22',
    url: 'posts/pptx-export-design/index.html',
    color: '#ff7a00',
    phase: 0.8, speed: 0.76,
    relations: ['article-design-system', 'study-room-design']
  },

  // ════════════════════════════════════════
  // 二级分组 — AI 时事雷达（定期刊物）
  // ════════════════════════════════════════
  {
    id: 'ai-radar',
    parentId: 'ai-engineering-practice',
    type: 'topic',
    label: { zh: 'AI 时事雷达', en: 'AI Radar' },
    color: '#e11d48',
    phase: 4.5, speed: 0.82
  },

  // ════════════════════════════════════════
  // 文章 — AI 时事雷达 2026W15
  // ════════════════════════════════════════
  // ════════════════════════════════════════
  // 根节点 — 升学规划
  // ════════════════════════════════════════
  {
    id: 'education-planning',
    parentId: null,
    type: 'topic',
    label: { zh: '教育', en: 'Education' },
    color: '#e11d48',
    orbitIndex: 3, phase: 3.8, speed: 0.48
  },
  {
    id: 'edu-fundamentals',
    parentId: 'education-planning',
    type: 'topic',
    label: { zh: '基础理论', en: 'Fundamentals' },
    color: '#f43f5e',
    phase: 0.2, speed: 0.88
  },
  {
    id: 'edu-high-school-math',
    parentId: 'edu-fundamentals',
    type: 'topic',
    label: { zh: '高中数学', en: 'High School Mathematics' },
    color: '#f59e0b',
    phase: 0.35, speed: 0.90
  },
  {
    id: 'edu-high-school-algebra-functions',
    parentId: 'edu-high-school-math',
    type: 'topic',
    label: { zh: '代数与函数', en: 'Algebra and Functions' },
    color: '#f97316',
    phase: 0.7, speed: 0.92
  },
  {
    id: 'edu-high-school-geometry-algebra',
    parentId: 'edu-high-school-math',
    type: 'topic',
    label: { zh: '几何与代数', en: 'Geometry and Algebra' },
    color: '#14b8a6',
    phase: 1.45, speed: 0.90
  },
  {
    id: 'edu-calculus',
    parentId: 'edu-high-school-math',
    type: 'topic',
    label: { zh: '微积分', en: 'Calculus' },
    color: '#fb7185',
    phase: 0.3, speed: 0.9
  },

  // ════════════════════════════════════════
  // 高中数学专题文章（2025 日常修订版课程标准）
  // ════════════════════════════════════════
  {
    id: 'exam-performance-modeling',
    parentId: 'edu-high-school-math',
    type: 'article',
    title: {
      zh: '从考试成绩到预测模型：如何分析试卷难度与个人优势',
      en: 'From Exam Scores to Prediction: Modeling Difficulty and Relative Advantage'
    },
    summary: {
      zh: '以24次考试记录说明变量定义、模型构建、参数估计与时序检验，区分条件预测和真实高考推断，并提供四章结构的答辩演示。',
      en: 'Uses 24 exams to explain variables, model construction, estimation, and temporal evaluation, with explicit prediction limits and a four-chapter defense presentation.'
    },
    tags: ['High School Mathematics', 'Mathematical Modeling', 'Regression', 'Prediction', 'Uncertainty'],
    date: '2026-09-25',
    url: 'posts/exam-performance-modeling/index.html',
    color: '#f59e0b',
    phase: 0.85, speed: 0.9,
    relations: []
  },
  {
    id: 'high-school-log-change-base',
    parentId: 'edu-high-school-algebra-functions',
    type: 'article',
    title: {
      zh: '对数换底公式：把陌生底数化成可计算形式',
      en: 'Change of Base: Converting Any Logarithm Into a Computable Form'
    },
    summary: {
      zh: '从指数定义推导换底公式，串联定义域、对数运算、方程、不等式与六道分层练习。',
      en: 'Derives change of base from exponents, then connects domains, logarithm laws, equations, inequalities, and graded practice.'
    },
    tags: ['High School Mathematics', 'Logarithms', 'Change of Base', 'Functions'],
    date: '2026-07-16',
    url: 'posts/high-school-log-change-base/index.html',
    color: '#f97316',
    phase: 0.45, speed: 0.93,
    relations: ['high-school-sequences', 'calculus-derivatives']
  },
  {
    id: 'high-school-sequences',
    parentId: 'edu-high-school-algebra-functions',
    type: 'article',
    title: {
      zh: '数列：用离散函数描述递推与累积',
      en: 'Sequences: Describing Recurrence and Accumulation With Discrete Functions'
    },
    summary: {
      zh: '以离散函数统一数列表示、等差与等比通项、前 n 项和、现实建模及数学归纳法。',
      en: 'Unifies sequence representations, arithmetic and geometric terms and sums, modeling, and mathematical induction.'
    },
    tags: ['High School Mathematics', 'Sequences', 'Arithmetic Sequence', 'Geometric Sequence'],
    date: '2026-07-16',
    url: 'posts/high-school-sequences/index.html',
    color: '#f97316',
    phase: 1.15, speed: 0.91,
    relations: ['high-school-log-change-base', 'calculus-derivatives']
  },
  {
    id: 'high-school-vector-operations',
    parentId: 'edu-high-school-geometry-algebra',
    type: 'article',
    title: {
      zh: '向量运算：加减、数乘、数量积与投影',
      en: 'Vector Operations: Addition, Scalar Multiplication, Dot Products, and Projection'
    },
    summary: {
      zh: '系统讲解向量加减、数乘、坐标、数量积与投影，并明确不存在通用的向量除以向量。',
      en: 'Covers vector operations, coordinates, dot products, and projection while clarifying that general vector division is undefined.'
    },
    tags: ['High School Mathematics', 'Vectors', 'Dot Product', 'Projection'],
    date: '2026-07-16',
    url: 'posts/high-school-vector-operations/index.html',
    color: '#14b8a6',
    phase: 0.35, speed: 0.92,
    relations: ['high-school-solid-geometry', 'high-school-conic-sections']
  },
  {
    id: 'high-school-complex-numbers',
    parentId: 'edu-high-school-geometry-algebra',
    type: 'article',
    title: {
      zh: '复数：从数系扩充到复平面运算',
      en: 'Complex Numbers: From Number-System Extension to Plane Geometry'
    },
    summary: {
      zh: '从 i² = −1 建立复数代数形式、复平面、模、共轭与四则运算，并介绍三角表示。',
      en: 'Builds complex form, plane geometry, modulus, conjugates, and arithmetic from i² = −1, with trigonometric form as extension.'
    },
    tags: ['High School Mathematics', 'Complex Numbers', 'Complex Plane', 'Conjugate'],
    date: '2026-07-16',
    url: 'posts/high-school-complex-numbers/index.html',
    color: '#14b8a6',
    phase: 1.05, speed: 0.90,
    relations: ['high-school-vector-operations']
  },
  {
    id: 'high-school-solid-geometry',
    parentId: 'edu-high-school-geometry-algebra',
    type: 'article',
    title: {
      zh: '立体几何：从空间关系到向量度量',
      en: 'Solid Geometry: From Spatial Relations to Vector Measurement'
    },
    summary: {
      zh: '贯通线面平行垂直、空间角与距离、几何体体积，以及方向向量和法向量的坐标方法。',
      en: 'Connects spatial parallelism, perpendicularity, angles, distances, solids, direction vectors, and normal-vector methods.'
    },
    tags: ['High School Mathematics', 'Solid Geometry', 'Spatial Vectors', 'Planes'],
    date: '2026-07-16',
    url: 'posts/high-school-solid-geometry/index.html',
    color: '#14b8a6',
    phase: 1.75, speed: 0.88,
    relations: ['high-school-vector-operations', 'high-school-conic-sections']
  },
  {
    id: 'high-school-conic-sections',
    parentId: 'edu-high-school-geometry-algebra',
    type: 'article',
    title: {
      zh: '圆锥曲线：从轨迹定义到方程与性质',
      en: 'Conic Sections: From Locus Definitions to Equations and Properties'
    },
    summary: {
      zh: '以距离条件统一椭圆、双曲线和抛物线，讲解标准方程、焦点性质及直线联立。',
      en: 'Unifies ellipses, hyperbolas, and parabolas through loci, standard equations, focal properties, and line intersections.'
    },
    tags: ['High School Mathematics', 'Conic Sections', 'Ellipse', 'Hyperbola', 'Parabola'],
    date: '2026-07-16',
    url: 'posts/high-school-conic-sections/index.html',
    color: '#14b8a6',
    phase: 2.45, speed: 0.86,
    relations: ['high-school-vector-operations', 'high-school-solid-geometry']
  },

  // ════════════════════════════════════════
  // 微积分系列文章（5 篇）
  // ════════════════════════════════════════
  {
    id: 'calculus-intro-change',
    parentId: 'edu-calculus',
    type: 'article',
    title: {
      zh: '变化的语言：从速度表到微积分',
      en: 'The Language of Change: From Speedometers to Calculus'
    },
    summary: {
      zh: '以手机电量、冰淇淋融化、骑车上学等日常场景引入"变化率"概念，揭示代数的局限与微积分的必要性。',
      en: 'Introduces the concept of rate of change through everyday scenarios, revealing why algebra falls short and calculus is needed.'
    },
    tags: ['Calculus', 'Rate of Change', 'Introduction'],
    date: '2026-04-14',
    url: 'posts/calculus-intro-change/index.html',
    color: '#fb7185',
    phase: 0.2, speed: 0.92,
    relations: ['calculus-limits']
  },
  {
    id: 'calculus-limits',
    parentId: 'edu-calculus',
    type: 'article',
    title: {
      zh: '逼近的艺术：极限思想入门',
      en: 'The Art of Approaching: Introduction to Limits'
    },
    summary: {
      zh: '通过芝诺悖论、无穷级数和相机变焦类比，建立"无限逼近可以得到精确结果"的极限直觉。',
      en: 'Builds limit intuition through Zeno\'s paradox, infinite series, and camera zoom analogies.'
    },
    tags: ['Calculus', 'Limits', 'Infinity'],
    date: '2026-04-14',
    url: 'posts/calculus-limits/index.html',
    color: '#fb7185',
    phase: 1.0, speed: 0.90,
    relations: ['calculus-intro-change', 'calculus-derivatives']
  },
  {
    id: 'calculus-derivatives',
    parentId: 'edu-calculus',
    type: 'article',
    title: {
      zh: '导数：捕捉瞬间的变化率',
      en: 'Derivatives: Capturing Instantaneous Rate of Change'
    },
    summary: {
      zh: '从差商定义到公式、切线、单调性、极值与闭区间最值，覆盖 2025 课标高中导数完整范围。',
      en: 'Covers the full 2025 senior-high derivative scope: limits, rules, tangents, monotonicity, and local and absolute extrema.'
    },
    tags: ['Calculus', 'Derivatives', 'Tangent Line', 'Monotonicity', 'Extrema'],
    date: '2026-07-16',
    url: 'posts/calculus-derivatives/index.html',
    color: '#fb7185',
    phase: 1.8, speed: 0.88,
    relations: ['calculus-limits', 'calculus-integrals', 'high-school-sequences', 'high-school-log-change-base']
  },
  {
    id: 'calculus-integrals',
    parentId: 'edu-calculus',
    type: 'article',
    title: {
      zh: '积分：化零为整的累积术',
      en: 'Integrals: The Art of Accumulation'
    },
    summary: {
      zh: '用切片求和思想理解积分，从 GPS 里程到降雨量累计，展示"曲线下面积"的广泛应用。',
      en: 'Explains integrals through slice-and-sum thinking, from GPS mileage to rainfall accumulation.'
    },
    tags: ['Calculus', 'Integrals', 'Riemann Sum'],
    date: '2026-04-14',
    url: 'posts/calculus-integrals/index.html',
    color: '#fb7185',
    phase: 2.6, speed: 0.86,
    relations: ['calculus-derivatives', 'calculus-fundamental-theorem']
  },
  {
    id: 'calculus-fundamental-theorem',
    parentId: 'edu-calculus',
    type: 'article',
    title: {
      zh: '微积分基本定理：最优美的数学联系',
      en: 'The Fundamental Theorem of Calculus: The Most Beautiful Connection'
    },
    summary: {
      zh: '揭示导数与积分的互逆关系，用水箱、过山车设计等案例展示基本定理如何统一微积分并驱动现代工程。',
      en: 'Reveals the inverse relationship between derivatives and integrals, showing how the theorem unifies calculus and powers engineering.'
    },
    tags: ['Calculus', 'Fundamental Theorem', 'Newton', 'Leibniz'],
    date: '2026-04-14',
    url: 'posts/calculus-fundamental-theorem/index.html',
    color: '#fb7185',
    phase: 3.4, speed: 0.84,
    relations: ['calculus-integrals', 'calculus-derivatives']
  },

  {
    id: 'edu-physics',
    parentId: 'edu-fundamentals',
    type: 'topic',
    label: { zh: '中学物理增强练习', en: 'Physics Enhanced Practice' },
    color: '#0ea5e9',
    phase: 2.2, speed: 0.88
  },

  // ── 二级分组 — 四校自招冲刺 ──
  {
    id: 'physics-zizhao-sprint',
    parentId: 'edu-physics',
    type: 'topic',
    label: { zh: '四校自招冲刺', en: 'Selective-Exam Sprint' },
    color: '#f43f5e',
    phase: 5.6, speed: 0.80
  },
  {
    id: 'physics-sprint-mechanics',
    parentId: 'physics-zizhao-sprint',
    type: 'article',
    title: { zh: '力学冲刺：正交分解、匀变速、圆周运动、胡克定律与功能关系', en: 'Mechanics Sprint: Decomposition, Kinematics, Circular Motion, Hooke, and Energy' },
    summary: { zh: '为四校联考自招冲刺整理：正交分解、匀变速、重力加速度、功能关系、圆周运动与胡克定律六个考点，每个配方法、推导、详解例题与易错清单。', en: 'Sprint prep for selective exams: decomposition, kinematics, gravity, energy, circular motion, and Hooke law, each with worked examples and pitfalls.' },
    tags: ['Physics', 'Mechanics', 'Exam Prep', 'Kinematics'],
    date: '2026-06-23',
    url: 'posts/physics-sprint-mechanics/index.html',
    color: '#0284c7',
    phase: 0.3, speed: 0.90,
    relations: ['forces-equilibrium', 'uniform-acceleration', 'work-energy', 'physics-sprint-circuits']
  },
  {
    id: 'physics-sprint-circuits',
    parentId: 'physics-zizhao-sprint',
    type: 'article',
    title: { zh: '电路混联：识别结构、等效电阻、电流电压分配与功率', en: 'Series-Parallel Circuits: Structure, Equivalent R, I/U Sharing, and Power' },
    summary: { zh: '用一个贯穿全文的例题，把电路混联的识别结构、等效电阻、电流电压分配、电功率与电表动态分析串成一条解题流程。', en: 'One running example threads series-parallel circuits: reading structure, equivalent resistance, current and voltage sharing, power, and dynamic meter analysis.' },
    tags: ['Physics', 'Circuits', 'Exam Prep', 'Ohm'],
    date: '2026-06-23',
    url: 'posts/physics-sprint-circuits/index.html',
    color: '#7c3aed',
    phase: 1.0, speed: 0.88,
    relations: ['dc-circuits', 'physics-sprint-mechanics']
  },

  // ── 二级分组 — 力学 ──
  {
    id: 'physics-mechanics',
    parentId: 'edu-physics',
    type: 'topic',
    label: { zh: '力学', en: 'Mechanics' },
    color: '#0284c7',
    phase: 0.0, speed: 0.90
  },
  {
    id: 'describing-motion',
    parentId: 'physics-mechanics',
    type: 'article',
    title: { zh: '运动的描述：位移、速度与加速度', en: 'Describing Motion: Displacement, Velocity & Acceleration' },
    summary: { zh: '从跑步计时到汽车仪表盘，建立位移、速度、加速度三大运动学量的直觉，掌握矢量与标量的区别。', en: 'Builds intuition for displacement, velocity, and acceleration through everyday motion scenarios.' },
    tags: ['Physics', 'Kinematics', 'Velocity', 'Acceleration'],
    date: '2026-04-17',
    url: 'posts/describing-motion/index.html',
    color: '#0284c7',
    phase: 0.2, speed: 0.92,
    relations: ['uniform-acceleration']
  },
  {
    id: 'uniform-acceleration',
    parentId: 'physics-mechanics',
    type: 'article',
    title: { zh: '匀变速直线运动：公式与自由落体', en: 'Uniform Acceleration & Free Fall' },
    summary: { zh: '推导匀变速运动三大公式，用自由落体和刹车问题演示应用，配合v-t图像分析。', en: 'Derives the three kinematic equations, applies them to free fall and braking problems with v-t graph analysis.' },
    tags: ['Physics', 'Kinematics', 'Free Fall', 'v-t Graph'],
    date: '2026-04-17',
    url: 'posts/uniform-acceleration/index.html',
    color: '#0284c7',
    phase: 0.6, speed: 0.90,
    relations: ['describing-motion', 'forces-equilibrium']
  },
  {
    id: 'forces-equilibrium',
    parentId: 'physics-mechanics',
    type: 'article',
    title: { zh: '力与平衡：重力、弹力、摩擦力', en: 'Forces & Equilibrium: Gravity, Elasticity, Friction' },
    summary: { zh: '系统梳理三种常见力的产生条件和计算方法，掌握受力分析与力的合成分解技巧。', en: 'Systematically covers gravity, elastic force, and friction with force analysis and vector decomposition.' },
    tags: ['Physics', 'Forces', 'Equilibrium', 'Friction'],
    date: '2026-04-17',
    url: 'posts/forces-equilibrium/index.html',
    color: '#0284c7',
    phase: 1.0, speed: 0.88,
    relations: ['uniform-acceleration', 'newtons-laws']
  },
  {
    id: 'newtons-laws',
    parentId: 'physics-mechanics',
    type: 'article',
    title: { zh: '牛顿运动定律：从惯性到 F=ma', en: "Newton's Laws: From Inertia to F=ma" },
    summary: { zh: '从太空失重到电梯超重，用实例拆解牛顿三大定律，训练整体法与隔离法解题。', en: "Explores Newton's three laws through weightlessness and elevator problems, training system and isolation methods." },
    tags: ['Physics', 'Newton', 'F=ma', 'Inertia'],
    date: '2026-04-17',
    url: 'posts/newtons-laws/index.html',
    color: '#0284c7',
    phase: 1.4, speed: 0.86,
    relations: ['forces-equilibrium', 'circular-motion']
  },
  {
    id: 'circular-motion',
    parentId: 'physics-mechanics',
    type: 'article',
    title: { zh: '圆周运动：从旋转木马到卫星轨道', en: 'Circular Motion: From Carousels to Satellite Orbits' },
    summary: { zh: '讲解线速度、角速度、向心力和向心加速度，用转弯、卫星、离心机等场景强化理解与计算。', en: 'Covers linear/angular speed, centripetal force and acceleration through turning, satellites, and centrifuge scenarios.' },
    tags: ['Physics', 'Circular Motion', 'Centripetal Force', 'Mechanics'],
    date: '2026-04-16',
    url: 'posts/circular-motion/index.html',
    color: '#0284c7',
    phase: 1.8, speed: 0.90,
    relations: ['newtons-laws', 'gravitation']
  },
  {
    id: 'gravitation',
    parentId: 'physics-mechanics',
    type: 'article',
    title: { zh: '万有引力与航天：从苹果到卫星', en: 'Universal Gravitation & Spaceflight' },
    summary: { zh: '从牛顿苹果到三大宇宙速度，掌握万有引力定律、天体运动和卫星变轨的核心计算。', en: 'From Newton\'s apple to cosmic velocities, mastering gravitational law, celestial motion and orbital maneuvers.' },
    tags: ['Physics', 'Gravitation', 'Satellite', 'Cosmic Velocity'],
    date: '2026-04-17',
    url: 'posts/gravitation/index.html',
    color: '#0284c7',
    phase: 2.2, speed: 0.88,
    relations: ['circular-motion', 'work-energy']
  },
  {
    id: 'work-energy',
    parentId: 'physics-mechanics',
    type: 'article',
    title: { zh: '功与能：动能定理与机械能守恒', en: 'Work & Energy: Kinetic Energy Theorem & Conservation' },
    summary: { zh: '用过山车和弹弓场景建立功、动能、势能概念，掌握动能定理和机械能守恒定律的解题套路。', en: 'Builds work-energy concepts through roller coasters and slingshots, mastering kinetic energy theorem and conservation.' },
    tags: ['Physics', 'Work', 'Energy', 'Conservation'],
    date: '2026-04-17',
    url: 'posts/work-energy/index.html',
    color: '#0284c7',
    phase: 2.6, speed: 0.86,
    relations: ['gravitation', 'momentum']
  },
  {
    id: 'momentum',
    parentId: 'physics-mechanics',
    type: 'article',
    title: { zh: '动量：碰撞中的守恒与变化', en: 'Momentum: Conservation in Collisions' },
    summary: { zh: '从台球碰撞到火箭推进，掌握动量定理和动量守恒定律，区分弹性与非弹性碰撞。', en: 'From billiard collisions to rocket propulsion, mastering impulse-momentum theorem and conservation law.' },
    tags: ['Physics', 'Momentum', 'Collision', 'Conservation'],
    date: '2026-04-17',
    url: 'posts/momentum/index.html',
    color: '#0284c7',
    phase: 3.0, speed: 0.84,
    relations: ['work-energy']
  },
  {
    id: 'buoyancy-principle',
    parentId: 'physics-mechanics',
    type: 'article',
    title: { zh: '浮力：从液体压强到阿基米德原理', en: 'Buoyancy: From Liquid Pressure to Archimedes' },
    summary: { zh: '用称重、沉浮、盐水、潜艇四个可调实验，把液体压强、阿基米德原理与浮沉条件连成一条因果链，覆盖中考与自招。', en: 'Four adjustable labs link liquid pressure, the Archimedes principle, and float-sink conditions into one causal chain for exam prep.' },
    tags: ['Physics', 'Buoyancy', 'Archimedes', 'Pressure'],
    date: '2026-06-07',
    url: 'posts/buoyancy-principle/index.html',
    color: '#0284c7',
    phase: 3.4, speed: 0.82,
    relations: ['forces-equilibrium', 'work-energy']
  },

  // ── 二级分组 — 热学 ──
  {
    id: 'physics-thermodynamics',
    parentId: 'edu-physics',
    type: 'topic',
    label: { zh: '热学', en: 'Thermodynamics' },
    color: '#ea580c',
    phase: 1.2, speed: 0.88
  },
  {
    id: 'molecular-kinetic-theory',
    parentId: 'physics-thermodynamics',
    type: 'article',
    title: { zh: '分子动理论与内能', en: 'Molecular Kinetic Theory & Internal Energy' },
    summary: { zh: '从扩散现象到布朗运动，理解分子运动规律与内能概念，掌握温度的微观本质。', en: 'From diffusion to Brownian motion, understanding molecular dynamics, internal energy, and temperature at microscale.' },
    tags: ['Physics', 'Molecular', 'Internal Energy', 'Temperature'],
    date: '2026-04-17',
    url: 'posts/molecular-kinetic-theory/index.html',
    color: '#ea580c',
    phase: 0.3, speed: 0.90,
    relations: ['thermodynamics-laws']
  },
  {
    id: 'thermodynamics-laws',
    parentId: 'physics-thermodynamics',
    type: 'article',
    title: { zh: '热力学定律：从蒸汽机到熵', en: 'Laws of Thermodynamics: From Steam Engines to Entropy' },
    summary: { zh: '用发动机和冰箱场景讲解热力学第一、第二定律，理解能量转化的方向性与效率极限。', en: 'Explains first and second laws through engines and refrigerators, understanding energy conversion directionality.' },
    tags: ['Physics', 'Thermodynamics', 'Entropy', 'Heat Engine'],
    date: '2026-04-17',
    url: 'posts/thermodynamics-laws/index.html',
    color: '#ea580c',
    phase: 1.5, speed: 0.88,
    relations: ['molecular-kinetic-theory']
  },

  // ── 二级分组 — 电磁学 ──
  {
    id: 'physics-electromagnetism',
    parentId: 'edu-physics',
    type: 'topic',
    label: { zh: '电磁学', en: 'Electromagnetism' },
    color: '#7c3aed',
    phase: 2.4, speed: 0.86
  },
  {
    id: 'electrostatics',
    parentId: 'physics-electromagnetism',
    type: 'article',
    title: { zh: '静电场：从库仑定律到电势能', en: 'Electrostatics: From Coulomb\'s Law to Electric Potential Energy' },
    summary: { zh: '用气球摩擦和闪电引入静电概念，掌握库仑定律、电场强度、电势差和电势能的计算。', en: 'Introduces electrostatics through balloon friction and lightning, mastering Coulomb\'s law and electric potential.' },
    tags: ['Physics', 'Electrostatics', 'Coulomb', 'Electric Field'],
    date: '2026-04-17',
    url: 'posts/electrostatics/index.html',
    color: '#7c3aed',
    phase: 0.3, speed: 0.90,
    relations: ['dc-circuits']
  },
  {
    id: 'dc-circuits',
    parentId: 'physics-electromagnetism',
    type: 'article',
    title: { zh: '恒定电流：欧姆定律与电路分析', en: 'DC Circuits: Ohm\'s Law & Circuit Analysis' },
    summary: { zh: '从手电筒到复杂电路，掌握欧姆定律、串并联、电功率和内外电路的分析方法。', en: 'From flashlights to complex circuits, mastering Ohm\'s law, series/parallel, power, and internal resistance analysis.' },
    tags: ['Physics', 'Circuits', 'Ohm', 'Resistance'],
    date: '2026-04-17',
    url: 'posts/dc-circuits/index.html',
    color: '#7c3aed',
    phase: 1.0, speed: 0.88,
    relations: ['electrostatics', 'magnetic-fields']
  },
  {
    id: 'magnetic-fields',
    parentId: 'physics-electromagnetism',
    type: 'article',
    title: { zh: '磁场：安培力与洛伦兹力', en: 'Magnetic Fields: Ampere Force & Lorentz Force' },
    summary: { zh: '从指南针到电动机，理解磁场的产生与性质，掌握安培力和洛伦兹力的方向判断与计算。', en: 'From compass to motors, understanding magnetic fields, mastering Ampere and Lorentz force direction and calculation.' },
    tags: ['Physics', 'Magnetic Field', 'Ampere', 'Lorentz Force'],
    date: '2026-04-17',
    url: 'posts/magnetic-fields/index.html',
    color: '#7c3aed',
    phase: 1.7, speed: 0.86,
    relations: ['dc-circuits', 'electromagnetic-induction']
  },
  {
    id: 'electromagnetic-induction',
    parentId: 'physics-electromagnetism',
    type: 'article',
    title: { zh: '电磁感应：法拉第定律与楞次定律', en: 'Electromagnetic Induction: Faraday\'s & Lenz\'s Laws' },
    summary: { zh: '用发电机和无线充电场景讲解电磁感应，掌握感应电动势的计算和楞次定律的方向判断。', en: 'Explains electromagnetic induction through generators and wireless charging, mastering EMF calculation and Lenz\'s law.' },
    tags: ['Physics', 'Induction', 'Faraday', 'Lenz'],
    date: '2026-04-17',
    url: 'posts/electromagnetic-induction/index.html',
    color: '#7c3aed',
    phase: 2.4, speed: 0.84,
    relations: ['magnetic-fields', 'ac-em-waves']
  },
  {
    id: 'ac-em-waves',
    parentId: 'physics-electromagnetism',
    type: 'article',
    title: { zh: '交变电流与电磁波', en: 'Alternating Current & Electromagnetic Waves' },
    summary: { zh: '从家用电器到手机信号，理解交流电的产生与变压器原理，认识电磁波谱与通信应用。', en: 'From home appliances to phone signals, understanding AC generation, transformers, EM spectrum and communications.' },
    tags: ['Physics', 'AC', 'Transformer', 'EM Waves'],
    date: '2026-04-17',
    url: 'posts/ac-em-waves/index.html',
    color: '#7c3aed',
    phase: 3.1, speed: 0.82,
    relations: ['electromagnetic-induction']
  },

  // ── 二级分组 — 光学 ──
  {
    id: 'physics-optics',
    parentId: 'edu-physics',
    type: 'topic',
    label: { zh: '光学', en: 'Optics' },
    color: '#0d9488',
    phase: 3.6, speed: 0.84
  },
  {
    id: 'geometric-optics',
    parentId: 'physics-optics',
    type: 'article',
    title: { zh: '几何光学：反射、折射与全反射', en: 'Geometric Optics: Reflection, Refraction & Total Internal Reflection' },
    summary: { zh: '从镜子到光纤，掌握反射定律、折射定律（斯涅尔定律）和全反射的条件与应用。', en: 'From mirrors to fiber optics, mastering reflection, Snell\'s law of refraction, and total internal reflection.' },
    tags: ['Physics', 'Optics', 'Reflection', 'Refraction'],
    date: '2026-04-17',
    url: 'posts/geometric-optics/index.html',
    color: '#0d9488',
    phase: 0.4, speed: 0.90,
    relations: ['wave-optics']
  },
  {
    id: 'wave-optics',
    parentId: 'physics-optics',
    type: 'article',
    title: { zh: '波动光学：干涉、衍射与偏振', en: 'Wave Optics: Interference, Diffraction & Polarization' },
    summary: { zh: '从肥皂泡彩虹到偏光太阳镜，理解光的波动性，掌握双缝干涉和薄膜干涉的条纹分析。', en: 'From soap bubbles to polarized sunglasses, understanding wave nature of light with double-slit and thin-film analysis.' },
    tags: ['Physics', 'Wave Optics', 'Interference', 'Diffraction'],
    date: '2026-04-17',
    url: 'posts/wave-optics/index.html',
    color: '#0d9488',
    phase: 1.8, speed: 0.88,
    relations: ['geometric-optics']
  },
  {
    id: 'convex-lens-imaging',
    parentId: 'physics-optics',
    type: 'article',
    title: { zh: '凸透镜成像规律：物距决定像的性质', en: 'Convex Lens Imaging: How Object Distance Sets the Image' },
    summary: { zh: '用一张可拖动的光路图把物距、像距与像的虚实、正倒、大小连成连续规律，覆盖照相机、投影仪、放大镜与眼睛。', en: 'A draggable ray diagram links object distance, image distance, and the image\'s nature into one rule, covering camera, projector, magnifier and the eye.' },
    tags: ['Physics', 'Optics', 'Convex Lens', 'Imaging'],
    date: '2026-06-07',
    url: 'posts/convex-lens-imaging/index.html',
    color: '#0d9488',
    phase: 3.0, speed: 0.86,
    relations: ['geometric-optics']
  },

  // ── 二级分组 — 近代物理 ──
  {
    id: 'physics-modern',
    parentId: 'edu-physics',
    type: 'topic',
    label: { zh: '近代物理', en: 'Modern Physics' },
    color: '#be185d',
    phase: 4.8, speed: 0.82
  },
  {
    id: 'quantum-intro',
    parentId: 'physics-modern',
    type: 'article',
    title: { zh: '量子世界初探：光电效应与波粒二象性', en: 'Quantum Intro: Photoelectric Effect & Wave-Particle Duality' },
    summary: { zh: '从紫外线验钞到光电门，理解光电效应实验与爱因斯坦光子说，认识德布罗意波。', en: 'From UV counterfeit detection to photoelectric gates, understanding the photoelectric effect and de Broglie waves.' },
    tags: ['Physics', 'Quantum', 'Photoelectric', 'Wave-Particle'],
    date: '2026-04-17',
    url: 'posts/quantum-intro/index.html',
    color: '#be185d',
    phase: 0.5, speed: 0.88,
    relations: ['atomic-nuclear']
  },
  {
    id: 'atomic-nuclear',
    parentId: 'physics-modern',
    type: 'article',
    title: { zh: '原子与原子核：核反应与放射性衰变', en: 'Atoms & Nuclei: Nuclear Reactions & Radioactive Decay' },
    summary: { zh: '从卢瑟福散射到核电站，掌握原子结构模型、核反应方程和放射性衰变的半衰期计算。', en: 'From Rutherford scattering to nuclear power, mastering atomic models, nuclear equations and half-life calculations.' },
    tags: ['Physics', 'Nuclear', 'Radioactivity', 'Half-life'],
    date: '2026-04-17',
    url: 'posts/atomic-nuclear/index.html',
    color: '#be185d',
    phase: 1.8, speed: 0.86,
    relations: ['quantum-intro']
  },

  {
    id: 'edu-linear-algebra',
    parentId: 'edu-fundamentals',
    type: 'topic',
    label: { zh: '线性代数', en: 'Linear Algebra' },
    color: '#e11d48',
    phase: 1.6, speed: 0.88
  },
  {
    id: 'edu-machine-learning',
    parentId: 'edu-fundamentals',
    type: 'topic',
    label: { zh: '机器学习', en: 'Machine Learning' },
    color: '#be123c',
    phase: 3.0, speed: 0.86
  },
  {
    id: 'edu-subject',
    parentId: 'education-planning',
    type: 'topic',
    label: { zh: '学科教育', en: 'Subject Education' },
    color: '#dc2626',
    phase: 1.8, speed: 0.85,
    hidden: true
  },

  {
    id: 'ai-radar-2026w15',
    parentId: 'ai-radar',
    type: 'article',
    title: {
      zh: 'AI 时事雷达 2026W15：本周最值得关注的 20 件 AI 大事',
      en: 'AI Radar 2026W15: Top 20 AI Events This Week'
    },
    summary: {
      zh: '覆盖 2026 年 4 月上半月 20 件 AI 大事：模型发布、Agent 生态冲突、治理挑战与安全伦理，附分析和行动建议。',
      en: 'Top 20 AI events from early April 2026 covering model releases, agent conflicts, governance, and safety, with analysis and recommendations.'
    },
    tags: ['AI Radar', 'Weekly', 'Industry Analysis'],
    date: '2026-04-12',
    url: 'posts/ai-radar-2026w15/index.html',
    color: '#0d8f8c',
    phase: 4.5, speed: 0.85,
    relations: ['enterprise-agent-arch', 'hermes-open-model']
  },

  {
    id: 'ai-radar-2026w16',
    parentId: 'ai-radar',
    type: 'article',
    title: {
      zh: 'AI 时事雷达 2026W16：Agent 平台化加速、模型性能争议与治理落地',
      en: 'AI Radar 2026W16: Agent Platformization, Model Quality Concerns & Governance Data'
    },
    summary: {
      zh: '覆盖 2026 年 4 月第三周 16 件 AI 大事：Agent 平台化四方混战、Claude 变蠢争议、Stanford HAI 报告揭示中美差距收窄至 2.7%。',
      en: '16 AI events from mid-April 2026: agent platformization race, Claude quality concerns, Stanford HAI report showing US-China gap narrowing to 2.7%.'
    },
    tags: ['AI Radar', 'Weekly', 'Industry Analysis'],
    date: '2026-04-16',
    url: 'posts/ai-radar-2026w16/index.html',
    color: '#0d8f8c',
    phase: 5.0, speed: 0.85,
    relations: ['ai-radar-2026w15', 'enterprise-agent-arch']
  },

  {
    id: 'ai-radar-2026w17',
    parentId: 'ai-radar',
    type: 'article',
    title: {
      zh: 'AI 时事雷达 2026W17：桌面超级应用之争、Opus 4.7 与编码 Agent 估值狂潮',
      en: 'AI Radar 2026W17: Desktop Super App Wars, Opus 4.7 & Coding Agent Valuation Surge'
    },
    summary: {
      zh: '覆盖 2026 年 4 月第四周 15 件 AI 大事：Codex 桌面超级应用升级、Opus 4.7 夺回榜首、Cursor $50B 估值、Tokenmaxxing 生产力警告。',
      en: '15 AI events from late April 2026: Codex desktop super app, Opus 4.7 reclaims top spot, Cursor $50B valuation, Tokenmaxxing productivity warning.'
    },
    tags: ['AI Radar', 'Weekly', 'Industry Analysis'],
    date: '2026-04-20',
    url: 'posts/ai-radar-2026w17/index.html',
    color: '#0d8f8c',
    phase: 5.5, speed: 0.85,
    relations: ['ai-radar-2026w16', 'enterprise-agent-arch']
  },

  {
    id: 'ai-radar-2026w18',
    parentId: 'ai-radar',
    type: 'article',
    title: {
      zh: 'AI 时事雷达 2026W18：GPT-5.5 与 DeepSeek V4 同周对决、Anthropic 千亿融资、Agent 算力重塑',
      en: 'AI Radar 2026W18: GPT-5.5 vs DeepSeek V4, Anthropic\u2019s $40B Round, Agent Compute Reshape'
    },
    summary: {
      zh: '2026/4/20-26 共 15 件 AI 大事：GPT-5.5 上线、DeepSeek V4 开源 1.6T、Google 拟投 Anthropic $40B、Copilot 限流。',
      en: '15 events from 2026/04/20-26: GPT-5.5 launch, DeepSeek V4 Pro open-source 1.6T, Google\u2019s $40B Anthropic bet, Mythos dual crisis, GitHub Copilot throttle.'
    },
    tags: ['AI Radar', 'Weekly', 'Industry Analysis'],
    date: '2026-04-27',
    url: 'posts/ai-radar-2026w18/index.html',
    color: '#0d8f8c',
    phase: 6.0, speed: 0.85,
    relations: ['ai-radar-2026w17', 'enterprise-agent-arch']
  },

  // ════════════════════════════════════════
  // 文章 — LLM 百科全书
  // ════════════════════════════════════════
  {
    id: 'llm-wiki',
    parentId: 'ai-research-model',
    type: 'article',
    title: {
      zh: 'LLM 百科全书：大语言模型关键概念、架构与生态系统全景',
      en: 'LLM Wiki: Key Concepts, Architectures & Ecosystem of Large Language Models'
    },
    summary: {
      zh: '全景梳理 LLM 核心架构、训练范式、八大模型家族、四大能力、推理优化与评测体系，附 2017–2025 演进时间线。',
      en: 'Comprehensive LLM overview: architectures, training, 8 model families, 4 capabilities, inference optimization, and evaluation benchmarks.'
    },
    tags: ['LLM', 'Transformer', 'Model Architecture', 'Training', 'Inference'],
    date: '2026-04-13',
    url: 'posts/llm-wiki/index.html',
    color: '#0ea5e9',
    phase: 2.2, speed: 0.84,
    relations: ['hermes-open-model', 'fc-landscape', 'mlx-optimization']
  },
  {
    id: 'm4-max-local-models',
    parentId: 'ai-research-model',
    type: 'article',
    title: {
      zh: 'MacBook Pro M4 Max 64GB 本地模型部署选型：LLM、图像、视频、语音与音乐生成全景',
      en: 'MacBook Pro M4 Max 64GB Local Model Deployment: LLM, Image, Video, Speech & Music Stack'
    },
    summary: {
      zh: '系统比较 M4 Max 64GB 上本地 LLM、文生图、视频、语音与音乐生成方案，按内存和兼容性给出组合建议。',
      en: 'Compares local AI stacks for M4 Max 64GB across LLM, image, video, speech, and music with Apple Silicon recommendations.'
    },
    tags: ['Apple Silicon', 'Local AI', 'Model Selection', 'MLX'],
    date: '2026-04-12',
    url: 'posts/m4-max-local-models/index.html',
    color: '#38bdf8',
    phase: 4.9, speed: 0.86,
    relations: ['mlx-optimization', 'llm-wiki', 'fc-landscape', 'text-to-image-prompting']
  },
  {
    id: 'ideogram4-local-deployment',
    parentId: 'ai-research-model',
    type: 'article',
    title: {
      zh: 'Ideogram 4 开源模型解读与双机本地部署评估：M4 Max 64GB 与 RTX 3090 24GB',
      en: 'Ideogram 4 Open-Weight Model: Architecture Breakdown and Local Deployment for M4 Max 64GB and RTX 3090 24GB'
    },
    summary: {
      zh: '解读 Ideogram 4（9.3B 单流 DiT + Qwen3-VL-8B 文本编码器）架构与量化，评估 M4 Max 64GB 与 RTX 3090 24GB 的本地可运行性。',
      en: 'Breaks down Ideogram 4 (9.3B single-stream DiT + Qwen3-VL-8B encoder) and assesses local feasibility on M4 Max 64GB and RTX 3090 24GB.'
    },
    tags: ['Ideogram 4', 'Text-to-Image', 'Local AI', 'Quantization', 'Apple Silicon'],
    date: '2026-06-27',
    url: 'posts/ideogram4-local-deployment/index.html',
    color: '#a855f7',
    phase: 5.1, speed: 0.85,
    relations: ['m4-max-local-models', 'text-to-image-prompting']
  },

  // ════════════════════════════════════════
  // 文章 — Hermes Agent 框架深度研究
  // ════════════════════════════════════════
  {
    id: 'hermes-agent-comparison',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: 'Hermes Agent：自进化开源 AI Agent 框架与同类产品对比',
      en: 'Hermes Agent: Self-Evolving Open-Source AI Agent Framework vs Claude Code, Codex CLI & Aider'
    },
    summary: {
      zh: '剖析 Hermes Agent 的持久记忆、自动技能创建和并行子代理能力，与 Claude Code、Codex CLI、Aider 做 15 维对比。',
      en: 'Analyzes Hermes Agent\'s core capabilities with a 15-dimension comparison against Claude Code, Codex CLI, and Aider.'
    },
    tags: ['Agent Framework', 'Hermes Agent', 'Claude Code', 'Codex', 'Aider'],
    date: '2026-04-13',
    url: 'posts/hermes-agent-comparison/index.html',
    color: '#f97316',
    phase: 1.8, speed: 0.88,
    relations: ['hermes-open-model', 'enterprise-agent-arch', 'agentic-skill-exec']
  },

  // ════════════════════════════════════════
  // 文章 — LLM Wiki 个人知识管理
  // ════════════════════════════════════════
  {
    id: 'llm-wiki-pkm',
    parentId: 'ai-research-agent',
    type: 'article',
    title: {
      zh: 'LLM Wiki：用大模型构建持续进化的个人知识库',
      en: 'LLM Wiki: Building a Continuously Evolving Personal Knowledge Base with LLMs'
    },
    summary: {
      zh: '分析 Karpathy 提出的 LLM Wiki 模式：三层架构、三种操作、六大场景，以及“第二大脑 vs 研究索引”的核心争议。',
      en: 'Analyzes Karpathy\'s LLM Wiki pattern: three-layer architecture, three operations, six scenarios, and the second brain vs research index debate.'
    },
    tags: ['LLM Wiki', 'PKM', 'Knowledge Management', 'Karpathy'],
    date: '2026-04-13',
    url: 'posts/llm-wiki-pkm/index.html',
    color: '#f97316',
    phase: 4.6, speed: 0.88,
    relations: ['enterprise-agent-arch', 'copilot-harness-eng', 'knowledge-graph-org']
  },

  // ════════════════════════════════════════
  // 文章 — Obscura 无头浏览器
  // ════════════════════════════════════════
  {
    id: 'obscura-headless-browser',
    parentId: 'ai-research-agent',
    type: 'article',
    title: {
      zh: 'Obscura：为 AI Agent 与抓取而生的 Rust 无头浏览器',
      en: 'Obscura: A Rust Headless Browser Built for AI Agents and Scraping'
    },
    summary: {
      zh: '解读 h4ckf0r0day/obscura：6 个 Rust crate、9 个 CDP Domain、Stealth 反指纹 + 3,520 域名拦截，30 MB 对比 Chromium 200+ MB。',
      en: 'h4ckf0r0day/obscura teardown: 6 Rust crates, 9 CDP domains, built-in stealth with 3,520 blocked trackers, 30 MB vs Chromium 200+ MB.'
    },
    tags: ['Headless Browser', 'Rust', 'CDP', 'Web Scraping', 'AI Agent Tool'],
    date: '2026-05-07',
    url: 'posts/obscura-headless-browser/index.html',
    color: '#f97316',
    phase: 5.4, speed: 0.85,
    relations: ['enterprise-agent-arch', 'agentic-skill-exec']
  },

  // ════════════════════════════════════════
  // 文章 — Progressive Disclosure 设计原理
  // ════════════════════════════════════════
  {
    id: 'progressive-disclosure',
    parentId: 'knowledge-hub',
    type: 'article',
    title: {
      zh: 'Progressive Disclosure：作为设计哲学的渐进呈现',
      en: 'Progressive Disclosure: A Design Philosophy Beyond UI Controls'
    },
    summary: {
      zh: '从认知哲学、信息架构、产品策略、叙事教育到 UI 控件五个层次解析渐进呈现，附六种模式和反模式分析。',
      en: 'Explores progressive disclosure across five layers: cognitive philosophy, information architecture, product strategy, narrative design, and UI controls.'
    },
    tags: ['Progressive Disclosure', 'Interaction Design', 'Cognitive Science', 'UX'],
    date: '2026-04-14',
    url: 'posts/progressive-disclosure/index.html',
    color: '#14b8a6',
    phase: 2.8, speed: 0.82,
    relations: ['study-room-design', 'knowledge-graph-org', 'study-room-standards']
  },

  // ════════════════════════════════════════
  // 文章 — MAI-Image-2 模型研究
  // ════════════════════════════════════════
  {
    id: 'mai-image-2-efficient',
    parentId: 'ai-research-model',
    type: 'article',
    title: {
      zh: '微软 MAI-Image-2 模型家族：自研文生图的效率与商业落地',
      en: 'Microsoft MAI-Image-2 Family: Efficient Self-Developed Text-to-Image for Commercial Use'
    },
    summary: {
      zh: '解析微软首个自研文生图模型 MAI-Image-2 / MAI-Image-2e 的架构、API 规格、竞品对比与适用场景。MAI-Image-2e 快 22%、效率 4 倍。',
      en: 'Microsoft\'s first self-developed text-to-image models MAI-Image-2/2e: diffusion architecture, API specs, and use cases. 2e is 22% faster, 4x more efficient.'
    },
    tags: ['Text-to-Image', 'MAI-Image-2', 'Azure Foundry', 'Diffusion Model'],
    date: '2026-04-16',
    url: 'posts/mai-image-2-efficient/index.html',
    color: '#0ea5e9',
    phase: 5.8, speed: 0.86,
    relations: ['text-to-image-prompting', 'z-image-turbo-prompting']
  },

  // ════════════════════════════════════════
  // 文章 — Z-Image-Turbo 提示词技巧
  // ════════════════════════════════════════
  {
    id: 'z-image-turbo-prompting',
    parentId: 'ai-research-model',
    type: 'article',
    title: {
      zh: 'Z-Image-Turbo 提示词撰写技巧：从基础公式到高级策略',
      en: 'Z-Image-Turbo Prompt Tips: From Basic Formulas to Advanced Strategies'
    },
    summary: {
      zh: '梳理通义 Z-Image-Turbo 的提示词公式、五维词典、PE 推理链与文字渲染专项技巧，6B 参数 8 步推理开源 SOTA。',
      en: 'Z-Image-Turbo prompt guide: formulas, 5-dimension dictionary, PE reasoning chain, text rendering tips. 6B params, 8-step open-source SOTA.'
    },
    tags: ['Prompt Engineering', 'Text-to-Image', 'Z-Image', 'Alibaba'],
    date: '2026-04-19',
    url: 'posts/z-image-turbo-prompting/index.html',
    color: '#ea6428',
    phase: 4.2, speed: 0.88,
    relations: ['text-to-image-prompting', 'mai-image-2-efficient']
  },

  // ════════════════════════════════════════
  // 文章 — Fish Audio S2 模型研究
  // ════════════════════════════════════════
  {
    id: 'fish-audio-s2',
    parentId: 'ai-research-model',
    type: 'article',
    title: {
      zh: 'Fish Audio S2 技术研究：Dual-AR 架构、细粒度语音控制与流式部署边界',
      en: 'Fish Audio S2 Technical Analysis: Dual-AR TTS, Fine-Grained Control, and Streaming Limits'
    },
    summary: {
      zh: '基于技术报告、README 与模型卡，拆解 Fish Audio S2 的 Dual-AR 架构、词级语音控制、流式延迟口径与研究许可边界。',
      en: 'Analyzes Fish Audio S2 across Dual-AR architecture, word-level speech control, streaming latency metrics, and its research-license boundary.'
    },
    tags: ['Text-to-Speech', 'Fish Audio', 'Voice Cloning', 'Speech Model'],
    date: '2026-05-03',
    url: 'posts/fish-audio-s2/index.html',
    color: '#38bdf8',
    phase: 1.1, speed: 0.86,
    relations: ['m4-max-local-models', 'llm-wiki', 'local-music-song-models']
  },

  // ════════════════════════════════════════
  // 文章 — 本地文生音乐与文生歌曲大模型全景探索
  // ════════════════════════════════════════
  {
    id: 'local-music-song-models',
    parentId: 'ai-research-model',
    type: 'article',
    title: {
      zh: '本地部署文生音乐与文生歌曲大模型全景探索：架构拆解、M4 Max 64GB 实测与选型顾问',
      en: 'Local Text-to-Music and Text-to-Song Models: Architecture, M4 Max 64GB Benchmarks, and Advisor'
    },
    summary: {
      zh: '拆解三大开源音乐生成范式与 MiniMax-Music3 权重结构，实测 M4 Max 64GB 部署边界，配套选型沙盒与 64 行到 39 行作词编曲实战。',
      en: 'Dissects open-weight song architectures and MiniMax-Music3 on M4 Max 64GB, with an interactive advisor and a 64-to-39-line songwriting case study.'
    },
    tags: ['Text-to-Music', 'Text-to-Song', 'MiniMax-Music3', 'ACE-Step', 'Apple MLX'],
    date: '2026-11-24',
    url: 'posts/local-music-song-models/index.html',
    color: '#0d8f8c',
    phase: 2.3, speed: 0.86,
    relations: ['m4-max-local-models', 'fish-audio-s2', 'ideogram4-local-deployment', 'mlx-optimization']
  },

  // ════════════════════════════════════════
  // 根节点 — 智能体平台
  // ════════════════════════════════════════
  {
    id: 'agent-platform',
    parentId: 'ai-project-practice',
    type: 'topic',
    label: { zh: '智能体平台', en: 'Agent Platform' },
    color: '#0891b2',
    phase: 0.8, speed: 0.52
  },

  // ════════════════════════════════════════
  // 文章 — 智能体平台设计理念
  // ════════════════════════════════════════
  {
    id: 'agent-platform-philosophy',
    parentId: 'agent-platform',
    type: 'article',
    title: {
      zh: '智能体平台设计理念：边界划分、八条目标与五条已知不适用场景',
      en: 'Agent Platform Design Philosophy: Boundary, Eight Goals and Five Known Limitations'
    },
    summary: {
      zh: '将“抽出智能体运行时”表述为可证伪假设，给出 8 条可观测目标、4 条非目标、与 8 个主流方案的逆维度对比、5 条不适用场景与 IntellyGoal 实证锚点。',
      en: 'Frames runtime extraction as falsifiable: 8 observable goals, 4 non-goals, 7-axis vendor comparison, 5 limitations, IntellyGoal anchor.'
    },
    tags: ['Agent Platform', 'Architecture', 'Multi-Tenant', 'MCP'],
    date: '2026-05-04',
    url: 'posts/agent-platform-philosophy/index.html',
    color: '#0891b2',
    phase: 0.4, speed: 0.9,
    relations: ['agent-platform-requirements', 'agent-platform-hld', 'enterprise-agent-architecture']
  },

  // ════════════════════════════════════════
  // 文章 — 智能体平台需求规格说明书
  // ════════════════════════════════════════
  {
    id: 'agent-platform-requirements',
    parentId: 'agent-platform',
    type: 'article',
    title: {
      zh: '智能体平台需求规格说明书：34 条功能与 24 条非功能需求',
      en: 'Agent Platform SRS: 34 Functional and 24 Non-Functional Requirements'
    },
    summary: {
      zh: 'IEEE 830 风格需求规格，含六类角色、两条核心用例、按 MoSCoW 分级的 FR/NFR 编号体系与 GA 验收准则。',
      en: 'IEEE 830 style SRS: six actors, two core use cases, MoSCoW-prioritized FR/NFR numbering, and GA acceptance criteria.'
    },
    tags: ['Agent Platform', 'Requirements', 'SRS', 'MoSCoW'],
    date: '2026-05-04',
    url: 'posts/agent-platform-requirements/index.html',
    color: '#0891b2',
    phase: 1.4, speed: 0.88,
    relations: ['agent-platform-philosophy', 'agent-platform-hld', 'agent-platform-api-spec']
  },

  // ════════════════════════════════════════
  // 文章 — 智能体平台高阶设计
  // ════════════════════════════════════════
  {
    id: 'agent-platform-hld',
    parentId: 'agent-platform',
    type: 'article',
    title: {
      zh: '智能体平台高阶设计：三层视图、11 组件与 5 条数据流',
      en: 'Agent Platform HLD: Three-Layer View, 11 Components and 5 Data Flows'
    },
    summary: {
      zh: '给出三层架构（外部接触面/内部模块/组件细节）、11 核心组件清单、5 条关键数据流、Compact/Scale-Out 双部署形态与 Seed/Overlay 自演化设计。',
      en: 'Three-layer architecture, 11 components, 5 data flows, Compact/Scale-Out deployments and Seed/Overlay self-evolution design.'
    },
    tags: ['Agent Platform', 'High-Level Design', 'LangGraph', 'LiteLLM'],
    date: '2026-05-04',
    url: 'posts/agent-platform-hld/index.html',
    color: '#0891b2',
    phase: 2.5, speed: 0.86,
    relations: ['agent-platform-requirements', 'agent-platform-api-spec', 'agent-platform-intellygoal']
  },

  // ════════════════════════════════════════
  // 文章 — 智能体平台接口规范说明书
  // ════════════════════════════════════════
  {
    id: 'agent-platform-api-spec',
    parentId: 'agent-platform',
    type: 'article',
    title: {
      zh: '智能体平台接口规范说明书：REST + SSE + MCP 单通道',
      en: 'Agent Platform API Specification: REST + SSE + MCP Single Channel'
    },
    summary: {
      zh: '17 个 REST 端点契约、SSE 流式协议、MCP 出站约定（超时/熔断/重试/响应大小），统一错误模型与限流策略。',
      en: 'Defines 17 REST endpoints, SSE streaming, MCP outbound contract with guardrails, unified error model and rate-limit policy.'
    },
    tags: ['Agent Platform', 'API Spec', 'MCP', 'REST'],
    date: '2026-05-04',
    url: 'posts/agent-platform-api-spec/index.html',
    color: '#0891b2',
    phase: 3.7, speed: 0.84,
    relations: ['agent-platform-hld', 'agent-platform-intellygoal', 'function-calling-best-practices']
  },

  // ════════════════════════════════════════
  // 文章 — 智能体平台应用实践（IntellyGoal）
  // ════════════════════════════════════════
  {
    id: 'agent-platform-intellygoal',
    parentId: 'agent-platform',
    type: 'article',
    title: {
      zh: '智能体平台应用实践：IntellyGoal 项目四阶段迁移',
      en: 'Agent Platform Practice: IntellyGoal Four-Phase Migration'
    },
    summary: {
      zh: '记录 IntellyGoal 从业务内嵌智能体迁移到平台首个 MCP 租户的四个阶段，含 5 Skill 拓扑、commit_goal_plan 实现样例与六条经验教训。',
      en: 'IntellyGoal four-phase migration from in-app agent to first MCP tenant: 5 skills, commit_goal_plan sample and six lessons learned.'
    },
    tags: ['Agent Platform', 'Case Study', 'IntellyGoal', 'MCP'],
    date: '2026-05-04',
    url: 'posts/agent-platform-intellygoal/index.html',
    color: '#0891b2',
    phase: 4.9, speed: 0.82,
    relations: ['agent-platform-hld', 'agent-platform-api-spec', 'intellygoal-fc-review']
  },

  // ════════════════════════════════════════
  // 文章 — AI 时代 Application 进化论
  // ════════════════════════════════════════
  {
    id: 'ai-era-app-evolution',
    parentId: 'ai-research-agent',
    type: 'article',
    title: {
      zh: 'Application × AI × Agent：范式综述与前沿设计',
      en: 'Application × AI × Agent: Pattern Survey and Frontier Design'
    },
    summary: {
      zh: 'App / AI / Agent 三元景观把已有 5 种范式定位为概览，深入研究 App-Centric × Agentic 角落的 5 条研究流派、设计原则与 7 个未解问题。',
      en: 'Trinity map of App/AI/Agent: 5 stable patterns as overview, deep dive on the App-Centric x Agentic frontier — 5 research streams and 7 open questions.'
    },
    tags: ['Application', 'AI Agent', 'UI Paradigm', 'Product Strategy', 'Compound AI'],
    date: '2026-05-21',
    url: 'posts/ai-era-application-evolution/index.html',
    color: '#f97316',
    phase: 3.6, speed: 0.84,
    relations: ['enterprise-agent-arch', 'copilot-deep-dive', 'agentic-ai-adoption']
  },

  // ════════════════════════════════════════
  // 文章 — pi Coding Agent Harness
  // ════════════════════════════════════════
  {
    id: 'pi-coding-harness',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: 'Pi × 自研智能体平台：以 Aye aye Captain 为样本的融合与替代决策',
      en: 'Pi and Custom Agent Platforms: Integration and Replacement Decisions from Aye aye Captain'
    },
    summary: {
      zh: '以 Aye aye Captain 的 28 个 Playbook 与 48 个 MCP 工具为样本，判断 Pi 的执行平面价值，并给出接入架构、改造边界与分阶段试点。',
      en: 'Uses Aye aye Captain\'s 28 playbooks and 48 MCP tools to define Pi\'s execution-plane value, integration architecture, platform changes, and staged pilot.'
    },
    tags: ['Pi', 'Agent Platform', 'Agent Runtime', 'MCP', 'Multi-Model', 'Aye aye Captain'],
    date: '2026-07-28',
    url: 'posts/pi-coding-harness/index.html',
    color: '#6366f1',
    phase: 4.1, speed: 0.83,
    relations: ['agent-platform-philosophy', 'copilot-harness-eng', 'hermes-agent-comparison', 'mcp-principles-development']
  },
  {
    id: 'copilot-studio-decision-optimization',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: '快速决策模型如何与Copilot Studio配合，优化2C场景的成本与效率',
      en: 'Fast Decision Models with Copilot Studio: Cost and Efficiency in Consumer Scenarios'
    },
    summary: {
      zh: '以四轮生鲜售后和运营周报为场景，对比四种模型分工的响应速度、费用与准确率，并给出选型准则与测试证据。',
      en: 'Compares four architectures on latency, cost, and accuracy using fresh-food support and an operations report, with selection criteria and evidence.'
    },
    tags: ['Copilot Studio', 'Decision-1', 'Architecture', 'Benchmark', 'Cost Optimization'],
    date: '2026-10-26',
    url: 'posts/copilot-studio-decision-optimization/index.html',
    color: '#9333ea',
    phase: 2.2, speed: 0.84,
    relations: ['copilot-studio-decision-arena', 'copilot-studio-overview', 'copilot-studio-constraints']
  },
  {
    id: 'copilot-studio-decision-arena',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: '快速决策模型 × Copilot Studio：四架构并发对比测试台',
      en: 'Fast Decision Models and Copilot Studio: Four-Architecture Benchmark Arena'
    },
    summary: {
      zh: '使用生鲜售后与周报用例对比四种架构的耗时、费用与质量，支持预设回放和连接本机后端的实时并发测试。',
      en: 'Compares four architectures on latency, cost, and quality, with preset playback and live concurrent testing through a local backend.'
    },
    tags: ['Copilot Studio', 'Decision-1', 'Benchmark', 'Customer Service', 'Interactive Tool'],
    date: '2026-10-26',
    url: 'posts/copilot-studio-decision-arena/index.html',
    color: '#0d9488',
    phase: 3.8, speed: 0.82,
    relations: ['copilot-studio-decision-optimization', 'copilot-studio-streaming-verification']
  },
  {
    id: 'copilot-studio-release-roadmap',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: 'Copilot Studio 官方路线图与发布状态',
      en: 'Copilot Studio Official Roadmap and Release Status'
    },
    summary: {
      zh: '查询 16 条官方路线图与发布对照记录，区分计划日期、预览、发布标记和租户可用性，并核对范围差异与选型条件。',
      en: 'Query 16 cited roadmap and release records; separate plans, preview, launch labels, and tenant availability to validate product-selection conditions.'
    },
    tags: ['Copilot Studio', 'Official Roadmap', 'Release Status', 'Product Selection'],
    date: '2026-11-09',
    url: 'posts/copilot-studio-release-roadmap/index.html',
    color: '#7c3aed',
    phase: 2.4, speed: 0.84,
    relations: ['copilot-studio-overview', 'copilot-studio-constraints', 'copilot-studio-cua', 'copilot-studio-vs-agent-sdk', 'copilot-studio-ignite-2026-whats-new']
  },
  {
    id: 'copilot-studio-managed-runtime-alm',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: 'Copilot Studio Managed Runtime 深度解析：双环境错觉成因与企业级 ALM 实战',
      en: 'Copilot Studio Managed Runtime Deep Dive: Dual-Environment Illusion and Enterprise ALM Practice'
    },
    summary: {
      zh: '拆解托管运行时强制个人环境路由、顶栏环境脱钩、60+15 天休眠清理连锁反应，以及 ms / msagent 双轨跨环境 ALM 实战。',
      en: 'Dissects mandatory personal routing in Copilot Managed Runtime, UI picker decoupling, 60+15 day cleanup triggers, and dual-track CLI ALM promotion.'
    },
    tags: ['Copilot Studio', 'Managed Runtime', 'ALM', 'Environment Routing', 'DevOps'],
    date: '2026-11-24',
    url: 'posts/copilot-studio-managed-runtime-alm/index.html',
    color: '#9333ea',
    phase: 3.1, speed: 0.83,
    relations: ['copilot-studio-streaming-verification', 'copilot-studio-new-agent-knowledge-query', 'agentic-ai-innovation-governance-guide', 'power-apps-code-app', 'copilot-studio-ignite-2026-whats-new']
  },
  {
    id: 'copilot-studio-ignite-2026-whats-new',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026：What\'s New in Copilot Studio 全景深度解析与企业落地指南',
      en: 'Microsoft Ignite 2026: What\'s New in Copilot Studio Deep Dive and Enterprise Adoption Guide'
    },
    summary: {
      zh: '整合 Ignite 2026 旗舰场 BRK267 官方视频课件与实测数据，拆解创作体验、三轨执行内核与百万级规模治理三大支柱及企业选型矩阵。',
      en: 'Integrates Ignite 2026 BRK267 official videos, slides, and benchmarks across Maker Experience, Copilot Harnesses, FinOps, and an enterprise matrix.'
    },
    tags: ['Copilot Studio', 'Microsoft Ignite 2026', 'Copilot Harness', 'Agent FinOps', 'Enterprise Architecture'],
    date: '2026-11-25',
    url: 'posts/copilot-studio-ignite-2026-whats-new/index.html',
    color: '#ea580c',
    phase: 3.7, speed: 0.84,
    relations: ['ignite-2026-brk259-copilot-harness-powers-copilot-studio', 'ignite-2026-brk258-agentic-automation-copilot-studio-blends', 'ignite-2026-brk378-host-apps-anywhere-new-copilot-managed', 'copilot-studio-release-roadmap', 'copilot-studio-managed-runtime-alm']
  },

  // ════════════════════════════════════════
  // 文章 — Microsoft Ignite 2026 独立专题：Copilot Studio 与智能体工程专场系列（45 篇）
  // ════════════════════════════════════════
  {
    id: 'ignite-2026-brk221-govern-once-everywhere-scale-copilot-plugin',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK221]：一次治理，全域复用——用 Microsoft Plugin Registry 规模化扩展 Copilot',
      en: 'Microsoft Ignite 2026 [BRK221]: Govern Once, Use Everywhere—Scaling Copilot with Microsoft Plugin Registry'
    },
    summary: {
      zh: '围绕虚构企业 Caldova 客服门户上线决策的五场连贯实机演示，跑通发现、构建、治理、沉淀技能与多端协同全链路。',
      en: 'Five back-to-back live demos trace Caldova\'s customer-service portal launch across discovery, CLI packaging, admin approval, inline skill authoring, and…'
    },
    tags: ['BRK221', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance', 'Agents', 'Microsoft Copilot'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk221-govern-once-everywhere-scale-copilot-plugin/index.html',
    color: '#d97706',
    phase: 4, speed: 0.84,
    relations: ['ignite-2026-brk262-scale-agents-risk-governance-finops', 'ignite-2026-thr994-trusting-ai-workforce-securing-governing', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-brk234-agentify-business-processes-next-era-business',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK234]：智能体化业务流程——下一代商业应用架构与实战拆解',
      en: 'Microsoft Ignite 2026 [BRK234]: Agentify Your Business Processes—The Next Era of Business Applications'
    },
    summary: {
      zh: '商业软件正在告别孤立表单录入，转向跨协作流、事务库与联络中心的智能体协同。',
      en: 'Business applications are moving beyond isolated form entry toward agentic orchestration across collaboration, systems of record, and contact centers.'
    },
    tags: ['BRK234', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk234-agentify-business-processes-next-era-business/index.html',
    color: '#ea580c',
    phase: 4.6, speed: 0.84,
    relations: ['ignite-2026-brk236-agents-copilot-help-user-done', 'ignite-2026-thr885-agentic-erp-action-build-agents-skills', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-brk236-agents-copilot-help-user-done',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK236]：Copilot 智能体全员赋能——从零代码构建到企业级治理采用',
      en: 'Microsoft Ignite 2026 [BRK236]: Agents in Copilot—Help Every User Get More Done'
    },
    summary: {
      zh: '智能体不仅要造得出，更要在日常工作流内用得稳、管得住、算得清账单。',
      en: 'Getting real value from agents requires seamless in-flow discovery, trusted grounding, and predictable fleet economics.'
    },
    tags: ['BRK236', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption', 'Agents', 'Microsoft Copilot'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk236-agents-copilot-help-user-done/index.html',
    color: '#2563eb',
    phase: 5.2, speed: 0.84,
    relations: ['ignite-2026-brk460-reimagining-clinical-workflows-brown', 'ignite-2026-brk234-agentify-business-processes-next-era-business', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-brk238-frontier-tuning-optimize-ai-agents-real',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK238]：Frontier Tuning——在真实业务流程上构建企业专属智能体学习闭环',
      en: 'Microsoft Ignite 2026 [BRK238]: Frontier Tuning—Building Enterprise Agent Learning Loops for Real-World Outcomes'
    },
    summary: {
      zh: '同构强化学习环境（RLE）贯通私有压力评测、无副作用工具推演与 Foundry 模型微调，消除训练与线上服务偏差。',
      en: 'A unified Reinforcement Learning Environment (RLE) spans private stress evals, zero-side-effect tool rollouts, and Foundry fine-tuning with zero train-se…'
    },
    tags: ['BRK238', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk238-frontier-tuning-optimize-ai-agents-real/index.html',
    color: '#2563eb',
    phase: 2.8, speed: 0.84,
    relations: ['ignite-2026-brk258-agentic-automation-copilot-studio-blends', 'ignite-2026-thr964-copilot-studio-unlocked-new-copilot-harness', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-brk258-agentic-automation-copilot-studio-blends',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK258]：智能体自动化——Copilot Studio 如何双向融合确定性工作流与推理智能体',
      en: 'Microsoft Ignite 2026 [BRK258]: Agentic Automation—How Copilot Studio Blends Workflows and Agents'
    },
    summary: {
      zh: '围绕“更聪明步骤、规模化投产、极速构建”三大演进轴心，打通从自然语言草稿到服务主体托管的闭环。',
      en: 'Anchored on Smarter Steps, Enterprise Scale, and Faster Authoring from natural-language drafts to service-principal production.'
    },
    tags: ['BRK258', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture', 'Resiliency', 'Copilot studio'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk258-agentic-automation-copilot-studio-blends/index.html',
    color: '#2563eb',
    phase: 3.8, speed: 0.84,
    relations: ['ignite-2026-brk259-copilot-harness-powers-copilot-studio', 'ignite-2026-brk238-frontier-tuning-optimize-ai-agents-real', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-brk259-copilot-harness-powers-copilot-studio',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK259]：Microsoft Copilot Harness 如何驱动 Copilot Studio 深度解析',
      en: 'Microsoft Ignite 2026 [BRK259]: How the Microsoft Copilot Harness Powers Copilot Studio'
    },
    summary: {
      zh: '与 GitHub、Microsoft Foundry、Copilot Cowork 及 Copilot Code 同源共享底层 SDK，针对跨部门业务流程模块化裁剪系统提示词并内建 DLP…',
      en: 'Built on the same Microsoft Copilot SDK powering GitHub, Foundry, Cowork, and Copilot Code, tailored with modular business-process system prompts and Pur…'
    },
    tags: ['BRK259', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture', 'Github Copilot', 'Copilot studio'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk259-copilot-harness-powers-copilot-studio/index.html',
    color: '#ea580c',
    phase: 2.3, speed: 0.84,
    relations: ['ignite-2026-brk261-tool-teammate-persistent-agents-shared', 'ignite-2026-brk258-agentic-automation-copilot-studio-blends', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-brk261-tool-teammate-persistent-agents-shared',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK261]：从单点工具到数字队友——Copilot Studio 共享业务流程持久智能体深度解析',
      en: 'Microsoft Ignite 2026 [BRK261]: From Tool to Teammate—Persistent Agents for Shared Processes in Copilot Studio'
    },
    summary: {
      zh: '个人效率交给 Autopilot，跨团队长周期业务流程则由绑定独立身份与团队记忆的 Copilot Studio 智能体持久承接。',
      en: 'While Autopilot serves personal productivity, Copilot Studio anchors recurring cross-team business processes with persistent identity and shared memory.'
    },
    tags: ['BRK261', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk261-tool-teammate-persistent-agents-shared/index.html',
    color: '#ea580c',
    phase: 1.8, speed: 0.84,
    relations: ['ignite-2026-brk264-pick-right-harness-build-agents-copilot', 'ignite-2026-brk259-copilot-harness-powers-copilot-studio', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-brk262-scale-agents-risk-governance-finops',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK262]：扩展智能体而非放大风险——企业级分层治理与 FinOps 实战架构',
      en: 'Microsoft Ignite 2026 [BRK262]: Scale Agents, Not Risk—Enterprise Layered Governance and FinOps Architecture'
    },
    summary: {
      zh: '打通创作者实时点数可见性、跨云拓扑价值归因与自动化花费策略接口，让安全边界与成本封顶从第零分钟自动生效。',
      en: 'Connects maker-side live credit telemetry, cross-cloud blast-radius mapping, and API-driven spending policies so guardrails and hard caps enforce from mi…'
    },
    tags: ['BRK262', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk262-scale-agents-risk-governance-finops/index.html',
    color: '#ea580c',
    phase: 3.9, speed: 0.84,
    relations: ['ignite-2026-brk285-agent-works-enterprise-ready', 'ignite-2026-brk221-govern-once-everywhere-scale-copilot-plugin', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-brk264-pick-right-harness-build-agents-copilot',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK264]：用 Copilot Studio 为智能体选对执行底座',
      en: 'Microsoft Ignite 2026 [BRK264]: Pick the Right Harness to Build Your Agents with Copilot Studio'
    },
    summary: {
      zh: '长周期跨系统业务流程选 Microsoft Copilot 底座，对外毫秒级语音与客服热线选客户对话底座，存量分支机器人保留标准底座平滑过渡。',
      en: 'Pair complex multi-system workflows with the Microsoft Copilot harness, external omnichannel voice/chat with the Customer Conversation harness, and exist…'
    },
    tags: ['BRK264', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk264-pick-right-harness-build-agents-copilot/index.html',
    color: '#ea580c',
    phase: 3.9, speed: 0.84,
    relations: ['copilot-studio-ignite-2026-whats-new', 'ignite-2026-brk261-tool-teammate-persistent-agents-shared', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-brk285-agent-works-enterprise-ready',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK285]：智能体跑通之后，如何跨越企业级与自主规模鸿沟',
      en: 'Microsoft Ignite 2026 [BRK285]: Your Agent Works—Now Make It Enterprise-Ready'
    },
    summary: {
      zh: '串联合作伙伴原型重铸（旅程一）与 Azure 内部支持排障 Customer Zero（旅程二）的统一成熟度底座。',
      en: 'Unifying partner prototype-to-production architecture (Journey 1) with Azure Support\'s internal Customer Zero autonomous resolution stack (Journey 2).'
    },
    tags: ['BRK285', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance', 'Dynamics 365', 'MCP'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk285-agent-works-enterprise-ready/index.html',
    color: '#ea580c',
    phase: 3, speed: 0.84,
    relations: ['ignite-2026-brk448-run-secure-agent-loops-production-isolated', 'ignite-2026-brk262-scale-agents-risk-governance-finops', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-brk302-build-personalized-ai-experiences-work-iq',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK302]：用 Work IQ 构建懂业务脉络的个性化 AI 与跨平台智能体',
      en: 'Microsoft Ignite 2026 [BRK302]: Build Personalized AI Experiences with Work IQ'
    },
    summary: {
      zh: 'Work IQ 在 Copilot Studio 中已默认开启并正式商用，同步通过标准协议向代码编辑器与第三方助手输出同源权限上下文。',
      en: 'Generally available and enabled by default in Copilot Studio, Work IQ extends permission-trimmed organizational context across IDEs and external assistan…'
    },
    tags: ['BRK302', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk302-build-personalized-ai-experiences-work-iq/index.html',
    color: '#ea580c',
    phase: 0.3, speed: 0.84,
    relations: ['ignite-2026-brk379-build-customer-facing-agents-copilot-studio', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-brk379-build-customer-facing-agents-copilot-studio',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK379]：在 Copilot Studio、Teams 与 CCI 中构建面向客户的全渠道智能体',
      en: 'Microsoft Ignite 2026 [BRK379]: Build Customer-Facing Agents in Copilot Studio, Teams, and CCI'
    },
    summary: {
      zh: '面向外部客户与大型联络中心的专属执行底座，兼顾生成式对话弹性、合规流程锁定与人工坐席接力。',
      en: 'Dedicated runtime built for external customer engagement, combining generative agility, strict compliance dialogs, and warm human escalation.'
    },
    tags: ['BRK379', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk379-build-customer-facing-agents-copilot-studio/index.html',
    color: '#2563eb',
    phase: 1.7, speed: 0.84,
    relations: ['ignite-2026-brk570-developers-guide-copilot-studio', 'ignite-2026-brk302-build-personalized-ai-experiences-work-iq', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-brk448-run-secure-agent-loops-production-isolated',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK448]：在生产环境规模化运行安全智能体循环与微虚拟机沙盒深度解析',
      en: 'Microsoft Ignite 2026 [BRK448]: Running Secure Agent Loops in Production with Isolated Sandboxes at Scale'
    },
    summary: {
      zh: '把非受信代码限制在微虚拟机内核边界之内，把真实密钥留在沙盒边界之外。',
      en: 'Trap untrusted agent code behind a hardware microVM kernel while keeping raw credentials outside the sandbox.'
    },
    tags: ['BRK448', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk448-run-secure-agent-loops-production-isolated/index.html',
    color: '#ea580c',
    phase: 4.2, speed: 0.84,
    relations: ['ignite-2026-brk473-building-governing-trusted-ai-agents', 'ignite-2026-brk285-agent-works-enterprise-ready', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-brk460-reimagining-clinical-workflows-brown',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK460]：重塑临床工作流——Brown University Health 智能体实战全解',
      en: 'Microsoft Ignite 2026 [BRK460]: Reimagining Clinical Workflows at Brown University Health'
    },
    summary: {
      zh: '不替代医生临床判断，而是消除横跨 10 余套医疗异构系统的上下文拼装摩擦。',
      en: 'Rather than automating clinical judgment, agents remove cross-system assembly work around that judgment.'
    },
    tags: ['BRK460', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption', 'AI', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk460-reimagining-clinical-workflows-brown/index.html',
    color: '#0284c7',
    phase: 4.7, speed: 0.84,
    relations: ['ignite-2026-brk474-modernization-ai-transformation-aon-enables', 'ignite-2026-brk236-agents-copilot-help-user-done', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-brk473-building-governing-trusted-ai-agents',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK473]：金融机构可信 AI 智能体构建与治理实战——State Farm 54 个生产智能体与全栈护栏架构',
      en: 'Microsoft Ignite 2026 [BRK473]: Building and Governing Trusted AI Agents in Financial Services—State Farm\'s 54 Production Agents and Full-Stack Guardrails'
    },
    summary: {
      zh: '从个人开发“绿区”试水、自动化虚拟环境集群晋升，到单一 OpenAPI 规范驱动的智能体自管理闭环。',
      en: 'Connects friction-free personal sandboxes and automated virtual environment clusters with OpenAPI-driven agentic administration.'
    },
    tags: ['BRK473', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance', 'AI Security', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk473-building-governing-trusted-ai-agents/index.html',
    color: '#b45309',
    phase: 5.5, speed: 0.84,
    relations: ['ignite-2026-inv642-observability-layer-role', 'ignite-2026-brk448-run-secure-agent-loops-production-isolated', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-brk474-modernization-ai-transformation-aon-enables',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK474]：从底座现代化到企业级 AI 转型——Aon 如何赋能 7 万名同事做出更优决策',
      en: 'Microsoft Ignite 2026 [BRK474]: Modernization to AI Transformation—How Aon Enables Better Decisions'
    },
    summary: {
      zh: 'Aon 拒绝在杂乱遗留系统上盲目铺开数千个概念验证，而是用统一数据层与单一控制面承接全公司智能化跃迁。',
      en: 'Rather than scattering thousands of disconnected proofs of concept atop legacy silos, Aon anchored enterprise AI in a unified data layer and single contr…'
    },
    tags: ['BRK474', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption', 'Agents', 'Microsoft Copilot'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk474-modernization-ai-transformation-aon-enables/index.html',
    color: '#c2410c',
    phase: 4.4, speed: 0.84,
    relations: ['ignite-2026-brk487-build-monetize-grow-csp-partner-agent', 'ignite-2026-brk460-reimagining-clinical-workflows-brown', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-brk487-build-monetize-grow-csp-partner-agent',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK487]：云解决方案提供商（CSP）智能体构建、变现与经常性增长深度拆解',
      en: 'Microsoft Ignite 2026 [BRK487]: Build, Monetize, and Grow—The CSP Partner Agent Opportunity Deep Dive'
    },
    summary: {
      zh: '依托 4.5 亿以上商业办公席位的内建分发网络，把一次性项目交付沉淀为高毛利经常性服务。',
      en: 'Leverage built-in distribution across 450M+ commercial seats to convert one-off builds into recurring managed services.'
    },
    tags: ['BRK487', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption', 'SMB', 'Small Business'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk487-build-monetize-grow-csp-partner-agent/index.html',
    color: '#d97706',
    phase: 4.2, speed: 0.84,
    relations: ['ignite-2026-brk501-partners-unlock-growth-ai-across-apps', 'ignite-2026-brk474-modernization-ai-transformation-aon-enables', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-brk501-partners-unlock-growth-ai-across-apps',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK501]：合作伙伴如何借智能体、微应用与工作流释放业务增长新空间',
      en: 'Microsoft Ignite 2026 [BRK501]: Partners—Unlock Growth with AI Across Apps, Agents, and Workflows'
    },
    summary: {
      zh: 'Copilot Studio 连接微应用、智能体与确定性工作流，沉淀归属企业组织所有的长效流程资产，并为伙伴打开咨询、治理与常驻托管新空间。',
      en: 'Copilot Studio unifies apps, agents, and deterministic workflows into org-owned process assets, opening recurring advisory, FinOps, and managed AgentOps…'
    },
    tags: ['BRK501', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk501-partners-unlock-growth-ai-across-apps/index.html',
    color: '#c2410c',
    phase: 4.9, speed: 0.84,
    relations: ['ignite-2026-brk571-beyond-pilot-copilot-agents-business-value', 'ignite-2026-brk487-build-monetize-grow-csp-partner-agent', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-brk570-developers-guide-copilot-studio',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK570]：Copilot Studio 开发者指南——为什么需要以及如何用专业代码构建智能体',
      en: 'Microsoft Ignite 2026 [BRK570]: Developer\'s Guide to Copilot Studio—Why and How'
    },
    summary: {
      zh: '基于 Microsoft Copilot Harness 与 Copilot 托管运行时，让任意终端编程代理与业务负责人在同一事实源上协同迭代。',
      en: 'Unites bring-your-own terminal coding agents with business process owners on a single Git-backed source of truth atop Copilot Managed Runtime.'
    },
    tags: ['BRK570', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk570-developers-guide-copilot-studio/index.html',
    color: '#2563eb',
    phase: 1.5, speed: 0.84,
    relations: ['ignite-2026-live107-agent-boss', 'ignite-2026-brk379-build-customer-facing-agents-copilot-studio', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-brk571-beyond-pilot-copilot-agents-business-value',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK571]：跨越试点陷阱——将 Copilot 与智能体转化为真实商业价值',
      en: 'Microsoft Ignite 2026 [BRK571]: Beyond the Pilot—Turning Copilot & Agents into Business Value'
    },
    summary: {
      zh: '融合微软产品与设计高管视角以及通信、生命科学两大强监管行业巨头的真实生产账本。',
      en: 'Combines Microsoft product and UX architecture with production metrics from telecom and regulated life sciences.'
    },
    tags: ['BRK571', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption', 'Agents', 'Copilot studio'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk571-beyond-pilot-copilot-agents-business-value/index.html',
    color: '#d97706',
    phase: 2.9, speed: 0.84,
    relations: ['ignite-2026-live17-reimaging-clinical-workflows-live-brown', 'ignite-2026-brk501-partners-unlock-growth-ai-across-apps', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-brksp601-shadow-agents-governed-digital-coworkers',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRKSP601]：将影子智能体转化为受控数字同事——Agent 365 全链路纳管实战',
      en: 'Microsoft Ignite 2026 [BRKSP601]: Turning Shadow Agents into Governed Digital Coworkers with Agent 365'
    },
    summary: {
      zh: '复用管理员熟悉的四大安全控制台，用统一目录身份与一对多蓝图把多云及自研智能体纳入同一零信任控制面。',
      en: 'Unify native, multi-cloud, and custom-coded agents under one Zero Trust control plane using familiar Microsoft admin consoles.'
    },
    tags: ['BRKSP601', 'Copilot Studio', 'Microsoft Ignite 2026', 'Partner Ecosystem', 'AI controls', 'AI Security'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brksp601-shadow-agents-governed-digital-coworkers/index.html',
    color: '#ea580c',
    phase: 2.6, speed: 0.84,
    relations: ['ignite-2026-brksp620-scale-ai-without-slowing-innovation', 'ignite-2026-thrsp1157-building-agents-claude-foundry-choosing', 'copilot-studio-mcp-cross-tenant', 'dataverse-intelligence']
  },
  {
    id: 'ignite-2026-brksp620-scale-ai-without-slowing-innovation',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRKSP620]：规模化扩展 AI 而不拖慢创新——吉利德科学从单兵试验到企业级治理的演进实录',
      en: 'Microsoft Ignite 2026 [BRKSP620]: Scale AI Without Slowing Innovation—Gilead Sciences\' Journey from Experiment to Enterprise'
    },
    summary: {
      zh: '在严苛医药监管边界内，用集中归口、风险分级模式与联邦子智能体打通从零星试验到全企能力的跃迁路径。',
      en: 'Inside strict pharmaceutical guardrails, centralized intake, risk-proportional patterns, and federated sub-agents turn scattered pilots into accountable…'
    },
    tags: ['BRKSP620', 'Copilot Studio', 'Microsoft Ignite 2026', 'Partner Ecosystem'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brksp620-scale-ai-without-slowing-innovation/index.html',
    color: '#ea580c',
    phase: 2.2, speed: 0.84,
    relations: ['ignite-2026-livesp156-build-secure-agents-across-stack', 'ignite-2026-brksp601-shadow-agents-governed-digital-coworkers', 'copilot-studio-mcp-cross-tenant', 'dataverse-intelligence']
  },
  {
    id: 'ignite-2026-inv642-observability-layer-role',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [INV642]：全栈全角色可观测性——Agent 365 登记簿、业务委派 FinOps 与 Microsoft Perception 自主安全实战',
      en: 'Microsoft Ignite 2026 [INV642]: Observability at Every Layer for Every Role—Agent 365, Delegated FinOps, and Microsoft Perception'
    },
    summary: {
      zh: '打通每日 160 万亿遥测信号构成的实时安全图谱、跨租户异构智能体清册与红蓝绿协同剧本，让业务扩缩容与机器级防御同步闭环。',
      en: 'Connects a 160-trillion-signal real-time Security Graph, multi-tenant heterogeneous inventory, and Red/Blue/Green playbooks so business scaling and machi…'
    },
    tags: ['INV642', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance', 'Security', 'Microsoft Agent 365'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-inv642-observability-layer-role/index.html',
    color: '#ea580c',
    phase: 2.1, speed: 0.84,
    relations: ['ignite-2026-live47-agents-work-charles-lamanna-alysa-taylor', 'ignite-2026-brk473-building-governing-trusted-ai-agents', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-live107-agent-boss',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [LIVE107]：如何成为一名“智能体老板”（How to be an Agent Boss）',
      en: 'Microsoft Ignite 2026 [LIVE107]: How to Be an Agent Boss'
    },
    summary: {
      zh: '从单纯消费聊天窗口升级为构建、受权代办与持续治理智能体团队的业务负责人。',
      en: 'Stepping up from passive chat consumption to building, deputizing, and governing an accountable fleet of agents.'
    },
    tags: ['LIVE107', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-live107-agent-boss/index.html',
    color: '#d97706',
    phase: 0.3, speed: 0.84,
    relations: ['ignite-2026-live149-behind-curtain-building-copilot-studio', 'ignite-2026-brk570-developers-guide-copilot-studio', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-live149-behind-curtain-building-copilot-studio',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [LIVE149]：幕后揭秘——Copilot Studio 工程团队如何用智能体软件工厂自举构建产品',
      en: 'Microsoft Ignite 2026 [LIVE149]: Behind the Curtain—How the Copilot Studio Team Builds the Product with an Agentic Software Factory'
    },
    summary: {
      zh: '一年之内彻底告别静态排期旧范式，将内部锤炼成熟的智能体协作底座外溢为跨行业核心业务操作系统。',
      en: 'Shedding legacy flat-file planning within a single year and exporting the internal agentic factory as an operating system for enterprise work.'
    },
    tags: ['LIVE149', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-live149-behind-curtain-building-copilot-studio/index.html',
    color: '#d97706',
    phase: 4.8, speed: 0.84,
    relations: ['ignite-2026-thr887-build-enterprise-app-single-prompt-copilot', 'ignite-2026-live107-agent-boss', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-live17-reimaging-clinical-workflows-live-brown',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [LIVE17]：重构临床工作流——对话 Brown University Health 的床旁智能体实践',
      en: 'Microsoft Ignite 2026 [LIVE17]: Reimagining Clinical Workflows—Live with Brown University Health'
    },
    summary: {
      zh: '罗德岛最大综合医疗网络从全员受控对话底座迈向临床级智能体编排的真实路径。',
      en: 'How Rhode Island\'s largest integrated delivery network scaled from safe enterprise chat to governed clinical agents.'
    },
    tags: ['LIVE17', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-live17-reimaging-clinical-workflows-live-brown/index.html',
    color: '#0284c7',
    phase: 4.8, speed: 0.84,
    relations: ['ignite-2026-thr1021-scaling-copilot-studio-adoption-through', 'ignite-2026-brk571-beyond-pilot-copilot-agents-business-value', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-live47-agents-work-charles-lamanna-alysa-taylor',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [LIVE47]：让智能体真正上岗——Charles Lamanna 与 Alysa Taylor 深度对谈 Copilot、Agent 365 与未来工作',
      en: 'Microsoft Ignite 2026 [LIVE47]: Put Agents to Work—Charles Lamanna and Alysa Taylor on Copilot, Agent 365, and the Future of Work'
    },
    summary: {
      zh: '消除产品间治理断崖，用管理终端设备的成熟安全基本功统管跨云异构智能体海洋。',
      en: 'Eliminating product cliffs while extending battle-tested identity, Zero Trust, and observability controls across every agent runtime.'
    },
    tags: ['LIVE47', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-live47-agents-work-charles-lamanna-alysa-taylor/index.html',
    color: '#0f766e',
    phase: 4, speed: 0.84,
    relations: ['ignite-2026-thr1004-ai-governance-playbook-scaling-agents', 'ignite-2026-inv642-observability-layer-role', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-livesp156-build-secure-agents-across-stack',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [LIVESP156]：跨越微软技术栈构建可信生产智能体——身份门禁、治理分区与影子 AI 防线',
      en: 'Microsoft Ignite 2026 [LIVESP156]: Build Secure Agents Across the Microsoft Stack—Agent Identity, Governance Zones, and Shadow AI Defense'
    },
    summary: {
      zh: '将管理人类员工的身份、数据与威胁防线原生复用于双轨智能体，在不拖慢创新节奏的前提下消除治理死角。',
      en: 'Extends proven human workforce controls across identity, data, and threat defense to dual-track agents without slowing down builders.'
    },
    tags: ['LIVESP156', 'Copilot Studio', 'Microsoft Ignite 2026', 'Partner Ecosystem', 'Security', 'Identity and network access'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-livesp156-build-secure-agents-across-stack/index.html',
    color: '#ea580c',
    phase: 5.9, speed: 0.84,
    relations: ['ignite-2026-livesp165-build-agentic-platform-scale-govern', 'ignite-2026-brksp620-scale-ai-without-slowing-innovation', 'copilot-studio-mcp-cross-tenant', 'dataverse-intelligence']
  },
  {
    id: 'ignite-2026-livesp165-build-agentic-platform-scale-govern',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [LIVESP165]：构建规模化与可治理的数字劳动力平台——IBM Imagine Enterprise、流程清单交接与 SLO 运营闭环',
      en: 'Microsoft Ignite 2026 [LIVESP165]: Build an Agentic Platform to Scale and Govern Digital Workforces—IBM Imagine Enterprise, Manifest Handoff, and SLO Operations'
    },
    summary: {
      zh: '免除客户手工拼装底层基础设施的工程内耗，打通从业务意图、人机权责划分、版本化清单打包到运行态健康度隔离的端到端闭环。',
      en: 'Eliminates manual platform stitching by linking process discovery, human-digital decision rights, versioned manifest handoffs, and runtime SLO enforcemen…'
    },
    tags: ['LIVESP165', 'Copilot Studio', 'Microsoft Ignite 2026', 'Partner Ecosystem', 'AI', 'AI controls'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-livesp165-build-agentic-platform-scale-govern/index.html',
    color: '#ea580c',
    phase: 4.2, speed: 0.84,
    relations: ['ignite-2026-odsp2231-semantic-foundation-enterprise-ai', 'ignite-2026-livesp156-build-secure-agents-across-stack', 'copilot-studio-mcp-cross-tenant', 'dataverse-intelligence']
  },
  {
    id: 'ignite-2026-odsp2231-semantic-foundation-enterprise-ai',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [ODSP2231]：构建企业 AI 的共享语义底座与受控知识图谱',
      en: 'Microsoft Ignite 2026 [ODSP2231]: Semantic Foundation for Enterprise AI'
    },
    summary: {
      zh: '基于官方 6 分钟实机录屏、双语字幕讲稿与金融反洗钱图谱构建流水线提炼。',
      en: 'Distilled from the official 6-minute walkthrough, bilingual transcripts, and the live anti-money-laundering knowledge graph pipeline.'
    },
    tags: ['ODSP2231', 'Copilot Studio', 'Microsoft Ignite 2026', 'Partner Ecosystem', 'Microsoft Fabric', 'Microsoft Foundry'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-odsp2231-semantic-foundation-enterprise-ai/index.html',
    color: '#d97706',
    phase: 2.5, speed: 0.84,
    relations: ['ignite-2026-odsp2233-deliver-trusted-accessible-ai-teams-work', 'ignite-2026-livesp165-build-agentic-platform-scale-govern', 'copilot-studio-mcp-cross-tenant', 'dataverse-intelligence']
  },
  {
    id: 'ignite-2026-odsp2233-deliver-trusted-accessible-ai-teams-work',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [ODSP2233]：在团队协作现场交付可信易用的企业 AI——Copilot Studio 与 Snowflake Cortex Agents 原生集成实战',
      en: 'Microsoft Ignite 2026 [ODSP2233]: Deliver Trusted, Accessible AI Where Your Teams Work—Copilot Studio Meets Snowflake Cortex Agents'
    },
    summary: {
      zh: '提炼自 7 分钟官方演示实录、United States Cold Storage 物流投产案例及销售智能体实机联调数据。',
      en: 'Distilled from the 7-minute official walkthrough, the United States Cold Storage production rollout, and live Sales Intelligence benchmarks.'
    },
    tags: ['ODSP2233', 'Copilot Studio', 'Microsoft Ignite 2026', 'Partner Ecosystem', 'AI', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-odsp2233-deliver-trusted-accessible-ai-teams-work/index.html',
    color: '#0284c7',
    phase: 0.2, speed: 0.84,
    relations: ['ignite-2026-thrsp1104-strengthen-copilot-agent-security-trusted', 'ignite-2026-odsp2231-semantic-foundation-enterprise-ai', 'copilot-studio-mcp-cross-tenant', 'dataverse-intelligence']
  },
  {
    id: 'ignite-2026-thr1004-ai-governance-playbook-scaling-agents',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR1004]：企业智能体规模化治理手册——管住“权限跃迁”的六步发布框架',
      en: 'Microsoft Ignite 2026 [THR1004]: AI Governance Playbook—Governing Authority Jumps Across Six Release Steps'
    },
    summary: {
      zh: '对齐国家标准与技术研究院框架、国际标准化组织规范及欧盟人工智能法案审计要求，用工程化发布门禁充当加速安全网。',
      en: 'Grounded in NIST, ISO, and EU AI Act release-management rigor so safety nets accelerate enterprise agent velocity rather than stalling innovation.'
    },
    tags: ['THR1004', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance', 'MVP'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr1004-ai-governance-playbook-scaling-agents/index.html',
    color: '#d97706',
    phase: 3.1, speed: 0.84,
    relations: ['ignite-2026-thr981-essential-insights-governing-copilot-agents', 'ignite-2026-live47-agents-work-charles-lamanna-alysa-taylor', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-thr1021-scaling-copilot-studio-adoption-through',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR1021]：用社区驱动 Copilot Studio 规模化采纳——从次周退潮到长效同侪飞轮',
      en: 'Microsoft Ignite 2026 [THR1021]: Scaling Copilot Studio Adoption Through Community-Led Agent Building'
    },
    summary: {
      zh: '基于 18 分钟剧场演讲实录与微软官方全套架构及客户实证胶片，贯通使命设定、学徒裂变、原生阵地协同与 90 天冷启动闭环。',
      en: 'Grounded in the official theater recording and Microsoft\'s customer evidence deck spanning goal alignment, cohort skilling, peer operations, and a 90-day…'
    },
    tags: ['THR1021', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption', 'Microsoft Surface', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr1021-scaling-copilot-studio-adoption-through/index.html',
    color: '#d97706',
    phase: 2, speed: 0.84,
    relations: ['ignite-2026-thr1022-community-production-scaling-agentic', 'ignite-2026-live17-reimaging-clinical-workflows-live-brown', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-thr1022-community-production-scaling-agentic',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR1022]：从社区原型走向规模化生产——智能体商业应用的严选计分卡、工时回收账本与采纳飞轮',
      en: 'Microsoft Ignite 2026 [THR1022]: From Community to Production—Portfolio Scoring, Time-Recapture ROI, and the Adoption Flywheel'
    },
    summary: {
      zh: '基于 25 分钟剧场演讲实录与十页官方方法论胶片，打通社区创新立项、财务回报核验与管理中心成本治理闭环。',
      en: 'Grounded in the 25-minute theater transcript and ten Microsoft methodology slides spanning community intake, financial ROI rigor, and M365 spend controls…'
    },
    tags: ['THR1022', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption', 'Microsoft Surface', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr1022-community-production-scaling-agentic/index.html',
    color: '#d97706',
    phase: 1, speed: 0.84,
    relations: ['ignite-2026-thr885-agentic-erp-action-build-agents-skills', 'ignite-2026-thr1021-scaling-copilot-studio-adoption-through', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-thr885-agentic-erp-action-build-agents-skills',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR885]：实战智能体企业资源计划——基于 Dynamics 365 ERP MCP 构建智能体与业务技能',
      en: 'Microsoft Ignite 2026 [THR885]: Agentic ERP in Action—Building Agents & Skills with Dynamics 365 ERP MCP'
    },
    summary: {
      zh: 'Jared Hall 现场演示两句话揪出 USD 2.78M 呆滞库存、由智能体反向生成受控业务技能，并在协同端一键触发逾期催收动作。',
      en: 'Jared Hall demonstrates uncovering USD 2.78M in idle stock from a two-sentence prompt, auto-authoring a role-secured skill back into F&O, and triggering…'
    },
    tags: ['THR885', 'Copilot Studio', 'Microsoft Ignite 2026', 'Enterprise Adoption', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr885-agentic-erp-action-build-agents-skills/index.html',
    color: '#2563eb',
    phase: 5, speed: 0.84,
    relations: ['ignite-2026-brk234-agentify-business-processes-next-era-business', 'ignite-2026-thr1022-community-production-scaling-agentic', 'ms-ai-customer-cases', 'agentic-ai-adoption']
  },
  {
    id: 'ignite-2026-thr887-build-enterprise-app-single-prompt-copilot',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR887]：单条提示词构建企业级应用——Copilot Studio 与托管运行时实战解析',
      en: 'Microsoft Ignite 2026 [THR887]: Build an Enterprise App from a Single Prompt with Copilot Studio'
    },
    summary: {
      zh: 'Jessica Lo 现场拆解托管运行时五层架构，并演示单条提示词驱动“客户信号分诊”全栈应用闭环。',
      en: 'Jessica Lo opens the hood on Copilot Managed Runtime and builds the Customer Signal Triage app end to end from one prompt.'
    },
    tags: ['THR887', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr887-build-enterprise-app-single-prompt-copilot/index.html',
    color: '#2563eb',
    phase: 4, speed: 0.84,
    relations: ['ignite-2026-thr964-copilot-studio-unlocked-new-copilot-harness', 'ignite-2026-live149-behind-curtain-building-copilot-studio', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-thr964-copilot-studio-unlocked-new-copilot-harness',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR964]：解锁 Copilot Studio——面向制作者的全新 Microsoft Copilot 执行内核',
      en: 'Microsoft Ignite 2026 [THR964]: Copilot Studio Unlocked—The New Microsoft Copilot Harness for Makers'
    },
    summary: {
      zh: 'April Dunnam 现场构建企业技术支持智能体，并与旧版标准话题内核展开同题正面对决。',
      en: 'April Dunnam builds a live IT Support agent on stage and runs a head-to-head compound-prompt test against the legacy Standard harness.'
    },
    tags: ['THR964', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Architecture', 'Copilot administration', 'Copilot Chat'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr964-copilot-studio-unlocked-new-copilot-harness/index.html',
    color: '#2563eb',
    phase: 3.1, speed: 0.84,
    relations: ['ignite-2026-brk238-frontier-tuning-optimize-ai-agents-real', 'ignite-2026-thr887-build-enterprise-app-single-prompt-copilot', 'copilot-studio-ignite-2026-whats-new', 'copilot-studio-overview']
  },
  {
    id: 'ignite-2026-thr981-essential-insights-governing-copilot-agents',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR981]：Copilot 智能体治理实战精要——四分区风险分级、CoE 分诊与生产放行护栏',
      en: 'Microsoft Ignite 2026 [THR981]: Essential Insights for Governing Copilot Agents—Four Risk Zones, CoE Intake, and Release Guardrails'
    },
    summary: {
      zh: '基于 25 分钟剧场演讲实录与官方五页核心架构胶片，贯通风险分级、准入分诊、环境围栏与上线签批闭环。',
      en: 'Grounded in the 25-minute theater transcript and five core Microsoft framework slides spanning risk zones, intake triage, environment isolation, and rele…'
    },
    tags: ['THR981', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance', 'MVP'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr981-essential-insights-governing-copilot-agents/index.html',
    color: '#d97706',
    phase: 0.2, speed: 0.84,
    relations: ['ignite-2026-thr992-agent-principal-know-what-yours-reach', 'ignite-2026-thr1004-ai-governance-playbook-scaling-agents', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-thr992-agent-principal-know-what-yours-reach',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR992]：每个智能体都是安全主体了——你清楚自家智能体的触达边界吗？',
      en: 'Microsoft Ignite 2026 [THR992]: Every Agent Is a Principal Now—Do You Know What Yours Can Reach?'
    },
    summary: {
      zh: '同样的入职文档与两项办公连接器，在 Copilot 底座与标准底座下呈现出截然不同的 Entra 身份生成节奏与权限审计盲区。',
      en: 'Using the exact same handbook and two Microsoft 365 connectors, Copilot harness and standard harness agents diverge sharply in Entra creation timing and…'
    },
    tags: ['THR992', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance', 'MVP'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr992-agent-principal-know-what-yours-reach/index.html',
    color: '#c2410c',
    phase: 0.8, speed: 0.84,
    relations: ['ignite-2026-thr994-trusting-ai-workforce-securing-governing', 'ignite-2026-thr981-essential-insights-governing-copilot-agents', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-thr994-trusting-ai-workforce-securing-governing',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR994]：信任你的 AI 员工——企业级智能体安全防护与规模化治理实战',
      en: 'Microsoft Ignite 2026 [THR994]: Trusting Your AI Workforce—Securing and Governing Enterprise Agents'
    },
    summary: {
      zh: '对齐 OWASP 2026 智能体前三大风险（ASI01–ASI03），在不推翻既有办公权限的前提下锁死数字员工边界。',
      en: 'Aligns directly with OWASP Agentic Top 10 risks (ASI01–ASI03) to lock down digital coworkers using familiar Microsoft security controls.'
    },
    tags: ['THR994', 'Copilot Studio', 'Microsoft Ignite 2026', 'Agent Governance', 'MVP'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr994-trusting-ai-workforce-securing-governing/index.html',
    color: '#d97706',
    phase: 0.3, speed: 0.84,
    relations: ['ignite-2026-brk221-govern-once-everywhere-scale-copilot-plugin', 'ignite-2026-thr992-agent-principal-know-what-yours-reach', 'agentic-ai-innovation-governance-guide', 'power-platform-governance']
  },
  {
    id: 'ignite-2026-thrsp1104-strengthen-copilot-agent-security-trusted',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THRSP1104]：以可信数据分类加固 Copilot 智能体防线与实时隔离',
      en: 'Microsoft Ignite 2026 [THRSP1104]: Strengthening Copilot Agent Security with Trusted Data & Live Quarantine'
    },
    summary: {
      zh: '基于官方 22 分钟剧场实录与双平台实机演示，还原 Agent 365 融合告警调查与薪酬助手实时隔离全链路。',
      en: 'Reconstructed from the 22-minute official session recording and dual-console live demos spanning Agent 365 case triage and HR assistant quarantine.'
    },
    tags: ['THRSP1104', 'Copilot Studio', 'Microsoft Ignite 2026', 'Partner Ecosystem', 'AI Security', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thrsp1104-strengthen-copilot-agent-security-trusted/index.html',
    color: '#c2410c',
    phase: 4.1, speed: 0.84,
    relations: ['ignite-2026-thrsp1119-extend-copilot-studio-agents-securely-act', 'ignite-2026-odsp2233-deliver-trusted-accessible-ai-teams-work', 'copilot-studio-mcp-cross-tenant', 'dataverse-intelligence']
  },
  {
    id: 'ignite-2026-thrsp1119-extend-copilot-studio-agents-securely-act',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THRSP1119]：让 Copilot Studio 智能体跨生态安全读写企业核心数据',
      en: 'Microsoft Ignite 2026 [THRSP1119]: Extend Copilot Studio Agents to Securely Act on Enterprise Data'
    },
    summary: {
      zh: '基于官方 19 分钟演讲实录、CData Labs 三项定量评测与 Silver State Banking 实机回写演示提炼。',
      en: 'Distilled from the 19-minute official recording, three CData Labs benchmark studies, and the live Silver State Banking write-back walkthrough.'
    },
    tags: ['THRSP1119', 'Copilot Studio', 'Microsoft Ignite 2026', 'Partner Ecosystem', 'AI', 'AI controls'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thrsp1119-extend-copilot-studio-agents-securely-act/index.html',
    color: '#d97706',
    phase: 5.6, speed: 0.84,
    relations: ['ignite-2026-thrsp1155-build-lovable-ship-environment', 'ignite-2026-thrsp1104-strengthen-copilot-agent-security-trusted', 'copilot-studio-mcp-cross-tenant', 'dataverse-intelligence']
  },
  {
    id: 'ignite-2026-thrsp1155-build-lovable-ship-environment',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THRSP1155]：用 Lovable 构建，在微软自有环境中发布——从 Copilot 托管运行时到 Azure 专属网络',
      en: 'Microsoft Ignite 2026 [THRSP1155]: Build with Lovable, Ship in Your Microsoft Environment—From Copilot Managed Runtime to Azure VNet'
    },
    summary: {
      zh: '依托微软开放的四扇标准接口与双层治理分工，按每个应用的敏感度在三种运行路径间灵活切换。',
      en: 'Built on four open Microsoft platform interfaces and a clear dual-governance split, teams pick among three hosting targets app by app.'
    },
    tags: ['THRSP1155', 'Copilot Studio', 'Microsoft Ignite 2026', 'Partner Ecosystem'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thrsp1155-build-lovable-ship-environment/index.html',
    color: '#e11d48',
    phase: 0.6, speed: 0.84,
    relations: ['ignite-2026-thrsp1157-building-agents-claude-foundry-choosing', 'ignite-2026-thrsp1119-extend-copilot-studio-agents-securely-act', 'copilot-studio-mcp-cross-tenant', 'dataverse-intelligence']
  },
  {
    id: 'ignite-2026-thrsp1157-building-agents-claude-foundry-choosing',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THRSP1157]：在 Microsoft Foundry 中用 Claude 构建生产级智能体与技术栈选型',
      en: 'Microsoft Ignite 2026 [THRSP1157]: Building Production Agents with Claude in Foundry and Choosing Your Stack'
    },
    summary: {
      zh: '按模型（智能与账单）、框架（能力与循环）和基础设施（扩展与沙盒）逐层拆分，用 MCP 与 Skills 锁定跨栈可迁移资产。',
      en: 'Decompose decisions across Model (intelligence & billing), Harness (loop & tools), and Infra (sandboxes & scale) while keeping MCP and Skills portable.'
    },
    tags: ['THRSP1157', 'Copilot Studio', 'Microsoft Ignite 2026', 'Partner Ecosystem', 'Agents', 'Microsoft Foundry'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thrsp1157-building-agents-claude-foundry-choosing/index.html',
    color: '#d97757',
    phase: 0.2, speed: 0.84,
    relations: ['ignite-2026-brksp601-shadow-agents-governed-digital-coworkers', 'ignite-2026-thrsp1155-build-lovable-ship-environment', 'copilot-studio-mcp-cross-tenant', 'dataverse-intelligence']
  },

  // ════════════════════════════════════════
  // 文章 — Microsoft Ignite 2026 独立专题：Power Platform 与托管运行时专场系列（7 篇）
  // ════════════════════════════════════════
  {
    id: 'ignite-2026-brk265-apps-agents-business-process-transformation',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK265]：Copilot Studio 应用与智能体驱动业务流程转型深度解析',
      en: 'Microsoft Ignite 2026 [BRK265]: Business Process Transformation with Apps and Agents in Copilot Studio'
    },
    summary: {
      zh: '面向多人协作的单实例企业业务流程，把动态推理、确定性分支与结构化界面收拢进同一套企业治理控制面。',
      en: 'Built for multiplayer, single-instance business processes, Copilot Studio unifies dynamic reasoning, predictable branches, and interactive apps inside on…'
    },
    tags: ['BRK265', 'Power Platform', 'Microsoft Ignite 2026', 'Copilot Managed Runtime'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk265-apps-agents-business-process-transformation/index.html',
    color: '#ea580c',
    phase: 1.2, speed: 0.84,
    relations: ['ignite-2026-brk378-host-apps-anywhere-new-copilot-managed', 'ignite-2026-thr977-reports-reasoning-reinventing-ppm-ai-power', 'copilot-studio-managed-runtime-alm', 'power-apps-code-app']
  },
  {
    id: 'ignite-2026-brk378-host-apps-anywhere-new-copilot-managed',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK378]：使用全新 Copilot 托管运行时随处托管企业应用深度解析',
      en: 'Microsoft Ignite 2026 [BRK378]: Host Apps from Anywhere with the New Copilot Managed Runtime'
    },
    summary: {
      zh: '面向业务流程专家、全栈开发者与 IT 管理员，打通从自然语言原型、三方前端工具到专业代码仓库的端到端应用生命周期。',
      en: 'Connects domain process experts, pro developers, and IT admins across natural-language flows, third-party builders, and Git-backed code repositories.'
    },
    tags: ['BRK378', 'Power Platform', 'Microsoft Ignite 2026', 'Copilot Managed Runtime'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk378-host-apps-anywhere-new-copilot-managed/index.html',
    color: '#ea580c',
    phase: 2, speed: 0.84,
    relations: ['ignite-2026-brk382-deploy-solutions-scale-power-platform-copilot', 'ignite-2026-brk265-apps-agents-business-process-transformation', 'copilot-studio-managed-runtime-alm', 'power-apps-code-app']
  },
  {
    id: 'ignite-2026-brk382-deploy-solutions-scale-power-platform-copilot',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK382]：用 Power Platform 与 Copilot Managed Runtime 规模化部署与治理企业解决方案',
      en: 'Microsoft Ignite 2026 [BRK382]: Deploying and Governing Enterprise Solutions at Scale with Power Platform and Copilot Managed Runtime'
    },
    summary: {
      zh: '串联诺华 77,000 名员工租户真实演进与四场实机演示，打通绿区准入、跨工具托管、沙盒拦截、分级晋升与点数账本。',
      en: 'Bridges Novartis\'s 77,000-associate tenant telemetry with four live demos spanning green-zone routing, cross-tool hosting, sandbox enforcement, tiered pr…'
    },
    tags: ['BRK382', 'Power Platform', 'Microsoft Ignite 2026', 'Copilot Managed Runtime', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk382-deploy-solutions-scale-power-platform-copilot/index.html',
    color: '#0284c7',
    phase: 3.8, speed: 0.84,
    relations: ['ignite-2026-brk386-whats-new-power-platform', 'ignite-2026-brk378-host-apps-anywhere-new-copilot-managed', 'copilot-studio-managed-runtime-alm', 'power-apps-code-app']
  },
  {
    id: 'ignite-2026-brk386-whats-new-power-platform',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [BRK386]：Power Platform 年度创新全景——质量攻坚、MCP 混合共创与 Work IQ 业务智能',
      en: 'Microsoft Ignite 2026 [BRK386]: What\'s New in Power Platform — Core Velocity, MCP Hybrid Authoring, and Work IQ Intelligence'
    },
    summary: {
      zh: '串联近一年 130+ 项底座性能交付与四场实机演示，覆盖原生移动扫码、服务端渲染、编码代理多人共创及两阶段安全写回。',
      en: 'Synthesizes 130+ core engineering improvements with four live walkthroughs spanning native mobile controls, server-side rendering, live agent co-authorin…'
    },
    tags: ['BRK386', 'Power Platform', 'Microsoft Ignite 2026', 'Copilot Managed Runtime', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-brk386-whats-new-power-platform/index.html',
    color: '#0284c7',
    phase: 4.2, speed: 0.84,
    relations: ['ignite-2026-live07-copilot-managed-runtime-build-want-run', 'ignite-2026-brk382-deploy-solutions-scale-power-platform-copilot', 'copilot-studio-managed-runtime-alm', 'power-apps-code-app']
  },
  {
    id: 'ignite-2026-live07-copilot-managed-runtime-build-want-run',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [LIVE07]：Copilot 托管运行时深度拆解——随处自由构建，稳健自信运行',
      en: 'Microsoft Ignite 2026 [LIVE07]: Copilot Managed Runtime Deep Dive—Build Where You Want, Run with Confidence'
    },
    summary: {
      zh: '打通微软原生工作台、专业代码仓库与第三方生成式开发工具，让创作自由与企业级安全治理同频落地。',
      en: 'Bridges Microsoft workspaces, Git-backed developer tooling, and third-party AI builders so maker freedom and IT governance reinforce each other.'
    },
    tags: ['LIVE07', 'Power Platform', 'Microsoft Ignite 2026', 'Copilot Managed Runtime'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-live07-copilot-managed-runtime-build-want-run/index.html',
    color: '#ea580c',
    phase: 1.8, speed: 0.84,
    relations: ['ignite-2026-thr916-vanguard-transforming-advisor-productivity', 'ignite-2026-brk386-whats-new-power-platform', 'copilot-studio-managed-runtime-alm', 'power-apps-code-app']
  },
  {
    id: 'ignite-2026-thr916-vanguard-transforming-advisor-productivity',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR916]：Vanguard 如何借助数据与智能体革新理财顾问服务生产力',
      en: 'Microsoft Ignite 2026 [THR916]: How Vanguard Is Transforming Advisor Productivity with Data and AI'
    },
    summary: {
      zh: '微软前线部署工程团队进驻 Vanguard 数周联合敏捷开发，打通共享单实例客户系统与外部多云信号湖。',
      en: 'Microsoft Forward Deployed Engineers embedded on-site with Vanguard in a co-scrum model to bridge shared CRM rules and multi-cloud enterprise signals.'
    },
    tags: ['THR916', 'Power Platform', 'Microsoft Ignite 2026', 'Copilot Managed Runtime', 'AI', 'Agents'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr916-vanguard-transforming-advisor-productivity/index.html',
    color: '#b91c1c',
    phase: 4.9, speed: 0.84,
    relations: ['ignite-2026-thr977-reports-reasoning-reinventing-ppm-ai-power', 'ignite-2026-live07-copilot-managed-runtime-build-want-run', 'copilot-studio-managed-runtime-alm', 'power-apps-code-app']
  },
  {
    id: 'ignite-2026-thr977-reports-reasoning-reinventing-ppm-ai-power',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'Microsoft Ignite 2026 [THR977]：从静态报表迈向实时推理——用 AI 与 Power Apps 重塑项目组合管理',
      en: 'Microsoft Ignite 2026 [THR977]: From Reports to Reasoning—Reinventing PPM with AI and Power Apps'
    },
    summary: {
      zh: 'Peter Kestenholz 现场拆解服务全球 100+ 企业客户的 Projectum xPM 实战升级路径，同台演示千级项目约束寻优与本机断网推理。',
      en: 'Peter Kestenholz unpacks lessons from serving 100+ global enterprises on Projectum xPM, running live multi-constraint simulations and offline local AI re…'
    },
    tags: ['THR977', 'Power Platform', 'Microsoft Ignite 2026', 'Copilot Managed Runtime', 'MVP'],
    date: '2026-11-25',
    url: 'posts/ignite-2026-thr977-reports-reasoning-reinventing-ppm-ai-power/index.html',
    color: '#2563eb',
    phase: 1, speed: 0.84,
    relations: ['ignite-2026-brk265-apps-agents-business-process-transformation', 'ignite-2026-thr916-vanguard-transforming-advisor-productivity', 'copilot-studio-managed-runtime-alm', 'power-apps-code-app']
  },
  {
    id: 'worse-together-multi-user-agents',
    parentId: 'fc-agentic',
    type: 'article',
    title: {
      zh: 'Worse Together 深度解读：多用户多智能体团队为何在共享资源下表现崩塌',
      en: 'Worse Together Deep Dive: How Performance Breaks Down in Multi-User Multi-Agent Teams'
    },
    summary: {
      zh: '当多名用户各自委派专属智能体去争用同一份稀缺资源（算力词元预算、门诊日历、拼单购物车或代码合并队列）时，群体收益不仅未能因并行协作而放大，反而在全部四类环境中系统性输给由单一智能体统筹全员的…',
      en: 'When several users each delegate to their own AI agent over a contested shared resource—an API token budget, clinic calendar, group cart, or CI merge que…'
    },
    tags: ['Multi-Agent', 'Anthropic', 'Alignment', 'MAMUBench', 'Coordination'],
    date: '2026-11-26',
    url: 'posts/worse-together-multi-user-agents/index.html',
    color: '#d97706',
    phase: 4.7, speed: 0.84,
    relations: ['multi-agent-swarm-practices', 'enterprise-agent-arch', 'pi-coding-harness', 'mcp-principles-development']
  },
  {
    id: 'from-build-to-production-harness-managed-runtime',
    parentId: 'ignite-2026',
    type: 'article',
    title: {
      zh: 'From Build to Production：Harness 执行内核与 Copilot 托管运行时企业级架构解析',
      en: 'From Build to Production: Harness Kernel & Copilot Managed Runtime Architecture'
    },
    summary: {
      zh: '拆解企业应用与智能体跨越投产断层的工程逻辑：串联 Copilot Harness 容器内核、Managed Runtime 统一 Git 托管、双轨绿区账本与爬山自主闭环。',
      en: 'Traces how Copilot Harness containers, Managed Runtime Git hosting, dual green-zone FinOps, and hill-climbed autonomy take enterprise AI to production.'
    },
    tags: ['Microsoft Ignite 2026', 'Copilot Managed Runtime', 'Microsoft Copilot Harness', 'BRK378', 'BRK259', 'BRK382', 'BRK285'],
    date: '2026-11-26',
    url: 'posts/from-build-to-production-harness-managed-runtime/index.html',
    color: '#ea580c',
    phase: 5.6, speed: 0.84,
    relations: ['ignite-2026-brk378-host-apps-anywhere-new-copilot-managed', 'ignite-2026-brk259-copilot-harness-powers-copilot-studio', 'ignite-2026-brk382-deploy-solutions-scale-power-platform-copilot', 'ignite-2026-brk285-agent-works-enterprise-ready']
  },
  {
    id: 'power-automate-process-mining',
    parentId: 'power-platform',
    type: 'article',
    title: {
      zh: 'Power Automate Process Mining 实践指南：方法论、项目流程与工具生态',
      en: 'Power Automate Process Mining Practice Guide: Methodology, Project Lifecycle & Tooling Ecosystem'
    },
    summary: {
      zh: '基于微软官方文档与 GitHub 开源生态，系统拆解 Power Automate Process Mining 的三大挖掘方法论、HEAT 六阶段项目流程、工具链搭配与生产最佳实践。',
      en: 'Covers Power Automate Process Mining methodologies, the 6-stage HEAT delivery lifecycle, Microsoft tool combinations, and best practices from Learn & GitHub.'
    },
    tags: ['Power Automate', 'Process Mining', 'Task Mining', 'OCPM', 'MCP', 'Copilot Studio', 'Power Platform', 'CoE'],
    date: '2026-11-27',
    url: 'posts/power-automate-process-mining/index.html',
    color: '#7c3aed',
    phase: 4.2, speed: 0.84,
    relations: ['power-platform-governance', 'power-platform-pricing-quote-tool', 'agentic-business-process-platform', 'dataverse-intelligence']
  },
  {
    id: 'copilot-credit-4d-finops-attribution',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: 'Microsoft Copilot Credit 四维消耗获取、拆分与企业级分账实践指南',
      en: 'Microsoft Copilot Credit 4D Telemetry Acquisition, Attribution & Enterprise Chargeback Guide'
    },
    summary: {
      zh: '详解如何通过双轨采集、中心 Dataverse 六表与官方 Copilot Managed Runtime 实现 By Environment、By Agent、By Conversatio…',
      en: 'Explains how to acquire, attribute, and reconcile Microsoft Copilot Credit consumption across Environment, Agent, Conversation, and User dimensions using…'
    },
    tags: ['Copilot Studio', 'Copilot Credits', 'FinOps', 'Chargeback', 'Dataverse', 'Managed Runtime', 'Microsoft Graph', 'Power Platform'],
    date: '2026-12-02',
    url: 'posts/copilot-credit-4d-finops-attribution/index.html',
    color: '#0f6cbd',
    phase: 0.8, speed: 0.84,
    relations: ['copilot-studio-managed-runtime-alm', 'power-platform-pricing-quote-tool', 'power-platform-governance', 'ignite-2026-brk262-scale-agents-risk-governance-finops', 'copilot-studio-overview']
  },
  {
    id: 'feishu-copilot-studio-harness-integration',
    parentId: 'copilot-studio',
    type: 'article',
    title: {
      zh: '飞书接入 Copilot Studio Microsoft Copilot Harness 智能体实战：架构选型、长连接桥接与图文步骤',
      en: 'Integrating Feishu with Copilot Studio Microsoft Copilot Harness Agents: Architecture, WebSocket Bridge, and Step-by-Step Guide'
    },
    summary: {
      zh: '对比 Copilot Studio Copilot harness 接入飞书的四条路线，详解 Entra 委托鉴权、WebSocket 长连接与 CardKit 流式卡片图文步骤及避坑。',
      en: 'Compares four routes to connect Copilot Studio Microsoft Copilot harness agents to Feishu, with Entra delegated auth, WebSocket bridge, and CardKit steps.'
    },
    tags: ['Copilot Studio', 'Copilot Harness', 'Feishu', 'M365 Agents SDK', 'Direct-to-Engine', 'CardKit'],
    date: '2026-12-14',
    url: 'posts/feishu-copilot-studio-harness-integration/index.html',
    color: '#2563eb',
    phase: 3.7, speed: 0.84,
    relations: ['copilot-studio-streaming-verification', 'copilot-studio-managed-runtime-alm', 'copilot-studio-vs-agent-sdk', 'copilot-studio-overview']
  }
];
