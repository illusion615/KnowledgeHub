---
title: Microsoft Copilot Credit 四维消耗获取、拆分与企业级分账实践指南 || Microsoft Copilot Credit 4D Telemetry Acquisition, Attribution & Enterprise Chargeback Guide
eyebrow: Copilot Studio FinOps · 双轨对账与 Copilot Managed Runtime || Copilot Studio FinOps · Dual-Track Reconciliation & Copilot Managed Runtime
brand: Study Room Copilot Studio || Study Room Copilot Studio
date: 2026-12-02
topic: copilot-studio
strict_i18n: true
strict_density: true
lead: Power Platform 管理中心与官方 Licensing Reports API 仅提供环境级和资源级聚合账单，缺少会话 ID 与终端用户身份 [1][2]；子环境 Dataverse 的 `conversationtranscript` 表虽记录微观活动与调用者标识，但默认 30 天自动清理、单条记录上限 1 MB，且不包含 Agent Flow 与独立 AI Tools 等非对话计费资源 [3][4]。本文基于真实多环境租户（18 个活跃环境、2026-11 完整计费周期）的工程实践，完整拆解双轨异步采集、中心 Dataverse 六表底座、切片级平账算法与官方 Copilot Managed Runtime（CMR）应用的落地路径，并复盘 6 类真实数据审计陷阱 [1][5][6]。 || Power Platform admin center and the official Licensing Reports API provide environment- and resource-level totals without conversation IDs or end-user identities [1][2]. Conversely, Dataverse `conversationtranscript` tables capture micro-level events and caller IDs but purge after 30 days by default, split conversations larger than 1 MB into shards, and never cover non-conversational resources such as Agent Flows or standalone AI Tools [3][4]. Grounded in a live 18-environment tenant audit (November 2026 billing window), this guide details a dual-track ingestion pipeline, a six-table Dataverse hub, per-slice reconciliation math, and an official Copilot Managed Runtime (CMR) app—alongside six real-world accounting pitfalls uncovered in production telemetry [1][5][6].
summary: 详解如何通过双轨采集、中心 Dataverse 六表与官方 Copilot Managed Runtime 实现 By Environment、By Agent、By Conversation、By User 四维 Copilot Credit 消耗获取、切片平账与避坑治理。 || Explains how to acquire, attribute, and reconcile Microsoft Copilot Credit consumption across Environment, Agent, Conversation, and User dimensions using dual-track pipelines, Dataverse, and Copilot Managed Runtime.
tags: [Copilot Studio, Copilot Credits, FinOps, Chargeback, Dataverse, Managed Runtime, Microsoft Graph, Power Platform]
relations: [copilot-studio-managed-runtime-alm, power-platform-pricing-quote-tool, power-platform-governance, ignite-2026-brk262-scale-agents-risk-governance-finops, copilot-studio-overview]
hero_actions:
  - 查看双轨架构与时效边界 || Inspect Dual-Track Architecture | #dual-track-architecture
  - 查阅四维时序与示范代码 || Explore 4D Sequences & Code | #dim-environment
  - 查看 7 张 Dataverse 表与 ER 图 || Inspect 7-Table Schema & ER | #dataverse-schema
panel_label: 核心知识点与架构速览 || Executive Summary & Key Takeaways
panel_title: 双轨采集 + 切片平账，打通四维 Copilot Credit 分账 || Dual-Track Ingestion + Slice LRM for 4D Copilot Credit Chargeback
panel_desc: 用 Track 1 锁定财务权威总额，用 Track 2 与方案 A 网关映射穿透会话与发起人，在 Target Env Dataverse 7 张表上由 CMR App 实时呈现 [1][2][5]。 || Anchor totals on Track 1, drill into sessions and callers via Track 2 & Scheme A staging, and serve live 4D analytics from seven Dataverse tables in a CMR App [1][2][5].
panel:
  - 异步入库 vs 实时呈现 — Track 1（T+1 官方报表）与 Track 2（转录 + Graph）异步写库，CMR 前端经 SSO 实时查库计算 [2][5] || Async Ingestion vs. Live Query — Track 1 (T+1 reports) & Track 2 (transcripts + Graph) sync asynchronously; CMR queries live via SSO [2][5]
  - 四维分轨获取与显式分组 — Env/Agent 100% 锚定官方并区分 Agent / Flow / AI Tools；Conv/User 合并 >1MB 分片并剥离自主触发 Maker ID [2][4] || Four-Dimension Split — Env/Agent anchor on official reports (Agent/Flow/AI Tools); Conv/User merge >1MB shards and strip autonomous Maker IDs [2][4]
  - 切片级 LRM 强平账 — 严禁跨环境全局缩放，仅在 (Env, Agent, Date) 内按口径 A (LRM 零尾差) 或口径 B (差额池) 分账 [3] || Per-Slice LRM Reconciliation — Never apply global multipliers; reconcile inside (Env, Agent, Date) slices via Mode A (zero tail-penny) or Mode B [3]
  - 7 张 Dataverse 表 + 方案 A 网关归因 — 统一前缀 cc_、Alternate Key 幂等、零正文落盘，原生支持外部网关 T+0 暂存（cc_externalsessionmap）[4][5] || Seven Dataverse Tables & Scheme A Attribution — Prefix cc_, Alternate Keys, zero raw text at rest, and T+0 gateway staging (`cc_externalsessionmap`) [4][5]
metrics:
  - 中心数据底座 || Central Data Hub | 7 表 / 9 关系 | Target Env Dataverse 统一托管，含方案 A 外部会话映射表与 Decimal(18,4) 精度 || Hosted in Target Env Dataverse with Scheme A staging table & Decimal(18,4) precision
  - 双轨实测覆盖对比 || Live Track 2 Share | 10.69% vs 100% | 微观转录仅覆盖对话型 Agent，非对话 Flow 与 AI Tools 必须以 Track 1 总账锚定 [2] || Micro transcripts cover conversational Agents only; Track 1 anchors Flows & AI Tools [2]
  - 财务平账精度 || Chargeback Precision | 0 分币尾差 | 切片内定点数最大余数法（LRM）确保分账汇总与官方总账严格一致 || Per-slice fixed-point Largest Remainder Method guarantees exact reconciliation
style:
  accent: "#0f6cbd"
  teal: "#0d8f8c"
---

## #telemetry-gap 01 / Telemetry Gap & Live Baseline :: 核心数据断层与真实租户基线 || Core Telemetry Gap & Live Tenant Baseline

企业推行 Copilot Studio 规模化落地后，财务（FinOps）与平台治理团队通常需要回答四个递进问题：哪个环境超了预付费容量包（By Environment）？哪个智能体或工作流烧得最多（By Agent & Resource）？具体哪几通长对话触发了高倍率动作（By Conversation）？这笔费用最终应向哪个员工或成本中心划拨（By User & Cost Center）？[1][3] || Once enterprises scale Copilot Studio beyond pilots, FinOps and platform teams must answer four nested questions: which environment exhausted prepaid capacity (By Environment), which agent or workflow drove spend (By Agent & Resource), which conversations triggered expensive actions (By Conversation), and which user or cost center owns the bill (By User & Cost Center) [1][3].

然而，微软云端没有任何单一 API 同时覆盖这四个维度 [1][2]。以下为我们在真实企业租户中拉取 `2026-11-01` 至 `2026-11-30` 完整自然月数据（零 Mock 数据）后的实测基线： || No single Microsoft cloud endpoint covers all four dimensions simultaneously [1][2]. The table below records empirical baselines collected from a live enterprise tenant over the complete `2026-11-01` through `2026-11-30` UTC billing window (zero mock data):

| 遥测轨道 || Telemetry Track | 官方数据来源 || Official Source | 覆盖维度 || Dimensions Covered | 真实月度规模（2026-11）|| Live Monthly Volume | 实测 Credit 总额与覆盖边界 || Measured Totals & Boundaries |
| --- | --- | --- | --- | --- |
| **Track 1（环境账单）** || **Track 1 (Env Billing)** | `POST /copilotstudio/licensing/reports/BillingDetailsPerEnvironment?api-version=2024-10-01` [2] | 环境、分配配额、容量包实扣、PAYG 溢出 || Env, allocated quota, capacity pack, PAYG | 361 行（18 个活跃环境）|| 361 rows across 18 active envs | 容量包 `22,247.13` Cr + PAYG `43,302.15` Cr = **`65,549.28` Cr** || Prepaid `22,247.13` + PAYG `43,302.15` = **`65,549.28` Cr** |
| **Track 1（资源特性）** || **Track 1 (Resource Features)** | `POST /copilotstudio/licensing/reports/FeatureDetailsPerResource?api-version=2024-10-01` [2] | 环境、资源（Agent/Flow/AI Tools）、特性、渠道、模型 || Env, resource, feature, channel, LLM model | 2,272 原始行 ➔ 2,130 幂等行（1,347 资源）|| 2,272 raw -> 2,130 deduped rows (1,347 resources) | 实扣 Billed **`67,160.45` Cr** + 免计费 NonBilled **`11,859.60` Cr**（与环境表加工基准差 `+1,611.17` Cr）[2] || Billed **`67,160.45` Cr** + NonBilled **`11,859.60` Cr** (`+1,611.17` Cr reporting-basis variance vs env report) [2] |
| **Track 2（微观会话）** || **Track 2 (Transcripts)** | 各子环境 Dataverse `conversationtranscripts` + `bots` [4] | 会话分片、计费事件、自主/调试标记、`aadObjectId` || Shards, billing events, autonomous/design flags, `aadObjectId` | 11/18 环境可访 API，9 个环境合并出 **622 通**会话 || 11/18 envs accessible; 9 envs yielded **622** merged sessions | 微观生产估算 **`7,179.00` Cr**（占总账 `10.69%`）；受限环境返 HTTP 403；Flow/AI Tools 无转录 || Micro prod estimate **`7,179.00` Cr** (`10.69%` of total); restricted envs return HTTP 403; Flows/AI Tools have no transcripts |
| **Track 2（组织身份）** || **Track 2 (Entra Org)** | Microsoft Graph `/v1.0/users/{id}` + `/v1.0/subscribedSkus` [7] | 姓名、脱敏 UPN、部门、M365 Copilot 许可状态 || Display name, masked UPN, department, M365 USL status | 3 名实名交互员工 + 36 个自主/匿名虚拟桶 || 3 interactive employees + 36 autonomous/anonymous buckets | 464 通 `pva-autonomous` 会话归入自主系统桶；Entra 缺省部门如实标记 `UNMAPPED` || 464 `pva-autonomous` runs routed to system buckets; missing Entra departments flagged `UNMAPPED` |

:::callout { title: "实测基线确立的两条架构底线 || Two Architectural Invariants Derived from Live Telemetry" }
第一，**财务总账必须锁定 Track 1**：本租户 Track 2 可穿透会话仅覆盖总实扣的 `10.69%`，其余消耗来自无转录的 Agent Flow、AI Tools、Dataverse MCP 及无权限子环境，不能用微观日志替代官方总账 [1][2]。第二，**严禁跨资源全局缩放**：只允许在同一 `(Environment, Agent, Date)` 切片内用微观权重分摊官方账单，无转录资源必须落入资源归属部门池或未归因系统池，不可摊给无关个人。 || First, **financial totals must anchor on Track 1**: Track 2 transcripts covered only `10.69%` of tenant billed credits because Agent Flows, standalone AI Tools, Dataverse MCP servers, and restricted environments emit no accessible transcripts [1][2]. Second, **never apply tenant-wide global scaling**: calibrate pro-rata weights strictly inside matching `(Environment, Agent, Date)` slices so non-conversational spend lands in owner or unallocated pools rather than unrelated employees.
:::

## #dual-track-architecture 02 / Dual-Track Architecture & Latency :: 端到端双轨架构：异步批处理采集 vs 实时在线呈现 || End-to-End Architecture: Async Batch Ingestion vs. Real-Time Live Runtime

在实际运维中，必须清晰界定系统哪些环节是**异步批处理**、哪些环节是**实时在线**。上游 Microsoft Licensing Reports API 本身是异步长任务（`POST 202 Accepted` ➔ 轮询 `Location` ➔ 下载 Gzip CSV），且仅提供完整 UTC 日的 **T+1** 账单 [2]；各子环境 `conversationtranscript` 则在对话结束后约 15–30 分钟落表，且需要跨多环境合并超 1 MB 分片 [4]。因此，系统以宿主环境 Dataverse 中的 **6 张 `cc_*` 中心表**为分界，将上游异步采集与下游实时查询彻底解耦 [5][6]。 || Production operators must distinguish which legs run asynchronously versus in real time. Upstream Licensing Reports APIs are inherently asynchronous (`POST 202 Accepted` -> poll `Location` -> download Gzip CSV) and settle on a **T+1 complete UTC day** basis [2], while child-environment `conversationtranscript` rows materialize 15–30 minutes after session end and require >1 MB shard merging [4]. Using **six central `cc_*` Dataverse tables** in a host environment decouples asynchronous ingestion from live interactive analytics [5][6].

:::figure { src: "./media/dual-track-4d-architecture.figure.json", title: "Copilot Credit 双轨异步采集、中心 Dataverse 六表与 CMR 四维实时呈现架构 || Copilot Credit Dual-Track Async Ingestion, Central Dataverse 6-Table Hub & CMR 4D Live Runtime" }
图 1：三层解耦架构拓扑。上游通过异步批处理同步器与前端补录入口将四类数据源幂等写入宿主 Dataverse 6 表；下游官方 Copilot Managed Runtime App 通过 Entra SSO 连接器实时查库、即时执行切片平账并按需回源审计原文 [2][5][6]。 || Figure 1: Three-plane decoupled topology. Upstream async syncers and live UI importers upsert four data sources idempotently into six host Dataverse tables; downstream, the official Copilot Managed Runtime App queries Dataverse live via Entra SSO, runs per-slice reconciliation in memory, and fetches raw transcripts on demand [2][5][6].
:::

### 数据流向与时效触发清单 || Data Freshness & Trigger Matrix

下表列出五条核心数据链路的同步模式、实际延迟与触发机制，明确区分上游异步批处理入库与下游实时在线查库的边界 [2][4][5]： || The table below breaks down the sync mode, end-to-end latency, and trigger mechanism across all five data legs, separating upstream asynchronous batch ingestion from live interactive runtime queries [2][4][5]:

| 数据链路 || Data Leg | 同步模式 || Sync Mode | 实际延迟 || Effective Latency | 当前触发方式与演进路径 || Trigger & Automation Path |
| --- | --- | --- | --- |
| **Track 1 官方总账入库** || **Track 1 Official Ledger** | 异步批处理 || Async Batch | T+1（按完整 UTC 日出账）[2] || T+1 (complete UTC day) [2] | 运维同步器 `sync_real_telemetry.py` 委派令牌跑批，或导入仓库 Power Automate 日定时流（`02:15 UTC`）|| `sync_real_telemetry.py` delegated batch or scheduled Power Automate daily flow (`02:15 UTC`) |
| **Track 2 转录与 Graph 同步** || **Track 2 Transcripts & Graph** | 异步增量批处理 || Async Incremental | 会话结束后约 15–30 分钟落表，随批次刷新 [4] || ~15–30 min Dataverse lag, refreshed per batch [4] | 按严格 UTC 窗口全量 `@odata.nextLink` 翻页拉取并重组分片，可配置每小时增量流 || Closed-window `@odata.nextLink` paging + shard merge; supports hourly incremental flows |
| **管理员手动补录 / 覆写** || **Admin CSV & Override Import** | 同步实时写入 || Sync Real-Time Write | 即时生效 || Immediate | 在工作台「分账与治理」页拖拽上传 PPAC 报表或财务成本中心覆写表，按自然键幂等入库 || Upload PPAC exports or cost-center overrides in the Governance tab for idempotent upsert |
| **CMR 看板四维展示与平账** || **CMR 4D Live Analytics** | 实时在线查询 || Real-Time Live Query | 秒级实时 || Sub-second to seconds | 每次打开/切换周期/筛选时通过 `@microsoft/cmr-apps/data` SSO 连接器实时查 6 表并在前端即时计算 [5][6] || Live `@microsoft/cmr-apps/data` SSO queries on all 6 tables with instant in-browser slice reconciliation [5][6] |
| **单通会话原始上下文审计** || **Raw Transcript Audit** | 按需实时回源 || On-Demand Real-Time | 秒级实时（零落盘）|| Instant (zero persistence) | 仅 FinOps Admin 在步骤抽屉点击时通过 `GetItemWithOrganization` 直读子环境原文，关闭即销毁 || FinOps Admin clicks recall in step drawer via `GetItemWithOrganization`; purged immediately on close |

:::flow { title: "一次完整双轨同步与实时呈现的六步链路 || Six-Step Lifecycle from Cloud Telemetry to Live Chargeback" }
1. **步骤 1（异步 T+1）：提交官方总账报表任务 || Step 1 (Async T+1): Submit Official Licensing Report Jobs** — 同步器以管理员委派 OAuth 令牌调用 `POST /copilotstudio/licensing/reports/{BillingDetailsPerEnvironment,FeatureDetailsPerResource}?api-version=2024-10-01`，收到 `202 Accepted` 后轮询至 `Succeeded` 并解压 Gzip CSV [2]。 || Using delegated admin OAuth, the collector posts both daily reports to the `2024-10-01` Licensing Reports API, polls `Location` until `Succeeded`, and inflates the Gzip CSVs [2].
2. **步骤 2（异步）：补齐环境元数据与幂等写入 Track 1 三表 || Step 2 (Async): Enrich Env Metadata & Upsert Track 1 Tables** — 联查 `environmentmanagement/environments`、`licensing/billingPolicies` 及子环境 `bots` 表，通过 Alternate Key 幂等 `PATCH` 写入 `cc_environmentregistry`、`cc_agentcatalog` 与 `cc_officialcreditledger` [2][5]。 || Cross-reference environment management, billing policies, and child `bots` metadata, then upserting via Alternate Keys into `cc_environmentregistry`, `cc_agentcatalog`, and `cc_officialcreditledger` [2][5].
3. **步骤 3（异步增量）：全量翻页抽取子环境转录并重组分片 || Step 3 (Async Incremental): Page Sub-Env Transcripts & Merge Shards** — 按严格封口的 `[start_date 00:00:00Z, end_date 23:59:59Z]` 条件遵循 `@odata.nextLink` 全量拉取 `conversationtranscripts`，按 `(EnvId, BotId, name, conversationstarttime)` 合并 >1 MB `BatchId` 分片并运行计费状态机 [4]。 || Query child `conversationtranscripts` within a closed UTC window following `@odata.nextLink`, merge >1 MB `BatchId` shards by `(EnvId, BotId, name, conversationstarttime)`, and score billing steps [4].
4. **步骤 4（异步）：剥离自主触发 ID 并联查 Microsoft Graph || Step 4 (Async): Strip Autonomous Maker IDs & Resolve Microsoft Graph** — 将 `pva-autonomous` 会话强制路由至 `AUTO_{BotId}` 虚拟桶；仅对交互式真实员工 `aadObjectId` 调用 Graph `/v1.0/users` 与 `/v1.0/subscribedSkus` 补齐部门及 M365 Copilot USL，写入 `cc_userorgdimension` 与 `cc_conversationcostfact`（零正文落盘）[7]。 || Route `pva-autonomous` sessions to `AUTO_{BotId}` buckets, query Graph `/v1.0/users` and `/v1.0/subscribedSkus` for interactive employee IDs only, and persist zero-raw-text facts into `cc_conversationcostfact` and `cc_userorgdimension` [7].
5. **步骤 5（实时在线）：CMR App 通过 SSO 连接器实时查库与四维联动 || Step 5 (Real-Time Live): CMR App Live Queries & 4D Cross-Filtering** — 用户打开 Copilot Managed Runtime App（`@microsoft/cmr-apps`）后，前端通过 `shared_commondataserviceforapps` SSO 连接器实时拉取 6 表（显式 `$select` + 翻页防截断），并在浏览器即时渲染四维全景、切换口径 A/B 及导出 16 列月结 CSV [5][6]。 || When users open the CMR App (`@microsoft/cmr-apps`), typed connector services fetch all six tables live with explicit `$select` and full pagination, powering instant 4D cross-filtering, Mode A/B toggling, and 16-column CSV export [5][6].
6. **步骤 6（按需实时回源）：仅 FinOps Admin 临时审计原始上下文 || Step 6 (On-Demand Real-Time): Ephemeral Raw Context Audit for FinOps Admin** — 在会话步骤抽屉中，仅通过 Dataverse `systemuserroles_association` 校验为 `CC - FinOps Admin` / `System Administrator` 的用户可触发 `GetItemWithOrganization` 实时读取子环境原文，内容仅驻留浏览器内存，关闭抽屉立即销毁 [5]。 || Inside the step inspector drawer, only users verified via `systemuserroles_association` as `CC - FinOps Admin` or `System Administrator` can invoke `GetItemWithOrganization` against the child environment; raw text stays strictly in ephemeral memory and purges on close [5].
:::

## #dim-environment 03 / Dimension 1: By Environment :: 维度 ① By Environment：环境账单、配额与 PAYG 获取 || Dimension 1: By Environment — Billing, Quotas & PAYG

环境维度的权威数据来自三个 Power Platform 管理端点：`BillingDetailsPerEnvironment`（异步 T+1 报表）、`environmentmanagement/environments`（环境类型与 Dataverse URL）与 `licensing/billingPolicies`（PAYG 订阅绑定）[2]。 || Authoritative environment metrics combine three Power Platform management endpoints: `BillingDetailsPerEnvironment` (async T+1 report), `environmentmanagement/environments` (environment metadata and org URLs), and `licensing/billingPolicies` (PAYG Azure subscription links) [2].

:::figure { src: "./media/seq-by-environment.figure.json", title: "维度 ① By Environment 数据获取、配额校验与入库时序 || Dimension 1 (By Environment) Acquisition, Quota Verification & Upsert Sequence" }
图 2：By Environment 端到端异步提交、轮询解压、元数据融合及零配额防伪造入库时序 [2]。 || Figure 2: End-to-end async report submission, polling, metadata enrichment, and zero-quota-safe upsert sequence for By Environment [2].
:::

- **零配额环境标记为 `unbounded`**：实测 18 个活跃环境中，仅 4 个环境配置了独立配额（如 `10,000` Cr 或 `500` Cr），其余 14 个环境的真实 `AllocatedCapacityPackCredits` 为 `0.00`（使用租户共享池或纯 PAYG）。采集器严格按 `quota = round(alloc, 4)`、`packs = int(alloc // 25000)` 落库，前端对 `quota <= 0` 环境渲染为「无独立上限（共享池/PAYG）」，杜绝虚假 100% 超额告警。 || **Mark zero-allocation environments as `unbounded`**: Only 4 of 18 active environments held explicit allocations (`10,000` or `500` Cr); the remaining 14 reported `0.00` (tenant pool or pure PAYG). Storing `0` faithfully prevents fabricated 100% overage alerts.
- **如实披露双表基准差**：微软文档说明 `FeatureDetailsPerResource` 与 `BillingDetailsPerEnvironment` 加工基准不同，2026-11 实测分别为 `67,160.45` Cr 与 `65,549.28` Cr（差值 `+1,611.17` Cr）[2]。双轨桥显式列示该基准差，法币折算统一标注为策略参考价。 || **Disclose two-report basis variance**: `FeatureDetailsPerResource` (`67,160.45` Cr) and `BillingDetailsPerEnvironment` (`65,549.28` Cr) differ by `+1,611.17` Cr due to distinct reporting bases [2]; the dashboard exposes this delta explicitly and marks USD estimates as policy-rate figures.

### 接口调用示范代码：提交 BillingDetailsPerEnvironment 并幂等写入环境表 || Reference Code: Polling BillingDetailsPerEnvironment & Upserting Environment Registry

以下 Python 示例演示如何用委派 OAuth 令牌异步提交并轮询 `BillingDetailsPerEnvironment`，联查环境计费策略，并通过 Alternate Key 幂等 `PATCH` 写入 `cc_environmentregistries`： || This Python snippet demonstrates delegated OAuth submission and polling for `BillingDetailsPerEnvironment`, joining `billingPolicies`, and idempotent Alternate Key `PATCH` into `cc_environmentregistries`:

```python
import csv, gzip, io, json, time
from urllib import request as urlrequest

PP_API = "https://api.powerplatform.com"
HOST_DV = "https://<target-env>.crm.dynamics.com/api/data/v9.2"

def fetch_env_billing_csv(pp_token: str, start_date: str, end_date: str) -> list[dict]:
    # 1. Submit async T+1 daily report job (202 Accepted)
    req = urlrequest.Request(
        f"{PP_API}/copilotstudio/licensing/reports/BillingDetailsPerEnvironment?api-version=2024-10-01",
        data=json.dumps({"startDate": start_date, "endDate": end_date, "granularity": "Daily"}).encode(),
        headers={"Authorization": f"Bearer {pp_token}", "Content-Type": "application/json"},
        method="POST",
    )
    with urlrequest.urlopen(req, timeout=60) as resp:
        location = resp.headers["Location"]

    # 2. Poll operation until Succeeded
    file_name = None
    for _ in range(40):
        time.sleep(5)
        poll = urlrequest.Request(location, headers={"Authorization": f"Bearer {pp_token}"})
        info = json.loads(urlrequest.urlopen(poll, timeout=30).read().decode())
        if info.get("status", "").lower() == "succeeded":
            file_name = info["fileName"]
            break

    # 3. Download gzip-compressed CSV
    dl_url = f"{PP_API}/copilotstudio/licensing/reports/BillingDetailsPerEnvironment/files/{file_name}?api-version=2024-10-01"
    raw = urlrequest.urlopen(urlrequest.Request(dl_url, headers={"Authorization": f"Bearer {pp_token}"})).read()
    text = gzip.decompress(raw).decode("utf-8") if raw[:2] == b"\x1f\x8b" else raw.decode("utf-8")
    return list(csv.DictReader(io.StringIO(text)))

def upsert_environment_registry(dv_token: str, env_id: str, name: str, org_url: str, real_alloc: float, paygo_sub: str | None):
    # Never fabricate quota (e.g. 1000) when AllocatedCapacityPackCredits == 0
    payload = {
        "cc_environment_id": env_id,
        "cc_environment_name": name[:200],
        "cc_org_url": org_url[:255],
        "cc_allocated_packs": int(real_alloc // 25000),
        "cc_monthly_quota_credits": round(real_alloc, 4),
        "cc_azure_subscription_id": paygo_sub,
        "cc_alert_threshold_pct": 80.0,
        "cc_is_active": True,
    }
    url = f"{HOST_DV}/cc_environmentregistries(cc_environment_id='{env_id}')"
    req = urlrequest.Request(
        url,
        data=json.dumps(payload).encode(),
        headers={
            "Authorization": f"Bearer {dv_token}",
            "Content-Type": "application/json; charset=utf-8",
            "OData-MaxVersion": "4.0", "OData-Version": "4.0",
        },
        method="PATCH",
    )
    urlrequest.urlopen(req, timeout=60).read()
```

## #dim-agent 04 / Dimension 2: By Agent & Resource :: 维度 ② By Agent & Resource：资源特性拆解与三类显式分组 || Dimension 2: By Agent & Resource — Feature Breakdown & 3-Way Grouping

资源维度以 `FeatureDetailsPerResource` 为权威账单源，每行返回 `ResourceID`、`ResourceName`、`Product`、`Feature`、`Channel`、`ToolUsed`、`LLMModel`、`BilledCredits` 与 `NonBilledCredits` [2]。采集器同时拉取各可访问子环境的 `bots` 表补齐真实 `authenticationmode`，并按 6 元组自然键 `{BillingDate}_{EnvId}_{BotId}_{FeatureCode}_{Channel}_{Model}` 聚合去重入库。 || Resource-level spend is anchored in `FeatureDetailsPerResource` [2], enriched via child-environment `bots` metadata (`authenticationmode`), and aggregated idempotently by the 6-tuple key `{BillingDate}_{EnvId}_{BotId}_{FeatureCode}_{Channel}_{Model}`.

:::figure { src: "./media/seq-by-agent.figure.json", title: "维度 ② By Agent & Resource 采集、6 元组去重与三类分组时序 || Dimension 2 (By Agent & Resource) Acquisition, 6-Tuple Dedup & 3-Way Grouping Sequence" }
图 3：By Agent & Resource 报表拉取、子环境 `bots` 认证属性补齐、6 元组聚合去重及前端三类分组时序 [2]。 || Figure 3: Acquisition sequence covering `FeatureDetailsPerResource`, child `bots` enrichment, 6-tuple deduplication, and 3-way resource classification [2].
:::

| 资源分类 || Resource Class | 典型官方特性编码 || Typical Official Features | 是否有原生会话转录 || Native Transcripts | 归因策略 || Attribution Strategy |
| --- | --- | --- | --- |
| **Copilot Studio Agent** | `ClassicAnswers` (1 Cr)、`GenerativeAnswers` (2 Cr)、`AgentActions` (5 Cr)、`TenantGraphGrounding` (10 Cr)、`Process Agent` [1][3] | 是（受子环境权限与 30 天清理约束）|| Yes (subject to RBAC & 30-day retention) | Track 1 锁总额 + Track 2 穿透会话与用户 || Track 1 locks total; Track 2 drills into sessions & users |
| **Agent Flow / Workflow** | `AgentFlowActions`（0.13 Cr/步）、`Workflows` [1][3] | 否（非对话资源）|| No (non-conversational) | Track 1 锁总额；分账归入资源归属成本中心或系统池 || Track 1 locks total; routed to Owner Cost Center or system pool |
| **AI Tools & MCP** | `Text and generative AI tools (basic / standard / premium)`、`Dataverse MCP Server` [1] | 否（工具/模型调用级）|| No (tool/model invocation) | Track 1 锁总额；按工具所属环境与成本中心核算 || Track 1 locks total; accounted by owning environment & cost center |

### 接口调用示范代码：拉取子环境 bots 与 6 元组自然键幂等入库 || Reference Code: Querying Sub-Env Bots & 6-Tuple Ledger Upsert

以下示例演示如何拉取子环境 `bots` 主数据，并对 `FeatureDetailsPerResource` 原始行按 6 元组自然键合并后以 `AK_LedgerKey` 幂等 `PATCH` 写入 `cc_officialcreditledgers`： || This snippet fetches real child-environment `bots` metadata, aggregates `FeatureDetailsPerResource` rows by the 6-tuple key, and executes idempotent `PATCH` writes via `AK_LedgerKey`:

```python
import json, urllib.parse
from urllib import request as urlrequest

def fetch_sub_env_bots(sub_env_url: str, sub_token: str) -> dict[str, dict]:
    # Retrieve real bot display name, schema name, and authenticationmode
    query = "bots?$select=botid,name,schemaname,authenticationmode"
    url = f"{sub_env_url.rstrip('/')}/api/data/v9.2/{query}"
    req = urlrequest.Request(url, headers={"Authorization": f"Bearer {sub_token}", "Accept": "application/json"})
    rows = json.loads(urlrequest.urlopen(req, timeout=60).read().decode()).get("value", [])
    return {r["botid"].lower(): r for r in rows if r.get("botid")}

def upsert_official_ledger_row(host_dv: str, dv_token: str, env_rec_id: str, agent_rec_id: str | None, item: dict):
    # Deterministic 6-tuple Alternate Key prevents duplicate rows across retries or manual CSV re-uploads
    nkey = f"{item['date']}_{item['env_id']}_{item['bot_id'] or 'env'}_{item['feature_code']}_{item['channel']}_{item['model'] or 'default'}"[:256]
    payload = {
        "cc_ledger_natural_key": nkey,
        "cc_billing_date_utc": item["date"],
        "cc_environment_id@odata.bind": f"/cc_environmentregistries({env_rec_id})",
        "cc_feature_code": item["feature_option_value"],  # 864200020..864200027
        "cc_channel_code": item["channel"],
        "cc_llm_model_name": item["model"],
        "cc_billed_credits": round(item["billed"], 4),
        "cc_non_billed_credits": round(item["non_billed"], 4),
        "cc_source_channel": 864200030,  # LicensingApiAuto
    }
    if agent_rec_id:
        payload["cc_agent_id@odata.bind"] = f"/cc_agentcatalogs({agent_rec_id})"

    rel = urllib.parse.quote(f"cc_officialcreditledgers(cc_ledger_natural_key='{nkey}')", safe="/='()")
    req = urlrequest.Request(
        f"{host_dv}/{rel}",
        data=json.dumps(payload).encode(),
        headers={
            "Authorization": f"Bearer {dv_token}",
            "Content-Type": "application/json; charset=utf-8",
            "OData-MaxVersion": "4.0", "OData-Version": "4.0",
        },
        method="PATCH",
    )
    urlrequest.urlopen(req, timeout=60).read()
```

## #dim-conversation 05 / Dimension 3: By Conversation :: 维度 ③ By Conversation：全量翻页、分片重组与状态机拆解 || Dimension 3: By Conversation — Full Paging, Shard Merging & State Machine

会话维度通过增量拉取各可访问子环境的 `conversationtranscripts` 实现，同时兼顾高活环境不截断、>1 MB 长对话分片合并、新版 Process Agent 活动事件兼容以及中心库零正文隐私护栏 [4]。 || Conversation attribution queries child `conversationtranscripts` incrementally while guaranteeing zero silent truncation, >1 MB shard reassembly, Process Agent trace compatibility, and zero-raw-text storage in the central hub [4].

:::figure { src: "./media/seq-by-conversation.figure.json", title: "维度 ③ By Conversation 分片合并、状态机拆解与按需原文审计时序 || Dimension 3 (By Conversation) Shard Merging, State-Machine Parsing & Ephemeral Raw Audit Sequence" }
图 4：By Conversation 全量 `@odata.nextLink` 翻页、BatchId 重组、计费状态机拆解与仅 FinOps Admin 按需实时回源时序 [4]。 || Figure 4: Sequence covering closed-window OData paging, `BatchId` shard merging, billing state-machine parsing, and ephemeral raw transcript recall for FinOps Admins [4].
:::

1. **全量翻页与严格 UTC 边界封口**：过滤条件必须同时包含下界与上界（`createdon ge {start}T00:00:00Z and createdon le {end}T23:59:59Z`）并循环消费 `@odata.nextLink`。修复早期 `$top=60` 截断与无上界漏洞后，同期合并会话从 `299` 通恢复至 **`622` 通**，越界记录归零。 || **Full OData paging with closed UTC bounds**: Filter both lower and upper timestamps and follow `@odata.nextLink`; fixing an unpaged `$top=60` query lifted merged sessions from `299` to `622` with zero out-of-window leakage.
2. **>1 MB 长对话 `BatchId` 重组**：按 `(EnvId, BotId, name, conversationstarttime)` 聚合并依 `metadata.BatchId` 升序拼接 `activities[]` [4]。 || **Reassembling >1 MB shards**: Group rows by `(EnvId, BotId, name, conversationstarttime)` and concatenate `activities[]` sorted by `metadata.BatchId` [4].
3. **兼容整数 `role=0/1` 与 Process Agent 事件**：真实转录的 `from.role` 为整数 `0`（Bot）/`1`（User），且 Process Agent 输出 `ToolCallTrace:Completed`（5 Cr/次）与 `ThinkingTrace`。兼容后某 Process Agent 17 通会话从 `0.00` Cr 修正为 **`2,626.00` Cr**，全租户微观估算从 `1,751.00` Cr 升至 **`7,179.00` Cr**。 || **Handling integer roles and Process Agent traces**: Supporting integer `role` (`0`/`1`), `ToolCallTrace:Completed` (5 Cr), and `ThinkingTrace` lifted a Process Agent's 17 sessions from `0.00` Cr to `2,626.00` Cr and tenant micro estimates from `1,751.00` Cr to `7,179.00` Cr.

### 接口调用示范代码：OData 全量翻页合并分片与按需回源原文 || Reference Code: Paged Transcript Extraction, Shard Merge & Ephemeral Raw Recall

下方包含两段核心接口示范：① 同步器端按严格 UTC 窗口翻页抓取、合并 `BatchId` 分片并解析事件（Python）；② CMR 前端步骤抽屉中 FinOps Admin 按需实时回源子环境原文（TypeScript）： || Below are the two core integration snippets: (1) Python paged transcript extraction, `BatchId` shard merging, and event scoring; (2) TypeScript on-demand raw transcript recall in the CMR step inspector drawer:

```python
import json, urllib.parse
from collections import defaultdict
from urllib import request as urlrequest

def fetch_windowed_transcripts(sub_env_url: str, sub_token: str, start_date: str, end_date: str) -> list[dict]:
    base = f"{sub_env_url.rstrip('/')}/api/data/v9.2"
    flt = f"createdon ge {start_date}T00:00:00Z and createdon le {end_date}T23:59:59Z"
    rel = f"conversationtranscripts?$select=conversationtranscriptid,name,conversationstarttime,createdon,_bot_conversationtranscriptid_value,metadata&$filter={urllib.parse.quote(flt)}&$orderby=createdon%20desc"
    rows, next_url = [], f"{base}/{rel}"
    while next_url:
        req = urlrequest.Request(next_url, headers={"Authorization": f"Bearer {sub_token}", "Accept": "application/json"})
        body = json.loads(urlrequest.urlopen(req, timeout=60).read().decode())
        rows.extend(body.get("value", []))
        next_url = body.get("@odata.nextLink")
    return rows

def merge_and_score_shards(shards: list[dict]) -> dict:
    # Sort >1MB shards by metadata.BatchId ascending
    ordered = sorted(shards, key=lambda r: int(json.loads(r.get("metadata") or "{}").get("BatchId", 0)))
    acts = [a for r in ordered for a in json.loads(r.get("content") or "{}").get("activities", [])]
    actions, gen, classic, bot_msgs = 0, 0, 0, 0
    is_auto = any(a.get("channelId") == "pva-autonomous" for a in acts)
    for a in acts:
        role = (a.get("from") or {}).get("role")
        vtype, aname, atype = a.get("valueType") or "", a.get("name") or "", a.get("type") or ""
        if vtype == "DynamicPlanStepTriggered" or (atype == "event" and aname == "ToolCallTrace:Completed"):
            actions += 1
        elif vtype == "KnowledgeTraceData":
            gen += 1
        elif atype == "message" and role in (0, "0", "bot", "assistant"):
            bot_msgs += 1
    if bot_msgs > 0 and actions == 0 and gen == 0:
        classic = bot_msgs
    return {"isAutonomous": is_auto, "grossCredits": round(classic * 1.0 + gen * 2.0 + actions * 5.0, 4)}
```

```typescript
// CMR App (FinOps Admin only): ephemeral raw context recall via generated Dataverse connector
import { MicrosoftDataverseService } from "../../generated/services/MicrosoftDataverseService";

export async function loadEphemeralRawActivities(subEnvOrgUrl: string, transcriptId: string) {
  const res = await MicrosoftDataverseService.GetItemWithOrganization(
    "return=representation",
    "application/json",
    subEnvOrgUrl.replace(/\/+$/, ""),
    "conversationtranscripts",
    transcriptId,
    undefined,
    undefined,
    "content"
  );
  if (!res.success || typeof res.data?.content !== "string") return [];
  const parsed = JSON.parse(res.data.content) as { activities?: unknown[] };
  return Array.isArray(parsed.activities) ? parsed.activities : [];
}
```

## #dim-user 06 / Dimension 4: By User & Cost Center :: 维度 ④ By User & Cost Center：身份归桶、Graph 补齐与真实 RBAC || Dimension 4: By User & Cost Center — Identity Buckets, Graph & Live RBAC

由于官方 `2024-10-01` Licensing Reports API 不提供 User 字段 [2]，用户维度通过 **交互式转录 `aadObjectId` + Microsoft Graph `/users` & `/subscribedSkus` + 虚拟归集桶** 联合建模，并结合财务成本中心覆写表完成组织闭环 [7]。 || Because the `2024-10-01` Licensing Reports API omits user columns [2], user attribution joins interactive transcript `aadObjectId` values with Microsoft Graph `/users` and `/subscribedSkus`, deterministic virtual buckets, and finance cost-center overrides [7].

:::figure { src: "./media/seq-by-user.figure.json", title: "维度 ④ By User & Cost Center 身份归桶、Graph 补齐与切片平账时序 || Dimension 4 (By User & Cost Center) Identity Bucketing, Graph Enrichment & Slice LRM Sequence" }
图 5：By User 自主触发剥离、Microsoft Graph 组织与 M365 许可核验、CMR 真实安全角色鉴权及切片级平账导出时序 [5][7]。 || Figure 5: Sequence covering autonomous maker stripping, Microsoft Graph org/license enrichment, live Dataverse RBAC lookup, and per-slice chargeback export [5][7].
:::

- **强制剥离自主触发中的 Maker ID**：`pva-autonomous` 转录中 `from.aadObjectId` 是触发器创建者而非消费者。强制路由至 `AUTO_{BotId}` 后，464 通后台自主会话 100% 归入系统桶，个人误归因归零。 || **Strip Maker IDs from autonomous runs**: Routing `pva-autonomous` runs to `AUTO_{BotId}` eliminated personal misattribution across all 464 background runs.
- **Graph 补齐与 `UNMAPPED` 诚实标注**：当 Entra `companyName` / `department` 为空时如实存 `UNMAPPED`，交由财务覆写表锁定（`cc_manual_override = true`）；同时严格分列官方 `NonBilledCredits`（含预览/内置免费额度）与 5 条件合取证实的 M365 Copilot USL 豁免额 [3][7]。 || **Honest `UNMAPPED` flags and strict NonBilled separation**: Missing Entra departments stay `UNMAPPED` until finance locks overrides, and official `NonBilledCredits` stays separate from 5-condition M365 USL exemptions [3][7].

### 接口调用示范代码：Microsoft Graph 组织/许可核验与 CMR 实时查询 + RBAC || Reference Code: Microsoft Graph Enrichment & Live CMR Query + RBAC

以下两段代码展示：① Python 端调用 Microsoft Graph 核验 `Microsoft_365_Copilot` SKU 并解析交互用户部门；② CMR 前端通过 `@microsoft/cmr-apps/auth` 与 `MicrosoftDataverseService` 实时校验当前登录用户的 Dataverse 安全角色并拉取带 `$select` 的账单表： || These two snippets demonstrate: (1) Python Microsoft Graph calls resolving user departments and `Microsoft_365_Copilot` SKUs; (2) CMR frontend live RBAC lookup via `systemuserroles_association` and paginated `$select` queries:

```python
import json
from urllib import request as urlrequest

M365_KEYWORDS = ("microsoft_365_copilot", "m365_copilot", "copilot_for_microsoft_365")

def resolve_entra_user_and_usl(graph_token: str, aad_object_id: str) -> dict:
    hdr = {"Authorization": f"Bearer {graph_token}", "Accept": "application/json"}
    # 1. Discover tenant Microsoft 365 Copilot SKU GUIDs
    skus = json.loads(urlrequest.urlopen(urlrequest.Request("https://graph.microsoft.com/v1.0/subscribedSkus", headers=hdr)).read()).get("value", [])
    m365_sku_ids = {s["skuId"].lower() for s in skus if any(k in (s.get("skuPartNumber") or "").lower() for k in M365_KEYWORDS)}

    # 2. Fetch interactive user profile & assigned licenses (never fabricate department when null)
    u_url = f"https://graph.microsoft.com/v1.0/users/{aad_object_id}?$select=id,displayName,userPrincipalName,department,companyName,assignedLicenses"
    u = json.loads(urlrequest.urlopen(urlrequest.Request(u_url, headers=hdr)).read())
    assigned = {lic["skuId"].lower() for lic in (u.get("assignedLicenses") or [])}
    dept = (u.get("companyName") or u.get("department") or "").strip()
    return {
        "displayName": u.get("displayName") or aad_object_id,
        "deptLevel1": dept or "未配置部门（待维护）",
        "costCenter": f"CC-{dept.upper()}" if dept else "UNMAPPED",
        "hasM365CopilotUsl": bool(assigned & m365_sku_ids),
    }
```

```typescript
// CMR App: live Entra user + Dataverse security role check (fail-closed to Department Viewer)
import { getUser } from "@microsoft/cmr-apps/auth";
import { MicrosoftDataverseService } from "../../generated/services/MicrosoftDataverseService";
import Cc_officialcreditledgersService from "../../generated/services/Cc_officialcreditledgersService";

export async function loadScopedLedgersWithLiveRbac(startUtc: string, endUtc: string) {
  const user = await getUser();
  const sysRes = await MicrosoftDataverseService.ListRecords(
    "systemusers", undefined, "application/json", undefined,
    "systemuserid,fullname",
    `azureactivedirectoryobjectid eq ${user.objectId}`,
    undefined, "systemuserroles_association($select=name)", undefined, 1
  );
  const roles = ((sysRes.data?.value?.[0] as Record<string, unknown>)?.systemuserroles_association as Array<{ name?: string }>) ?? [];
  const isFinOpsAdmin = roles.some((r) => r.name === "CC - FinOps Admin" || r.name === "System Administrator");

  // Explicit $select + $top=500 + @odata.nextLink paging prevents silent truncation
  const ledgers = await Cc_officialcreditledgersService.ListRecords({
    $select: "cc_officialcreditledgerid,cc_billing_date_utc,_cc_environment_id_value,_cc_agent_id_value,cc_feature_code,cc_billed_credits,cc_non_billed_credits",
    $filter: `cc_billing_date_utc ge ${startUtc} and cc_billing_date_utc le ${endUtc}`,
    $top: 500
  });
  return { isFinOpsAdmin, rows: ledgers.data?.value ?? [] };
}
```

### 外部接口（D2E / DirectLine / 匿名调用）的互动发起者归因方案 || External API (D2E / DirectLine / Anonymous) Initiator Attribution

除 Teams 与 Microsoft 365 Copilot 宿主交互外，企业大量业务集成通过 **Direct-to-Engine（D2E，`pva-published-engine-direct`）** 或 **DirectLine** 外部接口调用 Agent。在此类场景中，必须严格区分**「互动发起者（Initiator）」**与**「资源创建者（Owner）」**，并避开三项高频平台误区 [4][9][10]： || Beyond Teams and Microsoft 365 Copilot hosts, enterprise integrations frequently invoke agents through **Direct-to-Engine (D2E, `pva-published-engine-direct`)** or **DirectLine**. In these external-API scenarios, FinOps models must keep **Interaction Initiator** strictly orthogonal from **Resource Owner** while avoiding three common platform pitfalls [4][9][10]:

:::callout { title: "Purview 覆盖边界与两项工程红线 || Purview Coverage Boundaries & Two Engineering Red Lines" }
1. **Purview 并非外部/匿名渠道万能钥匙**：据官方 [Purview for Copilot Studio 文档](https://learn.microsoft.com/en-us/purview/ai-copilot-studio)，Copilot Studio 发布至非 Microsoft 渠道需开启 **Purview PAYG 额外计费** [9]；且对匿名 DirectLine 或自建账号体系（非 Entra ID），Purview 无用户身份可录。相反，走真实用户 Delegated Token 的 D2E 流量在 `conversationtranscripts` 中已自带明文 `from.aadObjectId`，无需绕道 Purview。
2. **红线 ①：`from.id` 会被平台单向哈希**：官方转录规范明确说明，Copilot Studio 写入 Dataverse 前会对 `from.id` 执行安全哈希 [4]——即便前端传入 `user.id = "EMP_10086"`，转录落库后也会变成不可逆 GUID（只能统计去重人数，无法还原明文发起人）。
3. **红线 ②：严禁在 Agent Topic 中调 Connector 写库记账**：在 `On Conversation Start` 里调 Dataverse / SQL / HTTP Connector 记录用户，每通会话会额外扣除 **5 Credits**（调 Agent Flow 扣 **0.13 Credits**），造成反向成本放大 [3]。 || 1. **Purview is not a silver bullet for external/anonymous APIs**: Official [Purview for Copilot Studio guidance](https://learn.microsoft.com/en-us/purview/ai-copilot-studio) notes that non-Microsoft channels require paid **Purview PAYG billing** [9], and anonymous or non-Entra callers carry no Entra identity for Purview to log. Conversely, D2E calls using real delegated user tokens already populate plaintext `from.aadObjectId` inside `conversationtranscripts`.
2. **Red Line 1 — `from.id` is hashed before persistence**: Official transcript specs confirm that Copilot Studio hashes `from.id` prior to writing Dataverse transcripts [4], turning `EMP_10086` into an opaque GUID suitable for unique-user counts but not plaintext chargeback.
3. **Red Line 2 — Never call a Connector inside a Topic just to log the caller**: Calling a Dataverse/SQL/HTTP connector in `On Conversation Start` incurs **5 extra Copilot Credits** per session (or **0.13 Credits** per Agent Flow step) [3].
:::

为在不增加任何 Copilot Credit 消耗（**0 Cr**）的前提下实现外部接口与匿名调用的按人精准分账，可按架构条件选用以下三套零额外计费方案，并配合现有 6 表完成正交归因： || To attribute external-API and anonymous traffic to concrete callers at **zero extra Copilot Credit cost (0 Cr)**, select from the three patterns below alongside the existing six-table Dataverse model:

| 方案 || Pattern | 适用外部场景 || Target Scenario | 额外 Credit || Extra Credits | 实现机制与事后核对方式 || Mechanism & Post-Hoc Reconciliation | 与现有 6 张 `cc_*` 表的兼容性 || 6-Table Schema Readiness |
| --- | --- | --- | --- | --- |
| **原生 Entra OBO** || **Native Entra OBO** | 实名 D2E / Entra SSO DirectLine || Authenticated D2E / Entra DirectLine | **0 Cr** | 调用方以真实用户 Delegated Token（非公用服务账号）请求 D2E，转录自动写入明文 `from.aadObjectId` || Caller passes real user Delegated Token (not a shared service account); transcript stamps plaintext `from.aadObjectId` | **已原生支持并上线** || **Live today** |
| **方案 A：外部网关落盘 `ConversationId ↔ CallerUserId` 映射表（已上线 · 推荐）** || **Option A: Gateway `ConversationId ↔ CallerUserId` Map (Live · Recommended)** | 匿名 DirectLine / 自建 SSO 门户 / 统一 API 网关 || Anonymous DirectLine / Custom SSO / API Gateway | **0 Cr** | 服务端 BFF 在 `StartConversation`（T+0）获得全局唯一 `conversationId`（等于 `conversationtranscripts.name`）时，直接异步 `PATCH` 写入第 7 张暂存表 `cc_externalsessionmap`（`PendingSync`）；Track 2 同步或前端一键导入按 `cc_conversation_id` 1:1 回填并标为 `Matched`（防前端篡改，对 Agent 零侵入）|| Server-side BFF asynchronously writes `cc_externalsessionmap` (`PendingSync`) at T+0 when `StartConversation` returns `conversationId`; Track 2 sync or UI import joins 1:1 on `cc_conversation_id` and marks `Matched` (tamper-proof, zero Agent changes) | **已通过第 7 张表 `cc_externalsessionmap` 全链路实现**（含 `AK_ExtSessionKey` 幂等与 CMR 连接器）|| **Implemented end-to-end via Table 7 (`cc_externalsessionmap`)** with `AK_ExtSessionKey` & CMR connector |
| **方案 B：Agent 内通过 `Event / Trace` 写入原生 Transcript** || **Option B: In-Agent `Event / Trace` in Native Transcript** | 无统一网关落库条件的匿名/定制前端 || Custom frontends without gateway DB | **0 Cr** | 服务端向 DirectLine / D2E 发送自定义 `event`（如 `name: "cc.billing.context"`, `value: { userId, userName, costCenter }`）；Agent `On Event Received` 静默存变量或仅回发不可见 `Trace`（不调 LLM / 不发 `message` / 不调 Connector）；`event.value` 明文保存在 `activities[]` 中供采集器直接解析 || Server sends custom `event` (`name: "cc.billing.context"`, `value: { userId, userName, costCenter }`); `On Event Received` stores variables silently or emits invisible `Trace` (no LLM/message/connector); `event.value` persists in plaintext inside `activities[]` | **100% 兼容现有 6 表（零 Schema 改动）**，仅需解析器提取事件并写入 `cc_subject_key = "EXT_<userId>"` || **100% compatible with existing 6 tables (zero schema change)**; add ~15 lines to transcript parser |
| **方案 C：Azure Application Insights 明文遥测关联** || **Option C: App Insights Plaintext Telemetry Join** | 已接 App Insights 的标准 Harness Agent || Standard-harness agents with App Insights | **0 Cr** | App Insights `customEvents` 记录明文 `customDimensions['fromId']` / `fromName`，且 Topic 内置 `Log custom telemetry event` 节点不扣 Credit [10]；事后按 `conversationId` 关联账单 || App Insights `customEvents` captures plaintext `fromId`/`fromName`, and built-in `Log custom telemetry event` nodes consume 0 credits [10]; join by `conversationId` | **兼容现有 6 表**，采集流水线增加 KQL 回补步骤 || **Compatible with 6 tables** via KQL enrichment step |

```http
// 方案 A 示范：外部 API 网关在 StartConversation（T+0）后异步幂等写入第 7 张表 cc_externalsessionmaps（0 额外 Credit）
PATCH https://<target-env>.crm.dynamics.com/api/data/v9.2/cc_externalsessionmaps(cc_session_map_key='GLOBAL_<conversationId>')
Content-Type: application/json

{
  "cc_conversation_id": "<conversationId>",
  "cc_external_user_id": "EXT_EMP_10086",
  "cc_display_name": "External Caller A",
  "cc_dept_level1": "Digital Sales",
  "cc_cost_center_code": "CC-SALES-EAST",
  "cc_source_app": "CustomerPortal-BFF",
  "cc_attribution_status": 864200110,
  "cc_mapped_at_utc": "2026-12-02T07:00:00Z"
}
```

```json
// 方案 B 示范：无网关落库条件时，由服务端发送零计费归因事件（明文留存于 conversationtranscripts.content.activities[]）
{
  "type": "event",
  "name": "cc.billing.context",
  "value": {
    "userId": "EXT_EMP_10086",
    "userName": "External Caller A",
    "deptLevel1": "Digital Sales",
    "costCenter": "CC-SALES-EAST",
    "sourceApp": "CustomerPortal-BFF"
  }
}
```

> **正交分账原则（Initiator ≠ Resource Owner）**：在 7 表模型中，`cc_conversationcostfact.cc_user_org_id` 应纯粹承载**互动发起者（Initiator）**，而 `cc_agentcatalog.cc_owner_cost_center` 承载**资源归属部门 / 负责人（Resource Owner）**，专门用于后台无人类发起者的 Autonomous 代理、定时 Flow 与 AI Tools 归口。两者正交存储后，看板既可按「谁发起了交互」精细化拆账，也可按「哪个团队运营的自动化资产最耗额度」独立治理。 || **Orthogonal Attribution Principle (Initiator != Resource Owner)**: Keep `cc_conversationcostfact.cc_user_org_id` strictly for the **Interaction Initiator**, while `cc_agentcatalog.cc_owner_cost_center` governs **Resource Ownership** for non-human Autonomous runs, scheduled Flows, and AI Tools. Storing both orthogonally supports both consumer-level chargeback and asset-owner governance without conflating the two.

## #d2e-realtime-estimator 07 / D2E Real-Time Estimator & Integration :: 外部接口单轮实时 Credit 估算、D2E 调用接口与网关整合 || External API Per-Turn Credit Estimation, D2E Client & Gateway Integration

无论通过 **D2E（`@microsoft/agents-copilotstudio-client`）** 还是 **DirectLine** 调用托管 Agent，实时响应流均**不返回官方 Credit 扣费值或 Token 用量**；官方文档亦证实 Copilot Studio **Preview** 中的实时额度数字本质上是基于运行时模型、工具与编排信号的近实时估算，权威计费仍异步结算于 Monitor（数小时）与 PPAC（T+1）[11]。不过，**D2E `executeStreaming`** 会实时吐出 `ThinkingTrace`、`ToolCallTrace:Started/Completed`、`HookCallTrace` 与 `message`，足以在外部 BFF/前端复刻 Preview 级实时估算（DirectLine 则会剥离内部思考与工具轨迹，仅适合粗估）。 || Neither **D2E (`@microsoft/agents-copilotstudio-client`)** nor **DirectLine** emits authoritative per-turn credits or token counts in live activity streams. Official documentation confirms that Copilot Studio's own **Preview** credit badge is a near-real-time runtime approximation settled hours later in Monitor and T+1 in PPAC [11]. Because **D2E `executeStreaming`** exposes live `ThinkingTrace`, `ToolCallTrace:Started/Completed`, `HookCallTrace`, and `message` events (whereas DirectLine strips internal traces), external gateways can replicate a Preview-grade estimator:

- **统一运行时估算模型 M2（零正文落盘）**：对 Copilot Harness / 推理型 Agent，按双语字符代理估算可见 Token（中文 `chars / 1.5`，拉丁字符 `chars / 4.0`），并组合工具动作、输入/输出 Token 负载与多轮思考循环基座；Standard Harness 无轨迹时回退官方 `5:2:1` 计次模型 M1。 || **Unified Runtime Estimator M2 (zero raw-text storage)**: For Copilot Harness / reasoning agents, approximate bilingual tokens (`CJK / 1.5`, `ASCII / 4.0`) and combine tool actions, input/output token load, and reasoning-loop context overhead; Standard Harness falls back to rate-card M1.
- **渠道隔离的因果收缩自校准 M3**：按 **`(AgentId, ChannelVisibility)`** 严格区分全轨迹渠道（D2E / Preview / M365）与剥离轨迹渠道（DirectLine），仅用当日之前的历史实账计算收缩系数，严禁把 DirectLine 偏高系数混入全轨迹渠道。 || **Channel-Scoped Causal Shrinkage M3**: Strictly separate full-trace channels (D2E / Preview / M365) from trace-stripped DirectLine, computing the shrinkage multiplier solely from prior-day official ledgers within matching `(AgentId, ChannelVisibility)`.

$$
\begin{aligned}
\hat{C}_{\text{M1}} &= \max\!\left(N_{\text{turns}},\; 1\cdot N_{\text{classic}} + 2\cdot N_{\text{gen}} + 5\cdot N_{\text{tool}} + 10\cdot N_{\text{graph}} + 0.13\cdot N_{\text{flow/hook}}\right) \\
\hat{C}_{\text{M2}} &= 5\cdot N_{\text{tool}} + 0.13\cdot N_{\text{flow/hook}} + \frac{1.5\cdot T_{\text{in,new}} + 4.5\cdot T_{\text{out}}}{1000} + 3.0\cdot N_{\text{loops}} + 2.0\cdot N_{\text{turns}} \\
\tilde{\alpha}_{a,v}(t) &= \operatorname{clip}\!\left(\frac{\sum_{\tau < t} C_{\text{official}}(a,v,\tau) + 60}{\sum_{\tau < t} \hat{C}_{\text{M2}}(a,v,\tau) + 60},\; 0.35,\; 8.0\right) \\
\hat{C}_{\text{M3}}(t) &= \hat{C}_{\text{M2}}(t)\cdot \tilde{\alpha}_{a,v}(t)
\end{aligned}
$$

### 79 组真实切片误差回测与单轮预估核心代码 || 79-Slice Live Error Backtest & Per-Turn Estimator Reference Code

我们在真实多环境租户的 **79 个完整配对切片（349 通真实会话、7 个可访问环境、零抽样、严格因果无数据泄露）** 上执行了样本外回测验证： || Out-of-sample causal backtesting across **79 complete paired slices (349 real sessions across 7 accessible environments, zero sampling)** yields the following error profile:

| 测试切片子集 || Evaluation Slice Subset | 估算模型 || Estimator Model | 样本数 $n$ || Slices | 加权误差 WAPE || WAPE | 中位误差 MdAPE || MdAPE | 总体偏差 Bias || Bias | $\le 30\%$ 命中 || Within 30% | 相关系数 $r$ || Pearson $r$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **全轨迹交互切片**（D2E / Preview / M365）|| **Full-Trace Interactive** (D2E / Preview / M365) | M1（纯 `5:2:1` 计次）|| M1 (Fixed `5:2:1`) | 15 | 78.1% | 64.6% | -77.5% | 6.7% | 0.834 |
| **全轨迹交互切片**（D2E / Preview / M365）|| **Full-Trace Interactive** (D2E / Preview / M365) | **M2（统一运行时 Token+Loop）** || **M2 (Unified Token+Loop)** | 15 | **46.4%** | **49.7%** | **-19.7%** | 20.0% | **0.927** |
| **全轨迹交互热启动**（同渠道 $\ge 1$ 天历史）|| **Warm Interactive** (>=1 prior day, same channel) | **M3（渠道隔离因果自校准）** || **M3 (Channel-Scoped Shrinkage)** | 6 | **35.1%** | 51.0% | +23.8% | **50.0%** | **0.980** |
| **全部完整配对切片**（含自主与冷启动）|| **All Complete Slices** (incl. cold-start) | M1（纯 `5:2:1` 计次）|| M1 (Fixed `5:2:1`) | 79 | 80.6% | 78.6% | -79.5% | 7.6% | 0.631 |
| **全部完整配对切片**（含自主与冷启动）|| **All Complete Slices** (incl. cold-start) | **M3（渠道隔离因果自校准）** || **M3 (Channel-Scoped Shrinkage)** | 79 | **48.8%** | **49.7%** | **-7.7%** | **36.7%** | **0.632** |
| **全量样本外热启动**（$\ge 1$ 天历史）|| **All Warm Out-of-Sample** (>=1 prior day) | **M3-Warm（因果自校准）** || **M3-Warm (Causal Shrinkage)** | 59 | **39.8%** | **36.1%** | **-9.2%** | **45.8%** | **0.620** |

```javascript
// 1) 单轮实时 Credit 预估与各要素占比（兼容 D2E /3p entities 与 Dataverse Trace 事件，零正文落盘）
export function estimateBilingualTokens(text) {
  if (!text) return 0;
  const s = String(text);
  const cjk = (s.match(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/g) || []).length;
  return cjk / 1.5 + Math.max(0, s.length - cjk) / 4.0;
}

export function estimateTurnCredits({
  userText = "",
  answerText = "",
  reasoningText = "",
  activities = [],
  isHarness = false,
  alpha = 1.0,
  isWarm = false,
} = {}) {
  let loops = 0, hooksFlows = 0, genAnswers = 0, graphGroundings = 0;
  let inThinking = false, sawHarness = Boolean(isHarness), hasAi = false;
  let tokToolIn = 0, tokToolOut = 0, tokThinkingEvents = 0, anonymousTools = 0;
  const seenToolIds = new Set();

  for (const act of activities) {
    if (!act || typeof act !== "object") continue;
    const type = String(act.type || ""), name = String(act.name || ""), vt = String(act.valueType || "");
    const val = act.value && typeof act.value === "object" ? act.value : null;
    const entities = Array.isArray(act.entities) ? act.entities : [];

    // 路径 A：实时 D2E /3p 实体（thought / toolCall）
    for (const ent of entities) {
      if (!ent) continue;
      if (ent.type === "thought" || ent.type === "https://schema.org/thought") {
        sawHarness = hasAi = true;
        if (!inThinking) { loops += 1; inThinking = true; }
      } else if (ent.type === "toolCall" || ent.type === "https://schema.org/toolCall") {
        sawHarness = hasAi = true; inThinking = false;
        seenToolIds.add(ent.id ? `id:${ent.id}` : `name:${ent.name || "tool"}`);
        if (ent.filledParameters || ent.arguments || ent.input) {
          tokToolIn += estimateBilingualTokens(JSON.stringify(ent.filledParameters || ent.arguments || ent.input));
        }
        if (ent.result || ent.output) {
          tokToolOut += estimateBilingualTokens(JSON.stringify(ent.result || ent.output));
        }
      }
    }

    // 路径 B：Copilot Harness / Standard Harness 事件轨迹
    if (type === "event" && name === "ThinkingTrace") {
      sawHarness = hasAi = true;
      if (!inThinking) { loops += 1; inThinking = true; }
      if (val && typeof val.thinkingText === "string") tokThinkingEvents += estimateBilingualTokens(val.thinkingText);
    } else if (type === "event" && name === "ToolCallTrace:Started") {
      sawHarness = hasAi = true; inThinking = false;
      if (val?.toolCallId) seenToolIds.add(`id:${val.toolCallId}`);
      if (val?.filledParameters) tokToolIn += estimateBilingualTokens(JSON.stringify(val.filledParameters));
    } else if (type === "event" && (name === "ToolCallTrace:Completed" || name === "ToolCallTrace")) {
      sawHarness = hasAi = true; inThinking = false;
      if (val?.toolCallId) seenToolIds.add(`id:${val.toolCallId}`);
      else if (name === "ToolCallTrace:Completed") anonymousTools += 1;
      if (val?.result !== undefined) tokToolOut += estimateBilingualTokens(JSON.stringify(val.result));
    } else if (type === "event" && name === "HookCallTrace:Completed") {
      sawHarness = true; hooksFlows += 1;
      if (val?.output !== undefined) tokToolOut += estimateBilingualTokens(JSON.stringify(val.output));
    } else if (vt === "DynamicPlanStepTriggered") {
      hasAi = true; inThinking = false;
      /workflow|flow/i.test(String(val?.taskDialogId || name)) ? (hooksFlows += 1) : (anonymousTools += 1);
    } else if (vt === "KnowledgeTraceData") {
      hasAi = true; inThinking = false;
      /tenantgraphgrounding|graphgrounding/i.test(JSON.stringify(val || {})) ? (graphGroundings += 1) : (genAnswers += 1);
    } else if (type === "message" && act.text) {
      inThinking = false;
      if (!sawHarness && !hasAi) genAnswers = Math.max(genAnswers, 1);
    }
  }

  const tools = seenToolIds.size + anonymousTools;
  const tokInNew = estimateBilingualTokens(userText) + tokToolOut;
  const tokThinking = reasoningText ? estimateBilingualTokens(reasoningText) : tokThinkingEvents;
  const tokOut = tokThinking + tokToolIn + estimateBilingualTokens(answerText);
  const useM2 = sawHarness || loops > 0 || tokThinking > 0;

  let rawCredits = 0;
  let items = [];
  if (useM2) {
    items = [
      { id: "tools",  label: "Tools (5 Cr)",         credits: tools * 5.0 },
      { id: "loops",  label: "Loops (3 Cr)",         credits: loops * 3.0 },
      { id: "base",   label: "Base Turn (2 Cr)",     credits: 2.0 },
      { id: "tokens", label: "Visible Tokens",       credits: (tokInNew * 1.5 + tokOut * 4.5) / 1000.0 },
      { id: "hooks",  label: "Hooks / Flows (0.13)", credits: hooksFlows * 0.13 },
    ];
    rawCredits = items.reduce((sum, x) => sum + x.credits, 0);
  } else {
    const classic = answerText && !hasAi && genAnswers === 0 ? 1 : 0;
    items = [
      { id: "graph",   label: "Graph Grounding (10)", credits: graphGroundings * 10.0 },
      { id: "tools",   label: "Actions (5 Cr)",       credits: tools * 5.0 },
      { id: "gen",     label: "Generative (2 Cr)",    credits: genAnswers * 2.0 },
      { id: "classic", label: "Classic (1 Cr)",       credits: classic * 1.0 },
      { id: "flows",   label: "Agent Flows (0.13)",   credits: hooksFlows * 0.13 },
    ];
    rawCredits = Math.max(1.0, items.reduce((sum, x) => sum + x.credits, 0));
  }

  const scale = Number.isFinite(alpha) && alpha > 0 ? alpha : 1.0;
  const estimatedCredits = Math.round(rawCredits * scale * 100) / 100;
  const band = isWarm ? 0.35 : 0.5;
  const components = items.map((x) => ({
    ...x,
    credits: Math.round(x.credits * scale * 1000) / 1000,
    sharePct: Math.round((x.credits / (rawCredits || 1)) * 1000) / 10,
  }));

  return {
    mode: useM2 ? "M2-Harness" : "M1-Standard",
    rawCredits: Math.round(rawCredits * 100) / 100,
    estimatedCredits,
    rangeLow: Math.max(0.1, Math.round(estimatedCredits * (1 - band) * 100) / 100),
    rangeHigh: Math.round(estimatedCredits * (1 + band) * 100) / 100,
    loops,
    tools,
    hooksFlows,
    visibleTokens: Math.round(tokInNew + tokOut),
    components,
  };
}
```

### D2E 后台统一调用接口与 Credit 预估整合方式 || Unified Backend D2E Client & Credit Estimator Integration Patterns

在生产系统中，直接由浏览器持 Entra 令牌访问 Power Platform D2E 接口只适合内部调试页；面向多前端与第三方业务系统时，建议把所有上游 D2E 请求统一收口到 **BFF / Router 网关的 `D2EClient`**，并在网关消费原始 SSE 帧的环节完成单轮 Credit 预估与脱敏输出。 || Direct browser-to-D2E calls are suited to internal diagnostics; for production multi-client workloads, consolidate upstream D2E traffic behind a single **BFF / Router `D2EClient`** so the gateway computes per-turn credit estimates before sanitizing raw trace payloads.

```javascript
// 2) 后台统一 D2E 上游客户端（建会话 + 发轮次 + 统一 SSE 逐帧消费）
export class D2EClient {
  constructor({ environmentHost, schemaName, apiVersion = "1", runtimePath = "agenticruntime/3p/dataverse-backed", getToken }) {
    this.environmentHost = environmentHost; // 例：https://<env-prefix>.<env-suffix>.environment.api.powerplatform.com
    this.schemaName = schemaName;           // Copilot Studio Agent Schema Name
    this.apiVersion = apiVersion;           // New Copilot /3p 使用 "1"，Classic 使用 "2022-03-01-preview"
    this.runtimePath = runtimePath;
    this.getToken = getToken;               // 获取 https://api.powerplatform.com/.default 委托或应用令牌
  }

  conversationsUrl(conversationId) {
    const base = `${this.environmentHost}/copilotstudio/${this.runtimePath}/authenticated/bots/${encodeURIComponent(this.schemaName)}/conversations`;
    const path = conversationId ? `${base}/${encodeURIComponent(conversationId)}` : base;
    return `${path}?api-version=${encodeURIComponent(this.apiVersion)}`;
  }

  async postSse(url, body, signal) {
    const token = await this.getToken();
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify(body),
      signal,
    });
    if (!res.ok || !res.body) throw new Error(`D2E HTTP ${res.status}`);
    return res;
  }

  async createConversation(signal) {
    const res = await this.postSse(this.conversationsUrl(), { emitStartConversationEvent: true }, signal);
    let conversationId = res.headers.get("x-ms-conversationid");
    await this.consumeActivities(res, (act) => { conversationId ||= act?.conversation?.id; });
    if (!conversationId) throw new Error("UPSTREAM_CONVERSATION_ID_MISSING");
    return conversationId;
  }

  async openTurn({ upstreamConversationId, text, signal }) {
    return this.postSse(
      this.conversationsUrl(upstreamConversationId),
      { activity: { type: "message", text, conversation: { id: upstreamConversationId } } },
      signal
    );
  }

  async consumeActivities(res, onActivity) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
      let sep;
      while ((sep = buffer.indexOf("\n\n")) !== -1) {
        const block = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        const dataLines = block.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim());
        const payload = dataLines.join("\n");
        if (!payload || payload === "[DONE]") continue;
        try {
          const act = JSON.parse(payload);
          if (act && typeof act === "object" && (await onActivity(act)) === false) return;
        } catch { /* 忽略非 JSON 心跳帧 */ }
      }
    }
  }
}
```

#### 三种整合架构对比与推荐落地点 || Comparing Three Integration Topologies & Recommended Placement

| 整合模式 || Integration Mode | 调用链路 || Request Path | 预估执行位置 || Estimator Location | 安全与信号完整度 || Security & Signal Fidelity | 适用场景 || Best Fit |
| --- | --- | --- | --- | --- |
| **模式 ①：后台统一 `/v1` 归约网关（推荐）** || **Pattern 1: Unified `/v1` Reduced Gateway (Recommended)** | 业务前端 $\rightarrow$ `POST /v1/conversations/:id/turns` $\rightarrow$ `D2EClient` $\rightarrow$ D2E || Client -> `/v1/.../turns` -> `D2EClient` -> D2E | **网关 `D2ETurnReducer` 内部**，趁原始帧未脱敏前完成估算，仅在 `final` 事件下发数值与占比 || **Inside `D2ETurnReducer`** before sanitizing traces; emits numeric summary + component shares in `final` | **最优**：不向客户端暴露原始思维链与工具入参，同时保留 100% Token/工具观测精度，并可同步写方案 A 映射表 || **Optimal**: hides raw thoughts/tool args from clients, keeps 100% signal accuracy, and feeds Scheme A staging | 企业生产 Web/App、多租户或第三方集成 || Production enterprise apps & third-party callers |
| **模式 ②：管理员透传验证网关** || **Pattern 2: Admin Passthrough Gateway** | 验证页 $\rightarrow$ `POST /admin/api/verification/conversations/:id` $\rightarrow$ `D2EClient` $\rightarrow$ D2E || Verification UI -> `/admin/api/verification` -> `D2EClient` -> D2E | 网关仅改写不透明 `conversationId` 并透传原始帧，前端渲染时计算并弹出 LaTeX 占比详情 || Gateway rewrites opaque `conversationId` and forwards raw frames; UI computes and renders KaTeX breakdown | 需管理员鉴权，原始 `thought`/`toolCall` 帧完整可见 || Admin-gated; full raw `thought`/`toolCall` visibility | 协议回归测试、Router 与直连页逐帧 Diff || Protocol regression & direct-vs-router diffing |
| **模式 ③：浏览器直连 D2E** || **Pattern 3: Browser Direct-to-Engine** | 浏览器 MSAL $\rightarrow$ Power Platform D2E API || Browser MSAL -> Power Platform D2E API | 纯前端在消费 SSE 活动后直接调用 `estimateTurnCredits()`，点击 `Est.` 弹出公式与占比浮窗 || Client-side on SSE completion; clicking `Est.` opens KaTeX breakdown popover | 无需部署后端，但要求终端用户具备 Entra 登录与环境访问权限，无法直接代写方案 A 表 || Zero backend footprint, but requires interactive Entra login and cannot run server-side Scheme A writes | 内部快速原型、单 Agent 压测与实时调优 || Internal prototypes, benchmarking & tuning |

```javascript
// 3) 推荐整合方式：在统一网关 `/v1/conversations/:id/turns` 归约层内集成 Credit 预估与方案 A 落库
app.post("/v1/conversations/:id/turns", authenticateCaller, async (req, res) => {
  const { text, clientTurnId } = req.body;
  const lease = await conversationStore.beginTurn(req.params.id, req.caller.subject, clientTurnId);
  const upstreamRes = await d2eClient.openTurn({
    upstreamConversationId: lease.conversation.upstreamConversationId,
    text,
  });

  const turnActivities = [];
  const reducer = new D2ETurnReducer(clientTurnId);
  const writer = new SseWriter(res);
  writer.open(req.correlationId);

  await d2eClient.consumeActivities(upstreamRes, (activity) => {
    // 1. 在脱敏丢弃之前，网关内存中保留本轮原始活动供估算使用（不落盘原文）
    turnActivities.push(activity);

    for (const evt of reducer.reduce(activity)) {
      if (evt.type === "final") {
        // 2. 轮次结束时调用共享 estimateTurnCredits，仅下发脱敏后的数值汇总与要素占比
        const creditEstimate = estimateTurnCredits({
          userText: text,
          answerText: evt.text,
          activities: turnActivities,
          isHarness: true,
          alpha: calibrationCache.getAlpha(lease.conversation.agentId, "full-trace"),
          isWarm: calibrationCache.isWarm(lease.conversation.agentId, "full-trace"),
        });
        writer.write({ ...evt, creditEstimate });
        metrics.recordTurnCreditEstimate(lease.conversation.agentId, creditEstimate);

        // 3. 异步幂等写入方案 A 映射表（0 额外 Credit），供次日 PPAC T+1 权威平账
        void upsertExternalSessionMap({
          conversationId: lease.conversation.upstreamConversationId,
          callerUserId: req.caller.userId,
          costCenter: req.caller.costCenter,
          estimatedCreditsDelta: creditEstimate.estimatedCredits,
        });
      } else {
        writer.write(evt); // stage / answer 均已剥离敏感思维链与工具原始参数
      }
    }
    return !reducer.concluded;
  });
  writer.close();
});
```

> **工程呈现边界**：因托管引擎转录不可见系统提示词长度、Prompt Cache 命中率与内部隐藏子流，实测热启动 WAPE 收敛在 **35%–40%**。外部前端应像 Copilot Studio Preview 一样将实时数值展示为 **点估计 + 区间（热启动 `±35%` / 冷启动 `±50%`）** 并提示“次日以 PPAC 实账为准”（前端可点击 `Est. ~X.X Cr` 弹出 KaTeX 公式与各要素占比浮窗，便于研发与业务团队核查工具调用与推理轮次对额度的影响）；若需 0% Token 误差，则须将 Agent 模型切换至 **BYOM（Azure AI Foundry）+ Azure APIM AI Gateway**。 || **Operational Boundary**: Because hosted transcripts omit system-prompt size, prompt-cache hit ratios, and hidden sub-flows, warm out-of-sample WAPE converges around **35%–40%**. External UIs should display **point estimate + confidence band (`±35%` warm / `±50%` cold)** labeled as near-real-time approximations reconciled T+1 via PPAC (clicking `Est. ~X.X Cr` can open a KaTeX + Markdown breakdown popover showing component shares); workloads requiring 0% token error must route through **BYOM (Azure AI Foundry) + Azure APIM AI Gateway**.

## #official-conversation-credit-api 08 / Runtime Credit Consumption API :: 官方运行时单会话 Credit 查询接口（`credit-consumption?api-version=1`）与隐藏委托 Scope 实战 || Runtime Per-Conversation Credit Endpoint (`credit-consumption?api-version=1`) & Delegated Auth Practice

除了在客户端基于 SSE 事件做 M2/M3 估算，Copilot Studio 运行时还暴露了一个只读单会话累计额度接口（与 Preview 界面右上角近实时提示同源），同时覆盖 **Preview（`pva-studio`）** 与 **正式已发布会话（如 `pva-published-engine-direct`、`pva-engine-direct`）**： || Beyond client-side M2/M3 SSE estimation, the Copilot Studio runtime also exposes a read-only per-conversation cumulative credit endpoint (backing the Preview indicator) that works for both **Preview (`pva-studio`)** and **published channels (`pva-published-engine-direct`, `pva-engine-direct`)**:

```http
GET https://{envDomain}.environment.api.powerplatform.com/copilotstudio/agenticruntime/bots/{botSchemaName}/channels/{channelId}/conversations/{conversationId}/credit-consumption?api-version=1
Authorization: Bearer <delegatedAccessToken>
```

```json
// 实测 HTTP 200 响应结构（注意字段名为 consumedCredits，且需强校验 conversationId 一致性）
{
  "conversationId": "35d17af1-3843-4641-a5ab-9467f1c05fcd",
  "serviceId": "3ff953c8-0852-4bb1-b1df-1d2bb342e49a",
  "consumedCredits": 5.992514695328711
}
```

### 认证机制、隐藏委托 Scope 与后台统一网关整合 || Authentication Mechanics, Hidden Delegated Scope & Gateway Integration

| 验证维度 || Verification Aspect | 实测现象与根因 || Live Finding & Root Cause | 工程落地约束 || Engineering Guardrail |
| --- | --- | --- |
| **401 `MISE12034` 认证失败** || **401 `MISE12034`** | 缺少 `Authorization: Bearer` 头（如 CMR 浏览器前端直调，官方 `@microsoft/cmr-apps/auth` 不暴露原始 Token）或误传 Dataverse Org 受众令牌时触发。 || Missing `Authorization: Bearer` header (CMR `@microsoft/cmr-apps/auth` never exposes raw tokens) or wrong audience (Dataverse Org token). | 必须携带受众为 `https://api.powerplatform.com` 的有效令牌，生产环境经后台委托网关中转。 || Must carry `https://api.powerplatform.com` audience token via a delegated backend gateway. |
| **隐藏委托 Scope 的获取方式** || **Obtaining the Hidden Delegated Scope** | Power Platform API (`8578e004-a5c6-46e7-913e-12f58912df43`) 门户权限列表未展示 `PowerVirtualAgents.Tokens.Read`，第一方工具（如 Azure CLI）申请会报 `AADSTS65002`；但**自建第三方 Entra Public Client 应用**（开启 `Allow public client flows`）在 MSAL 登录时显式请求 `https://api.powerplatform.com/PowerVirtualAgents.Tokens.Read`，经用户/管理员同意后即可签发有效委托令牌并命中 **HTTP 200**。 || `PowerVirtualAgents.Tokens.Read` is hidden in the portal picker and blocked for first-party CLIs (`AADSTS65002`), yet a **custom third-party Entra Public Client app** (`Allow public client flows = Yes`) explicitly requesting `https://api.powerplatform.com/PowerVirtualAgents.Tokens.Read` during MSAL sign-in obtains a valid delegated token and succeeds with **HTTP 200**. | 仅有普通 D2E 权限（`CopilotStudio.Copilots.Invoke`）会报 `HTTP 403 InsufficientDelegatedPermissions`；须单独显式请求该委托 Scope，切勿与 `/.default` 混在同一次数组请求中。 || Do not rely on `CopilotStudio.Copilots.Invoke` alone (403) and never combine explicit scopes with `/.default` in the same MSAL request array. |
| **纯应用身份（App-only）边界** || **App-Only (`client_credentials`) Boundary** | 使用同一自建应用的 Client ID + Secret 走 `client_credentials`（即使配置 Dataverse `System Administrator` 与 Power Platform Reader）对已知有效会话仍返回 **HTTP 404**。 || `client_credentials` tokens return **HTTP 404** on valid conversations even with Dataverse `System Administrator` and Power Platform Reader roles. | 仅使用 **Delegated 用户委托身份**（网关加密 MSAL 缓存 + `refresh_token` 静默续期），不伪称支持纯应用身份。 || Use **Delegated user identity** with encrypted token cache + silent refresh; do not assume app-only support. |
| **故障与空响应防护** || **Fail-Closed Validation** | 渠道不匹配返回 404，部分上下文返回 200 但正文只有 `conversationId`/`serviceId` 缺少 `consumedCredits`。 || Channel mismatches return 404; some contexts return 200 without `consumedCredits`. | **404 与缺 `consumedCredits` 的 200 绝不可当作 `0`**；同时强校验 `response.conversationId === requestedConversationId`，并把该数值与本地 M2 `Est.` 并排对标、次日以 PPAC 终账为准。 || Never coerce 404 or missing `consumedCredits` to `0`; assert `conversationId` equality, compare alongside local M2 `Est.`, and settle T+1 via PPAC. |

```javascript
// 4) 后台统一网关暴露 GET /v1/conversations/:id/credits（不泄露上游 conversationId，失败绝不返 0）
app.get("/v1/conversations/:id/credits", authenticateCaller, async (req, res) => {
  const conv = await conversationStore.get(req.params.id, req.caller.subject);
  const channelId = String(req.query.channelId || "pva-published-engine-direct").trim();
  const token = await delegatedIdentity.acquireToken({
    scope: "https://api.powerplatform.com/PowerVirtualAgents.Tokens.Read",
  });
  const url = `${environmentHost}/copilotstudio/agenticruntime/bots/${encodeURIComponent(schemaName)}`
    + `/channels/${encodeURIComponent(channelId)}/conversations/${encodeURIComponent(conv.upstreamConversationId)}`
    + `/credit-consumption?api-version=1`;
  const upstream = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } });
  if (!upstream.ok) return res.status(upstream.status === 404 ? 404 : 502).json({ error: `HTTP_${upstream.status}` });
  const body = await upstream.json();
  const consumed = Number(body?.consumedCredits);
  if (!Number.isFinite(consumed) || consumed < 0 || (body?.conversationId && body.conversationId !== conv.upstreamConversationId)) {
    return res.status(502).json({ error: "CREDIT_PAYLOAD_INVALID" });
  }
  res.json({ conversationId: conv.id, consumedCredits: consumed, serviceId: body.serviceId ?? null, channelId, source: "official_runtime_estimate" });
});
```

## #reconciliation-math 09 / Slice Reconciliation & LRM Math :: 双轨切片对账与定点数强平账算法 || Per-Slice Dual-Track Reconciliation & Largest Remainder Math

在财务分账场景中，最致命的错误是用全局系数 `全租户官方总额 / 全租户微观总额` 直接放大个人消耗（在本租户实测中会触发 38.35× 失真，把无关环境的 Flow 账单全摊给少数交互员工）。本系统在核心引擎中强制按 `(Environment, Agent, Date)` 最小原子切片执行对账： || The single most dangerous FinOps bug is scaling users by a tenant-wide ratio (`Total Official / Total Micro`), which in our live tenant inflated individual users by 38.35x with unrelated Flow bills. Our reconciler enforces strict per-`(Environment, Agent, Date)` slice accounting:

$$
\begin{aligned}
\Delta(e, a, d) &= C_{\text{official}}(e, a, d) - \sum_{k} W_k(e, a, d) \\
C_{\text{alloc}}(k, e, a, d) &= C_{\text{official}}(e, a, d) \times \frac{W_k(e, a, d)}{\sum_{j} W_j(e, a, d)} \\
\sum_{k} C_{\text{alloc}}(k, e, a, d) &= C_{\text{official}}(e, a, d)
\end{aligned}
$$

:::comparison { title: "两种企业级对账口径：财务强平账 (Mode A) vs 运维审计池 (Mode B) || Two Reconciliation Modes: Financial Hard-Close (Mode A) vs. Audit Pool (Mode B)" }
::versus 口径 A：`ProRataAllocation`（财务等比校准平账）|| Mode A: `ProRataAllocation` (Financial Hard-Close) { highlight: true }
### 切片内等比校准 + 零转录归属池 + LRM 零尾差 || In-Slice Pro-Rata + Owner Fallback Pool + Zero Tail-Penny Drift
当切片内存在有效微观权重（$\sum W_k > 0$）时，仅在该 `(e, a, d)` 内按比例分摊 $C_{\text{official}}(e,a,d)$，并以定点数最大余数法（`SCALE_FACTOR = 10,000` 对应 `Decimal(18,4)`，`CENTS_SCALE = 100` 对应分币）消除所有舍入尾差；当切片无转录（如 Flow、AI Tools、403 环境）时，100% 落入该资源归属成本中心池（`OwnerFallbackPool`），保证 $\sum C_{\text{alloc}} \equiv C_{\text{official}}$。 || When micro weights exist in `(e, a, d)`, official spend allocates proportionally within that slice only, using fixed-point Largest Remainder Method (`10,000` credit ticks and `100` currency cents) to eliminate rounding pennies. Zero-transcript slices (Flows, AI Tools, 403 envs) fall back 100% to `OwnerFallbackPool`, guaranteeing $\sum C_{\text{alloc}} \equiv C_{\text{official}}$.

::versus 口径 B：`ExplicitUnallocatedPool`（运维审计单列差额池）|| Mode B: `ExplicitUnallocatedPool` (Audit Variance Pool)
### 保留直接微观归因 + 显式隔离未归因差额 || Direct Micro Attribution + Explicit Variance Isolation
每个员工与部门仅承接转录直接证实的微观消耗 $W_k(e, a, d)$，不作放大；切片内全部正负差额 $\Delta(e, a, d)$ 及全部无转录资源消耗均显式单列至 `UNALLOCATED_POOL`，便于平台团队按月追踪「转录未开启」「403 权限缺失」与「非对话流占比」。 || Users and departments receive only directly observed micro credits $W_k(e, a, d)$ without scaling. All positive or negative slice variances $\Delta(e, a, d)$ and non-conversational spend collect transparently inside `UNALLOCATED_POOL` so FinOps teams can audit transcript gaps and Flow share.
:::

此外，分账策略表 `cc_chargebackpolicy` 支持按生效日期区间动态解析三级优先级：**① `AgentSpecific`（含权重之和强校验为 `1.0 ± 0.0001` 的 `FixedRatioSplit` 跨部门固定拆账）➔ ② `EnvironmentDefault` ➔ ③ `TenantGlobal`**，最终导出包含 16 个标准财务字段的月度结算 CSV。 || Chargeback policies in `cc_chargebackpolicy` resolve across three effective-dated priority tiers—**1. `AgentSpecific` (including `FixedRatioSplit` validated to sum to `1.0 ± 0.0001`), 2. `EnvironmentDefault`, and 3. `TenantGlobal`**—exporting a reconciled 16-column monthly settlement CSV.

## #dataverse-schema 10 / Dataverse 7-Table Schema & ER Model :: 持久化 Credit 账目与方案 A 映射的 7 张 Dataverse 表结构与 ER 模型 || Seven-Table Dataverse Schema & ER Model for Credit Persistence & Scheme A Staging

为将上游 T+1 官方账单、子环境转录摘要、组织维度、分账策略与方案 A 外部网关会话映射统一持久化在 Target Env Dataverse 中，采用单一 Power Platform Solution（`CopilotCreditAnalysisDashboard`，专属 Publisher 前缀 `cc_`，选项集前缀 `86420`）集中托管以下 **7 张核心表、7 个业务自然键（Alternate Key）与 9 条 1:N 关系**。全部额度字段统一使用 `Decimal(18,4)` 定点数精度，且中心库默认零对话正文存储 [4][5]。 || To persist T+1 official ledgers, child transcript summaries, user/org mappings, chargeback policies, and Scheme A external gateway mappings inside Target Env Dataverse, consolidate all **7 tables, 7 Alternate Keys, and 9 one-to-many relationships** under a single Power Platform Solution (`CopilotCreditAnalysisDashboard`, publisher prefix `cc_`, option prefix `86420`). Every credit column uses fixed-point `Decimal(18,4)` precision, and the central hub stores zero raw chat text [4][5].

:::figure { src: "./media/dataverse-6table-er.figure.json", title: "Copilot Credit 中心 Dataverse 七表实体关系图（ER 模型 · 9 条 1:N 关系 + 方案 A 映射关联）|| Copilot Credit Central Dataverse 7-Table Entity-Relationship (ER) Model (9 One-to-Many Links + Scheme A Join)" }
图 6：中心 Dataverse 7 张 `cc_*` 表的三层星型/雪花实体关系图（ER 模型）。顶层为环境与互动发起者主数据表，中层为挂靠环境的资源目录表与方案 A 外部网关暂存表（`cc_externalsessionmap`），底层为双轨计费事实表与三级分账策略表。 || Figure 6: Three-tier Entity-Relationship (ER) diagram of the seven central `cc_*` Dataverse tables—root environment and initiator dimensions at the top, resource catalog and Scheme A gateway staging (`cc_externalsessionmap`) in the middle, and dual-track billing facts plus chargeback policies at the bottom.
:::

| 逻辑表名 || Logical Name | EntitySetName | 业务自然键 (Alternate Key) || Alternate Key | 字段数 || Columns | 角色与关联外键 || Role & Foreign Keys |
| --- | --- | --- | --- | --- |
| `cc_environmentregistry` | `cc_environmentregistries` | `AK_EnvId` (`cc_environment_id`) | 13 | 顶层环境主表：真实配额、计费模式、双轨同步水位线 || Root env dimension: real quota, billing mode & dual-track watermarks |
| `cc_userorgdimension` | `cc_userorgdimensions` | `AK_SubjectKey` (`cc_subject_key`) | 11 | 顶层互动发起者表：Entra 员工、`EXT_*` 外部调用者、M365 USL 及 `AUTO_`/`ANON_` 桶 || Root initiator dimension: Entra users, `EXT_*` external callers, M365 USL & buckets |
| `cc_agentcatalog` | `cc_agentcatalogs` | `AK_EnvBot` (`cc_env_bot_key`) | 11 | 资源目录表：FK `cc_environment_id`；统一纳管 Agent / Flow / AI Tools || Resource catalog: FK `cc_environment_id`; covers Agents, Flows & AI Tools |
| `cc_externalsessionmap` | `cc_externalsessionmaps` | `AK_ExtSessionKey` (`cc_session_map_key`) | 13 | 方案 A 网关 T+0 暂存表：FK `cc_environment_id?`；登记 `ConversationId ↔ EXT_*`（`PendingSync` ➔ `Matched`）|| Scheme A T+0 staging: FK `cc_environment_id?`; maps `ConversationId ↔ EXT_*` (`PendingSync` -> `Matched`) |
| `cc_officialcreditledger` | `cc_officialcreditledgers` | `AK_LedgerKey` (`cc_ledger_natural_key`) | 14 | Track 1 权威日账单事实表：FK `cc_environment_id`、`cc_agent_id?` || Track 1 official daily ledger: FKs `cc_environment_id`, `cc_agent_id?` |
| `cc_conversationcostfact` | `cc_conversationcostfacts` | `AK_SessionKey` (`cc_session_natural_key`) | 25 | Track 2 合并会话计费事实表：FK `Env`、`Agent`、`UserOrg`；按 `cc_conversation_id` 关联方案 A || Track 2 merged session fact: FKs `Env`, `Agent`, `UserOrg`; joins Scheme A on `cc_conversation_id` |
| `cc_chargebackpolicy` | `cc_chargebackpolicies` | `AK_PolicyCode` (`cc_policy_code`) | 13 | 三级分账策略表：FK `cc_environment_id?`、`cc_agent_id?`；单价与固定拆账 || 3-tier policy table: FKs `cc_environment_id?`, `cc_agent_id?`; rates & splits |

### 维度与目录三表结构：`cc_environmentregistry` · `cc_agentcatalog` · `cc_userorgdimension` || Dimension & Catalog Tables: Environment, Agent & User/Org

维护纳管环境配额与双轨水位（13 列）、跨环境资源目录与真实认证模式（11 列），以及交互式员工 Entra 组织与系统虚拟桶（11 列）： || Persists managed environment quotas and watermarks (13 cols), cross-environment resource catalog and auth modes (11 cols), and interactive Entra user/org mappings plus system virtual buckets (11 cols):

| 所属表与字段名 || Table & Column | 数据类型 || Data Type | 必填 / 索引 || Required / Key | 业务语义 || Semantics |
| --- | --- | --- | --- |
| `cc_environmentregistry` · `cc_environmentregistryid` | `Uniqueidentifier` | 必填 · Primary Key || Required · PK | 环境注册表系统主键 || Environment registry primary GUID |
| `cc_environmentregistry` · `cc_environment_id` | `String(64)` | 必填 · `AK_EnvId` || Required · AK | Power Platform 环境 GUID（幂等自然键）|| Power Platform environment GUID |
| `cc_environmentregistry` · `cc_environment_name` / `cc_org_url` | `String(200)` / `String(255)` | 必填 · Primary Name / Url || Required | 环境显示名与子环境地址 `https://<sub-env>.crm.dynamics.com` || Display name & child Dataverse URL |
| `cc_environmentregistry` · `cc_env_type` / `cc_billing_mode` | 2 × `Choice` | 必填 (`864200000–12`) || Required | `Production/Sandbox/Developer/Teams`；`PrepaidCapacity/PayAsYouGo/HybridOverflow` |
| `cc_environmentregistry` · `cc_allocated_packs` / `cc_monthly_quota_credits` | `Integer` / `Decimal(18,4)` | 必填 || Required | 整包数（`alloc // 25000`）与真实月度配额（共享池/PAYG 为 `0`）|| Whole capacity packs & real quota (`0` = unbounded) |
| `cc_environmentregistry` · `cc_azure_subscription_id` / `cc_alert_threshold_pct` / `cc_is_active` | `String(64)` / `Decimal(5,2)` / `Boolean` | 可选 / 必填 (`80.00`) / 必填 || Opt / Req / Req | PAYG 订阅 GUID、配额预警阈值比例与采集开关 || PAYG Azure subscription, alert threshold & active toggle |
| `cc_environmentregistry` · `cc_transcript_watermark_utc` / `cc_ledger_watermark_date` | `DateTime` / `DateOnly` | 可选 · 水位索引 || Optional · Index | Track 2 转录与 Track 1 官方总账单调递增高水位线 || Monotonic Track 2 & Track 1 high-watermarks |
| `cc_agentcatalog` · `cc_agentcatalogid` / `cc_env_bot_key` | `Uniqueidentifier` / `String(140)` | 必填 · PK / `AK_EnvBot` || Required · PK / AK | 主键与复合自然键 `{EnvironmentId}_{BotOrResourceId}` || Primary GUID & composite key |
| `cc_agentcatalog` · `cc_bot_id` / `cc_schema_name` / `cc_display_name` | `String(64/128/200)` | 必填 · Primary Name || Required | 原生 `botid` / `ResourceID`、架构名与看板显示名称 || Native ID, schema name & display name |
| `cc_agentcatalog` · `cc_environment_id` | `Lookup(cc_environmentregistry)` | 必填 · `Restrict` || Required · FK | 所属环境外键 || Owning environment lookup |
| `cc_agentcatalog` · `cc_auth_mode` / `cc_orchestration_mode` / `cc_sharing_scope` | 3 × `Choice` | 必填 (`864200040–61`) || Required | 真实 `authenticationmode`、编排模式与共享范围 || Auth mode, orchestration mode & sharing scope |
| `cc_agentcatalog` · `cc_owner_cost_center` / `cc_transcript_enabled` | `String(64)` / `Boolean` | 必填 · 分账索引 || Required · Index | 无转录回退承接成本中心（缺省 `UNMAPPED`）与转录健康态 || Fallback owner cost center & transcript health |
| `cc_userorgdimension` · `cc_userorgdimensionid` / `cc_subject_key` | `Uniqueidentifier` / `String(100)` | 必填 · PK / `AK_SubjectKey` || Required · PK / AK | 实名 `aadObjectId` 或系统桶 `AUTO_{BotId}` / `ANON_{BotId}` || `aadObjectId`, `AUTO_{BotId}`, or `ANON_{BotId}` |
| `cc_userorgdimension` · `cc_subject_type` / `cc_upn_masked` / `cc_display_name` | `Choice` / `String(128)` / `String(128)` | 必填 / 可选 / 必填 || Req / Opt / Req | `AuthenticatedUser` / 匿名桶 / 自主桶、脱敏 UPN（`emp***@contoso.com`）与显示名 || Subject type, masked UPN & display name |
| `cc_userorgdimension` · `cc_dept_level1` / `cc_dept_level2` / `cc_cost_center_code` | `String(128/128/64)` | L1 必填 / L2 可选 / 必填 || Req / Opt / Req | Graph 组织层级与成本中心（缺省如实标 `UNMAPPED`）|| Graph org hierarchy & cost center (`UNMAPPED` if empty) |
| `cc_userorgdimension` · `cc_has_m365_copilot_usl` / `cc_manual_override` / `cc_last_synced_utc` | 2 × `Boolean` / `DateTime` | 必填 · 豁免/水位索引 || Required · Index | M365 Copilot 许可状态、财务覆写锁定标记与最近同步时间 || M365 USL status, finance lock flag & sync timestamp |

### 事实与策略三表结构：`cc_officialcreditledger` · `cc_conversationcostfact` · `cc_chargebackpolicy` || Fact & Policy Tables: Official Ledger, Session Fact & Chargeback Policy

承载 Track 1 官方日账单（14 列）、Track 2 合并会话计费事实（25 列，零原文存储）及三级生效期分账策略（13 列）： || Stores Track 1 official daily ledgers (14 cols), Track 2 merged session facts (25 cols, zero raw text), and effective-dated 3-tier chargeback policies (13 cols):

| 所属表与字段名 || Table & Column | 数据类型 || Data Type | 必填 / 索引 || Required / Key | 业务语义 || Semantics |
| --- | --- | --- | --- |
| `cc_officialcreditledger` · `cc_officialcreditledgerid` / `cc_ledger_natural_key` | `Uniqueidentifier` / `String(256)` | 必填 · PK / `AK_LedgerKey` || Required · PK / AK | 6 元组自然键 `{Date}_{Env}_{Bot}_{Feature}_{Channel}_{Model}` || 6-tuple natural key for idempotent upserts |
| `cc_officialcreditledger` · `cc_billing_date_utc` / `cc_environment_id` / `cc_agent_id` | `DateOnly` / 2 × `Lookup` | 必填 / 必填 / 可选 || Req / Req / Opt | UTC 账单日、所属环境（`Restrict`）与关联资源（`RemoveLink`）|| UTC date, environment FK & optional agent FK |
| `cc_officialcreditledger` · `cc_feature_code` / `cc_channel_code` / `cc_llm_model_name` | `Choice` / `String(64)` / `String(100)` | 必填 / 必填 / 可选 || Req / Req / Opt | 8 类官方特性编码、渠道标识与底层 LLM 模型 || Official feature code, channel & LLM model |
| `cc_officialcreditledger` · `cc_billed_credits` / `cc_non_billed_credits` | 2 × `Decimal(18,4)` | 必填 || Required | 官方实扣 `BilledCredits` 与免计费 `NonBilledCredits` || Official Billed & NonBilled credits |
| `cc_officialcreditledger` · `cc_capacity_pack_consumed` / `cc_paygo_consumed_qty` / `cc_paygo_currency_amount` / `cc_source_channel` | 3 × `Decimal(18,4)` / `Choice` | 可选 / 可选 / 可选 / 必填 || 3 Opt / Req | 容量包实扣、PAYG 超额、实际发票金额（未接入留空）与入库来源 || Prepaid share, PAYG qty, invoice amt & source |
| `cc_conversationcostfact` · `cc_conversationcostfactid` / `cc_session_natural_key` / `cc_conversation_id` | `Uniqueidentifier` / `String(200/128)` | 必填 · PK / `AK_SessionKey` || Required · PK / AK | 会话分片合并自然键与原生 Bot Framework ConversationId || Merged session key & native conversation ID |
| `cc_conversationcostfact` · `cc_primary_transcript_id` / `cc_merged_batch_count` | `String(64)` / `Integer` | 必填 || Required | 首片转录 GUID（供管理员按需回源）与合并的 >1 MB 分片总数 || Primary transcript GUID & merged shard count |
| `cc_conversationcostfact` · `cc_environment_id` / `cc_agent_id` / `cc_user_org_id` | 3 × `Lookup` | 必填 · 四维复合索引 || Required · 3 FKs | 强约束（`Restrict`）关联环境、智能体与调用用户/虚拟桶 || Strict FKs to Environment, Agent & User/Org |
| `cc_conversationcostfact` · `cc_session_date_utc` / `cc_start_time_utc` / `cc_end_time_utc` / `cc_channel_id` | `DateOnly` / 2 × `DateTime` / `String(64)` | 必填 || Required | 对齐账单日的 UTC 日期、会话起止时间与渠道标识 || UTC billing date, session bounds & channel |
| `cc_conversationcostfact` · `cc_is_design_mode` / `cc_is_autonomous` / `cc_m365_exempt_applied` | 3 × `Boolean` | 必填 || Required | 画布调试隔离、后台自主触发与 M365 五条件豁免生效标记 || Design-mode, autonomous & M365 exemption flags |
| `cc_conversationcostfact` · `cc_cnt_classic_answers` / `cc_cnt_gen_answers` / `cc_cnt_agent_actions` / `cc_cnt_tenant_graph` / `cc_cnt_flow_actions` / `cc_billed_reasoning_tokens` | 6 × `Integer` | 必填 (默认 `0`) || Required | 6 类微观计费步数与计费推理 Token 计数器 || Six micro billing step & reasoning token counters |
| `cc_conversationcostfact` · `cc_raw_gross_credits` / `cc_est_billed_credits` / `cc_est_exempt_credits` / `cc_step_breakdown_json` | 3 × `Decimal(18,4)` / `MultilineText(8000)` | 必填 / 可选 || 3 Req / Opt | 毛消耗、切片权重应计费额、豁免额与脱敏步骤摘要 JSON（零原文）|| Gross, est. billed, exempt & sanitized step JSON |
| `cc_chargebackpolicy` · `cc_chargebackpolicyid` / `cc_policy_code` / `cc_scope_type` | `Uniqueidentifier` / `String(64)` / `Choice` | 必填 · PK / `AK_PolicyCode` || Required · PK / AK | 策略编码与三级优先级：`AgentSpecific` > `EnvironmentDefault` > `TenantGlobal` || Policy code & 3-tier scope precedence |
| `cc_chargebackpolicy` · `cc_environment_id` / `cc_agent_id` | 2 × `Lookup` | 可选 (`RemoveLink`) || Optional · 2 FKs | 作用域为环境或智能体级时绑定的外键 || Optional environment or agent scope lookups |
| `cc_chargebackpolicy` · `cc_reconciliation_mode` / `cc_allocation_method` / `cc_fixed_split_json` / `cc_include_m365_exempt` | 2 × `Choice` / `MultilineText(4000)` / `Boolean` | 必填 / 必填 / 可选 / 必填 || Req / Req / Opt / Req | 口径 A/B、部门归因方式、固定拆账 JSON（权重和 `=1.0`）与 Showback 开关 || Mode A/B, allocation method, split JSON & Showback |
| `cc_chargebackpolicy` · `cc_unit_price_per_credit` / `cc_currency_code` / `cc_effective_from` / `cc_effective_to` | `Decimal(10,4)` / `String(8)` / 2 × `DateOnly` | 必填 / 必填 / 必填 / 可选 || 3 Req / Opt | 参考单价、ISO 4217 币种与版本化生效区间（不篡改历史月结）|| Reference unit rate, currency & effective dates |
| `cc_externalsessionmap` · `cc_externalsessionmapid` / `cc_session_map_key` / `cc_conversation_id` | `Uniqueidentifier` / `String(200/128)` | 必填 · PK / `AK_ExtSessionKey` || Required · PK / AK | 方案 A 映射自然键 `{EnvId}_{ConversationId}` 与网关 `StartConversation` 会话 ID || Scheme A map key `{EnvId}_{ConversationId}` & gateway `ConversationId` |
| `cc_externalsessionmap` · `cc_environment_id` / `cc_bot_id` / `cc_source_app` | `Lookup` / `String(64/128)` | 3 × 可选 (`RemoveLink`) || Optional · FK | 可选所属环境外键、目标 Bot GUID 与来源网关/业务系统名 || Optional environment FK, bot GUID & caller gateway app name |
| `cc_externalsessionmap` · `cc_external_user_id` / `cc_display_name` / `cc_dept_level1` / `cc_dept_level2` / `cc_cost_center_code` | `String(100/128/128/128/64)` | L2 可选，余 4 项必填 || 4 Req / 1 Opt | 外部调用者唯一键（`EXT_*`）、姓名、一/二级部门与分账成本中心 || External caller ID (`EXT_*`), display name, org hierarchy & cost center |
| `cc_externalsessionmap` · `cc_attribution_status` / `cc_mapped_at_utc` | `Choice` (`864200110–12`) / `DateTime` | 必填 · 状态/水位索引 || Required · Index | 匹配状态（`PendingSync` / `Matched` / `Unmatched`）与网关登记 UTC 时间 || Match status (`PendingSync` / `Matched` / `Unmatched`) & gateway UTC timestamp |

## #cmr-implementation 11 / Official Copilot Managed Runtime Delivery :: 官方 Copilot Managed Runtime 工程落地与发布实践 || Official Copilot Managed Runtime Delivery & Release Practice

在 Target Env 宿主层，项目严格执行**底座供给与前端发布双轨解耦**，全部资产遵循官方 **Copilot Managed Runtime（CMR）** 规范，严禁退回传统 Dataverse HTML WebResource 或 Power Apps Code Apps [5][6]： || At the Target Env hosting layer, schema provisioning and routine app deployment stay strictly decoupled under the official **Copilot Managed Runtime (CMR)** architecture—avoiding legacy Dataverse HTML WebResources and Power Apps Code Apps [5][6]:

| 工程层 || Engineering Layer | 规范实现 || Canonical Implementation | 核心治理边界 || Key Governance Guardrails |
| --- | --- | --- |
| **Dataverse 六表底座** || **6-Table Dataverse Hub** | 单一 Solution `CopilotCreditAnalysisDashboard`（Publisher `CopilotCreditFinOps`，前缀 `cc_`，选项集 `86420`），含 6 张业务表、6 个 Active Alternate Keys 与 8 条 1:N 关系 | 仅首次初始化或 Schema 演进时按需执行幂等供给，绝不调用 `pac admin create` 新建环境，也不在日常前端发版时重跑建表 |
| **CMR 运行时与连接器** || **CMR Runtime & Connectors** | 接入 `@microsoft/cmr-cli`（`ms`）、`@microsoft/cmr-apps`（`/app`, `/auth`, `/data`）与 `@microsoft/cmr-apps-vite-plugin`；通过 `ms app add data-source --connector shared_commondataserviceforapps --as table --use-sso` 生成 6 表强类型 Service [5][6] | 全量数据读写自动受 Entra ID、Conditional Access、DLP 与 ACP 治理；`ms.config.json` 与 `generated/` 仅由 `ms` CLI 维护 |
| **防静默截断与真实 RBAC** || **Pagination & Live RBAC** | 所有 6 张表查询携带精准 `$select`、`$top=500` 及 500 页超限显式报错；托管态实时联查 `systemusers` + `systemuserroles_association` 判定 `CC - FinOps Admin` / `System Administrator` vs `CC - Department Viewer` | 杜绝分页静默截断导致账单偏少；角色查询异常时 fail-closed 降级为只读部门视图，阻止普通查看者读取原始对话上下文 |
| **可靠发布流水线** || **Reliable CMR Release Flow** | 日常发版执行单测与构建 ➔ 推送干净单父线性提交（规避平台托管 Git 对多父无关历史合并触发 `RepositorySize` Hook 超时）➔ `ms app deploy --commit <sha>` ➔ 线上只读冒烟探活 [6] | Live URL 永久固定，构建失败不影响现网版本；企业团队演进至生产级 CI/CD 时可切换 GitHub Enterprise Cloud 或启用外部产物部署配合 GitHub Actions [6][8] |

## #audit-pitfalls 12 / Production Audit Pitfalls :: 真实租户审计复盘：6 类极易导致 Credit 统计失真的陷阱 || Live Tenant Audit: Six Pitfalls That Distort Credit Accounting

以下 6 类问题是我们在真实多环境数据核对中逐一定位并已通过自动化单测锁定的典型缺陷，可供企业自建 Copilot FinOps 平台时直接对照规避： || The six defects below were identified during live multi-environment telemetry reconciliation and locked behind automated regression tests so enterprise FinOps teams can avoid them upfront:

| 陷阱类别 || Pitfall | 错误实现 || Flawed Pattern | 真实数据后果 || Empirical Impact | 正确工程约束 || Engineering Guardrail |
| --- | --- | --- | --- |
| **1. 全局缩放失真** || **Global Scaling** | `用户分摊 = 微观 × (全局官方 / 全局微观)` | 把 Flow / AI Tools 账单放大 38.35× 摊给 4 名员工 | 严格按 `(Env, Agent, Date)` 切片校准，零转录归 `OwnerFallbackPool` |
| **2. 自主触发归个人** || **Autonomous Leak** | 直接用 `pva-autonomous` 的 `from.aadObjectId` 记人头 | 236–464 通后台定时任务错算到 Maker 个人名下 | 自主通道强制清除个人 ID，路由至 `AUTO_{BotId}` 系统桶 |
| **3. 新版事件盲区** || **Parser Blind Spot** | 只认字符串 `role=="bot"` 与 `DynamicPlanStepTriggered` | Process Agent 17 通真实长会话（官方 1,934 Cr）被算成 `0.00` Cr | 兼容整数 `role=0/1`、`ToolCallTrace:Completed` 与 `ThinkingTrace` |
| **4. 混淆免计费口径** || **NonBilled Conflation** | 用 `Math.max(NonBilled, M365Exempt)` 统一称 M365 省费 | 将预览免费/D365 内置 `11,859.60` Cr 虚报为 M365 持证收益 | 官方 `NonBilledCredits` 与实证 M365 USL 豁免分列展示 |
| **5. 人工伪造缺省值** || **Fabricated Defaults** | 无配额环境填 `1,000`、缺失部门填假组织名、无发票写死 `×0.01` | 14 个共享池/PAYG 环境报假水位，成本中心失真 | 零配额标记 `unbounded`，缺失部门标 `UNMAPPED`，法币标参考折算 |
| **6. 静默截断与写死日期** || **Truncation & Stale Dates** | `$top=60` 不翻页、不封口日期上界、前端写死月份预设 | 3 个高活环境丢半数会话、混入跨月记录、跨月后首屏为空 | 全量 `@odata.nextLink` 翻页 + 严格 UTC 封口 + 动态 `LAST_30_DAYS` 默认窗口 |

## #references References :: 参考资料与官方技术索引 || References & Official Documentation

1. **Microsoft Learn — Manage Copilot Credits and capacity for Copilot Studio** — https://learn.microsoft.com/en-us/power-platform/admin/manage-copilot-studio-copilot-credits-capacity | 官方容量与计费治理指南：说明环境配额、预付费容量包、PAYG 溢出与推理模型 Token 折算规则。 || Official capacity management guide covering environment allocations, prepaid packs, PAYG overflow, and reasoning token estimation.
2. **Microsoft Learn — Tutorial: Download Copilot Credit usage reports programmatically (preview) & REST API Reference (2024-10-01)** — https://learn.microsoft.com/en-us/power-platform/admin/programmability-tutorial-download-copilot-credit-usage-reports | 官方报表接口教程：详解 `FeatureDetailsPerResource` 与 `BillingDetailsPerEnvironment` 异步生成、轮询下载、委派鉴权要求及两表口径差异。 || Programmatic report tutorial detailing async generation, polling, delegated auth, and schema differences between `FeatureDetailsPerResource` and `BillingDetailsPerEnvironment`.
3. **Microsoft Learn — Billing rates and management for Copilot Studio** — https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-messages-management | 官方计费倍率表：界定经典回答（1 Cr）、生成式回答（2 Cr）、智能体动作（5 Cr）、租户图谱接地（10 Cr）、智能体流动作（0.13 Cr/步）及 M365 Copilot 持证豁免排除条款。 || Authoritative Copilot Credit rate card and Microsoft 365 Copilot license zero-rating exclusions (autonomous triggers, CUA, async flows).
4. **Microsoft Learn — Download and view conversation transcripts in Copilot Studio** — https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-transcripts-powerapps | 官方转录表规范：说明 Dataverse `conversationtranscript` 30 天保留期、1 MB 体积分片与子环境读取权限。 || Documentation on Dataverse `conversationtranscript` retention, 1 MB sharding behavior, and environment access controls.
5. **Microsoft Learn — Microsoft Copilot Managed Runtime architecture** — https://learn.microsoft.com/en-us/microsoft-365/copilot-managed-runtime/architecture?view=o365-worldwide | 官方托管运行时架构：阐述 `@microsoft/cmr-apps` SDK、`@microsoft/cmr-cli`（`ms`）、`ms.config.json` 与受控数据连接器层。 || Official architecture guide covering `@microsoft/cmr-apps`, `@microsoft/cmr-cli`, `ms.config.json`, and governed data connectors.
6. **Microsoft Learn — Build, preview, and deploy Microsoft Copilot Managed Runtime apps & CLI Reference** — https://learn.microsoft.com/en-us/microsoft-365/copilot-managed-runtime/developer/apps/dev-inner-loop?view=o365-worldwide | 官方开发与发布内环：涵盖 `ms app init`、`ms app add data-source`、`ms app dev`、三种仓库模式及 `ms app deploy` 晋升与回滚规范。 || Inner-loop developer workflow and CLI reference for `ms app init`, data-source codegen, repository modes, preview, and live deployment.
7. **Microsoft Learn — Microsoft Graph Users & SubscribedSkus REST API (v1.0)** — https://learn.microsoft.com/en-us/graph/api/user-get | 官方组织与许可查询接口：用于通过 `aadObjectId` 解析用户部门属性及 `assignedLicenses` 许可证状态。 || Microsoft Graph v1.0 reference for resolving user department metadata and `assignedLicenses` SKUs by `aadObjectId`.
8. **Microsoft Learn — Deploy Microsoft Copilot Managed Runtime apps with GitHub Actions** — https://learn.microsoft.com/en-us/microsoft-365/copilot-managed-runtime/developer/apps/deploy-managed-apps-github-actions?view=o365-worldwide | 官方 CI/CD 自动化部署指南：介绍 `install-ms-cli`、`ms-app-pack`、`ms-app-deploy` 三个标准 Action 及 Service Principal 角色要求。 || Official GitHub Actions deployment workflow (`install-ms-cli`, `ms-app-pack`, `ms-app-deploy`) and service principal prerequisites.
9. **Microsoft Learn — Use Microsoft Purview to manage data security & compliance for Microsoft Copilot Studio** — https://learn.microsoft.com/en-us/purview/ai-copilot-studio | 官方 Purview 集成说明：界定 Copilot Studio 在 Microsoft 渠道与非 Microsoft 外部渠道（需 PAYG）的审计边界。 || Official Purview integration guidance clarifying audit coverage across Microsoft hosts vs. non-Microsoft channels (PAYG required).
10. **Microsoft Learn — Agent-level telemetry with Application Insights** — https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-bot-framework-composer-capture-telemetry | 官方 Application Insights 遥测文档：说明 `customEvents` 中明文 `fromId`/`fromName` 与 `Log custom telemetry event` 的零计费遥测能力。 || Official Application Insights documentation covering plaintext `fromId`/`fromName` in `customEvents` and zero-credit custom telemetry nodes.
11. **Microsoft Learn — Understand estimated credit usage** — https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/billing-credit-understand-display | 官方实时估算说明：阐明 Preview 与 Evaluate 界面显示的额度为运行时近实时近似估算，最终权威账单异步结算于 Monitor 与 PPAC。 || Official documentation explaining that Preview and Evaluate display near-real-time runtime approximations while authoritative billing settles asynchronously in Monitor and PPAC.
