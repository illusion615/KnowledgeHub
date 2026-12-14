---
title: 飞书接入 Copilot Studio Microsoft Copilot Harness 智能体实战：架构选型、长连接桥接与图文步骤 || Integrating Feishu with Copilot Studio Microsoft Copilot Harness Agents: Architecture, WebSocket Bridge, and Step-by-Step Guide
eyebrow: Copilot Studio Integration & Field Practice || Copilot Studio Integration & Field Practice
brand: Study Room Copilot Studio || Study Room Copilot Studio
date: 2026-12-14
strict_i18n: true
strict_density: true
lead: Microsoft Copilot Studio 的 Microsoft Copilot harness（推理循环编排运行时）暂无原生飞书与 Direct Line 通道，Power Automate 旧连接器也无法调用此类智能体 [1][2][3]。本文基于真实 Dynamics 365 CRM 智能体（AI CRM Master Agent）的端到端落地过程，先对比四条外部接入路线，再给出「Entra ID 委托鉴权 + 飞书 WebSocket 长连接 + CardKit 流式卡片」的零公网域名桥接方案、关键源码与全流程步骤截图 [4][5][6]。 || Agents powered by the Microsoft Copilot harness in Microsoft Copilot Studio lack native Feishu and Direct Line channels, and the legacy Power Automate connector does not support them [1][2][3]. Grounded in a live Dynamics 365 CRM agent deployment (AI CRM Master Agent), this guide compares four integration routes and walks through a zero-public-domain bridge built with Entra ID delegated auth, Feishu WebSocket long connections, and CardKit streaming cards, complete with code and screenshots [4][5][6].
panel_label: 实战架构与交付摘要 || Implementation & Delivery Brief
panel_title: 零公网域名打通飞书与 Copilot Harness 流式对话 || Connect Feishu to Copilot Harness Streaming Without a Public Domain
panel_desc: 通过轻量 Bridge 连接飞书长连接网关与 Copilot Studio Direct-to-Engine（D2E）端点，完整保留推理步骤、MCP 工具调用与用户级数据隔离 [4][5]。 || A lightweight Bridge links Feishu's persistent WebSocket gateway to the Copilot Studio Direct-to-Engine (D2E) endpoint, preserving reasoning cues, MCP tool calls, and per-user data isolation [4][5].
panel:
  - 路线边界清晰 — 对比 M365 Agents SDK（S2S / Delegated）、MCP/A2A 预览通道与 Workflow Agent Node 四条路径 [2][3][4] || Clear Route Boundaries — Compares M365 Agents SDK (S2S / Delegated), MCP/A2A preview channels, and Workflow Agent Node [2][3][4]
  - 端到端图文步骤 — 覆盖 Entra ID 应用注册、飞书自建应用、6 项权限导入、长连接订阅与发布上线 [4][5] || Illustrated Walkthrough — Covers Entra ID registration, Feishu custom app, 6 permission scopes, WebSocket events, and release [4][5]
  - 实测流式体验 — 飞书 CardKit 增量渲染 Skill 加载、Dataverse MCP 查询过程与结构化商机分析卡片 [5][6] || Verified Streaming UX — Feishu CardKit streams Skill loading, Dataverse MCP queries, and structured CRM pipeline cards [5][6]
metrics:
  - 飞书权限集 || Required Feishu Scopes | 6 项 | 覆盖收发私聊、群 @ 消息、图片/文件上传与 CardKit v1 流式更新 [5] || Covers DM/group mentions, file uploads, and CardKit v1 streaming updates [5]
  - 飞书事件应答上限 || Feishu Event ACK SLA | <= 3 秒 | 收到 im.message.receive_v1 须 3 秒内返回，推理与 MCP 查询转入异步队列 [5] || Must ACK im.message.receive_v1 within 3 seconds while offloading reasoning asynchronously [5]
  - D2E 鉴权模式 || D2E Auth Modes | 2 种 | Copilot harness 同时支持 Delegated 用户委托与 S2S 应用身份（标准版仅支持委托） [4] || Copilot harness supports both Delegated and S2S app-only auth (Standard harness supports Delegated only) [4]
style:
  accent: "#2563eb"
  teal: "#0d8f8c"
---

## #route-selection 01 / Channel Constraints and Route Selection :: 为什么旧方案行不通，以及四条外部接入路线的取舍 || Why Legacy Channels Fail and How to Choose Among Four Integration Routes

将 Copilot Studio 智能体接入飞书之前，首要工作是确认目标智能体所运行的编排运行时（Harness） [1]。Copilot Studio 提供 Standard harness 与 **Microsoft Copilot harness** 两类运行时：前者依赖预设主题与固定规划，后者基于持续推理循环（Thought -> Action -> Observe -> Decide），原生支持 Markdown Skills、长期 Memory 与托管代码沙箱（Agent Sandbox），在本地克隆的 `settings.mcs.yml` 中表现为 `recognizer.kind: CLICopilotRecognizer` [1][6]。通道开放范围直接受运行时制约——Microsoft Copilot harness 目前仅支持 Microsoft Copilot、Teams 个人私聊、Demo/Web 嵌入与预览版 MCP/A2A 通道；传统 **Native App（Direct Line）** 与所有第三方 IM 通道均不可用，Power Automate 中的旧版 *Microsoft Copilot Studio* 连接器同样不支持调用此类智能体 [2][3]。 || Before connecting a Copilot Studio agent to Feishu, confirm which orchestration harness powers the agent [1]. Copilot Studio runs agents on either the Standard harness or the **Microsoft Copilot harness**: the latter executes a continuous reasoning loop (Thought -> Action -> Observe -> Decide) with native Markdown Skills, persistent Memory, and an Agent Sandbox, identified locally in `settings.mcs.yml` by `recognizer.kind: CLICopilotRecognizer` [1][6]. Publishing channels depend directly on the harness: the Microsoft Copilot harness currently supports Microsoft Copilot, Teams personal chat, Demo/Web embedding, and preview MCP/A2A channels, whereas **Native App (Direct Line)**, third-party IM channels, and the legacy Power Automate *Microsoft Copilot Studio* connector are unavailable [2][3].

在缺少原生通道的约束下，外部 IM 接入 Microsoft Copilot harness 智能体共有四条官方支持的工程路线。下表按鉴权模式、流式体验、个人数据权限与成熟度汇总取舍边界 [2][3][4]： || Without a native Feishu channel, four officially supported integration paths exist for Microsoft Copilot harness agents. The matrix below compares their authentication models, streaming support, user-scoped data access, and maturity [2][3][4]:

| 接入路线 || Integration Route | 底层协议与入口 || Protocol & Endpoint | 鉴权模型 || Auth Model | 多轮对话与流式推送 || Multi-Turn & Streaming | 访问个人 M365 / CRM 数据 || Per-User M365 / CRM Data | 适用场景与边界 || Best Fit & Constraints |
|------|------|------|------|------|------|
| **方案 A1：M365 Agents SDK（S2S 模式）** || **Route A1: M365 Agents SDK (S2S)** | Direct-to-Engine SSE（`CopilotStudioClient`） [4] || Direct-to-Engine SSE (`CopilotStudioClient`) [4] | Application 权限 `CopilotStudio.Copilots.Invoke`（服务端持凭据） [4] || Application `CopilotStudio.Copilots.Invoke` (backend credential) [4] | 原生 SSE 流式，支持工具步骤与增量正文 [4][6] || Native SSE streaming with tool cues and deltas [4][6] | 不支持（Agent 须设为 `No authentication`，工具仅限共享账号） [4] || No (agent requires `No authentication`; shared-account tools only) [4] | 公共知识库、共享工单查询等飞书免登场景；需配 DLP 关闭匿名 Web 通道 [4] || Shared knowledge bases or public lookups with zero Feishu sign-in; lock down anonymous web channels via DLP [4] |
| **方案 A2：M365 Agents SDK（Delegated 模式）** || **Route A2: M365 Agents SDK (Delegated)** | Direct-to-Engine SSE（`CopilotStudioClient`） [4] || Direct-to-Engine SSE (`CopilotStudioClient`) [4] | Delegated 权限 `CopilotStudio.Copilots.Invoke`（每用户绑定 Entra 令牌） [4] || Delegated `CopilotStudio.Copilots.Invoke` (per-user Entra token) [4] | 原生 SSE 流式，支持工具步骤、思考链与附件 [4][6] || Native SSE streaming with steps, thoughts, and files [4][6] | **完整支持**（按登录员工身份过滤 Dataverse / 日历 / SharePoint） [4] || **Full support** (enforces signed-in user scope across Dataverse, Calendar, SharePoint) [4] | **CRM 助手、个人日程与敏感业务查询首选**；无需修改 Agent 现有认证设置 [4] || **Primary choice for CRM, calendar, and scoped data**; requires no auth downgrade on the agent [4] |
| **方案 B：MCP / A2A Client 通道** || **Route B: MCP / A2A Client Channel** | 远程 MCP Server 或 A2A HTTPS 端点 [2] || Remote MCP Server or A2A HTTPS endpoint [2] | 仅 Delegated OAuth 授权码（`MCS.InvokeAsMCP` / `MCS.InvokeAsA2A`） [2] || Delegated OAuth code only (`MCS.InvokeAsMCP` / `MCS.InvokeAsA2A`) [2] | 取决于上层 MCP/A2A 宿主客户端实现 [2] || Depends on upstream MCP/A2A host client [2] | 支持（随请求透传签名用户身份） [2] || Yes (forwards signed-in user identity) [2] | Preview，仅限 Early Release 环境；适合飞书后端已有自建 Agent 编排器时复用 [2] || Preview (Early Release environments only); best when Feishu already fronts a custom MCP/A2A orchestrator [2] |
| **方案 C：Copilot Studio Workflow + Agent Node** || **Route C: Copilot Studio Workflow + Agent Node** | Workflow HTTP Trigger 调 Agent Node [3] || Workflow HTTP Trigger calling Agent Node [3] | HTTP Trigger 鉴权 + Workflow 连接凭据 [3] || HTTP Trigger auth + Workflow connection credentials [3] | 不适合实时流式多轮；适合异步单轮产出报告或文件 [3] || Not suited for live streaming chat; ideal for async batch reports [3] | 取决于 Workflow 连接器配置 [3] || Depends on workflow connector bindings [3] | 替代不可用的 Power Automate 旧连接器，用于“飞书下发任务 -> 跑完回传” [3] || Replaces the unsupported Power Automate connector for fire-and-notify automations [3] |

本次落地目标是 **Wells D365 Dev** 环境中的 **AI CRM Master Agent**：它配置了 `authenticationMode: Integrated`，底层挂载 **Microsoft Dataverse MCP Server** 与 **Meeting Management MCP Server**，指令明确要求「仅按当前登录用户过滤 `_ownerid_value` 商机记录与个人日历空闲时段」。如果降级为 S2S 无认证模式，个人商机隔离与日历 MCP 都会失效；因此本实战采用 **方案 A2（M365 Agents SDK + Delegated 用户委托）**。 || Our target workload is **AI CRM Master Agent** in the **Wells D365 Dev** environment. It runs with `authenticationMode: Integrated` and calls the **Microsoft Dataverse MCP Server** plus the **Meeting Management MCP Server**, enforcing `_ownerid_value` scoping and personal calendar availability checks for the signed-in seller. Downgrading to S2S `No authentication` would break per-user CRM and calendar access, making **Route A2 (M365 Agents SDK + Delegated user auth)** the decisive architecture.

:::callout { title: "不要沿用 Direct Line 凭证或 Power Automate 旧连接器 || Do Not Reuse Direct Line Credentials or Legacy Power Automate Connectors" }
官方渠道表将 Microsoft Copilot harness 下的 Native App（Direct Line）标记为不可用，且明确禁止混用 Web Chat / Direct Line 密钥与 Microsoft 365 Agents SDK 凭据；同时，微软已明确说明 Microsoft Copilot harness 均支持 Delegated 与 S2S，而传统 Standard harness 在 D2E SDK 中仅支持 Delegated [2][4]。 || Official channel matrices mark Native App (Direct Line) unavailable for the Microsoft Copilot harness and warn against mixing Web Chat / Direct Line secrets with Microsoft 365 Agents SDK credentials; notably, the Microsoft Copilot harness supports both Delegated and S2S on D2E, whereas the Standard harness supports Delegated only [2][4].
:::

## #bridge-architecture 02 / Bridge Architecture and Stream Contract :: 飞书长连接与 Copilot Studio D2E 桥接架构拆解 || Dissecting the Feishu WebSocket and Copilot Studio D2E Bridge Architecture

为了在本地开发机或内网服务器即可直接联调、免去公网域名、HTTPS 证书和加解密回调配置，我们在飞书与 Copilot Studio 之间引入一个无框架依赖的 Node.js / TypeScript **Bridge 中间件**。飞书侧使用官方 SDK 的 **WebSocket 长连接（`WSClient`）** 主动出站订阅 `im.message.receive_v1` 事件，回复阶段调用 **CardKit v1** 开启 `streaming_mode` 实时刷新卡片；微软侧则通过 `@microsoft/agents-copilotstudio-client` 消费 Direct-to-Engine 的 Server-Sent Events（SSE）活动流 [4][5][6]。 || To run locally or inside a private network without a public domain, TLS termination, or webhook encryption boilerplate, we place a lightweight Node.js / TypeScript **Bridge** between Feishu and Copilot Studio. On the Feishu side, the official SDK's **WebSocket persistent connection (`WSClient`)** establishes an outbound channel for `im.message.receive_v1` events and streams replies through **CardKit v1** (`streaming_mode: true`); on the Microsoft side, `@microsoft/agents-copilotstudio-client` consumes the Direct-to-Engine Server-Sent Events (SSE) activity stream [4][5][6].

:::diagram { src: "./media/feishu-copilot-bridge-arch", drawio: "./media/feishu-copilot-bridge-arch.drawio", title: "飞书与 Copilot Studio Microsoft Copilot Harness 端到端桥接架构 || End-to-End Bridge Architecture: Feishu to Copilot Studio Microsoft Copilot Harness" }
图 1：三层桥接拓扑。飞书开放平台经 WebSocket 将消息推送到 Bridge；Bridge 在 3 秒内完成幂等去重与异步应答，按用户取出 Entra ID 委托令牌调用 D2E 3p 端点，并将推理步骤与增量正文节流写入 CardKit 流式卡片 [4][5][6]。 || Figure 1: Three-plane bridge topology. Feishu pushes messages over WebSocket to the Bridge, which deduplicates and ACKs within 3 seconds, acquires a per-user Entra delegated JWT to stream from the D2E 3p endpoint, and throttles updates into a Feishu CardKit streaming card [4][5][6].
:::

:::insight-grid { cols: 3, title: "Bridge 中间件的三个核心运行时契约 || Three Core Runtime Contracts in the Bridge" }
::card 01
### D2E 3p 端点 URL 与预检契约 || D2E 3p Endpoint URL & Preflight Contract
在 Copilot Studio **Channels -> App** 中可直接复制 Connection String；若从环境元数据推导，Prod 云将 32 位无连字符的 `EnvironmentId` 按 **30 + 2** 位拆分拼接主机名，且无论 Agent 是否启用认证都**不得删去路径中的 `/authenticated/`** [4][6]。 || Copy the Connection String from **Channels -> App**, or derive it from metadata by splitting the 32-hex `EnvironmentId` into **30 + 2** segments for Prod cloud—never strip `/authenticated/` from the path even when the agent uses No authentication [4][6].

::card 02
### SSE 活动流四类载荷分流 || Four-Way SSE Activity Stream Classification
Copilot harness 的 `/3p` 流每个轮次会连续产出多条活动：思考链在 `entities[].type === "thought"`，工具/技能执行提示在 `channelData.streamType === "informative"`，增量正文在 `type === "typing"`，终态回复与沙箱文件在 `type === "message"` 与 `attachments[]`；`turn.complete` 等协议事件必须过滤 [4][6]。 || Each `/3p` turn emits multiple activity types: chain-of-thought in `entities[].type === "thought"`, tool/skill status cues in `channelData.streamType === "informative"`, cumulative answer deltas in `type === "typing"`, and final text/files in `type === "message"` and `attachments[]`; protocol notifications such as `turn.complete` must be filtered out [4][6].

::card 03
### 飞书 3 秒 ACK 与 CardKit 终态收口 || Feishu 3s ACK & CardKit Finalization
飞书长连接要求事件回调在 3 秒内返回，否则触发重复投递；Bridge 必须按 `message_id` 去重并立即异步派发。流式输出按 350ms 节流调用 `cardElement.content`，轮次结束时必须调用 `card.settings` 将 `streaming_mode` 设为 `false`，否则卡片无法转发且无法响应后续交互 [5]。 || Feishu WebSocket handlers must return within 3 seconds or trigger retries; the Bridge deduplicates on `message_id` and dispatches asynchronously. Stream updates throttle `cardElement.content` at 350 ms, and completion must call `card.settings` with `streaming_mode: false` so users can forward or interact with the card [5].
:::

### 两种鉴权模式在飞书中的用户体验与边界对照 || Comparing Delegated vs. S2S User Experience and Security Boundaries in Feishu

实际项目中，Bridge 代码只需切换 MSAL 客户端类型即可在 Delegated 与 S2S 间切换，二者的运行时边界差异如下 [4]： || In practice, switching between Delegated and S2S only swaps the MSAL client inside the Bridge, yet their security and capability boundaries differ sharply [4]:

:::comparison { title: "Delegated 用户委托模式 vs S2S 服务端应用模式 || Delegated User Mode vs. S2S Application Mode" }
::versus 方案 A2：Delegated 用户委托（本实战采用） || Route A2: Delegated User Auth (Used in This Guide) { highlight: true }
### 首次在飞书完成一次微软设备码 / OAuth 绑定 || One-Time Microsoft Device-Code or OAuth Sign-In from Feishu
Bridge 以飞书 `open_id` 为槽位隔离 MSAL Token 缓存。员工首次提问时，机器人回复设备码链接与验证码，登录一次后长期静默刷新。Dataverse MCP、日历与 SharePoint 严格遵循该员工本人的 Entra ID 权限，Agent 本身保持 `Authenticate with Microsoft` 无需降级 [4]。 || The Bridge isolates MSAL token caches per Feishu `open_id`. On first use, the bot replies with a device-code URL and code; after one sign-in, tokens refresh silently. Dataverse MCP, Calendar, and SharePoint strictly enforce the employee's Entra identity while keeping `Authenticate with Microsoft` intact [4].

::versus 方案 A1：S2S 服务端应用（App-Only） || Route A1: S2S App-Only Mode
### 飞书员工零登录，由 Bridge 后端凭据统一调用 || Zero Microsoft Sign-In for Feishu Users via Backend Credential
使用 `ConfidentialClientApplication` 获取应用级 `CopilotStudio.Copilots.Invoke` 令牌。前提是 Agent 必须设为 `No authentication` 并在 **Share** 面板显式共享给该应用的服务主体；所有工具只能使用共享账号连接，且必须在 Bridge 自行实现飞书侧白名单与频控，并用 DLP 封堵非预期匿名 Web 渠道 [4]。 || Uses `ConfidentialClientApplication` for an app-only `CopilotStudio.Copilots.Invoke` token. Requires setting the agent to `No authentication`, explicitly sharing the agent with the app's Service Principal, using shared-account tool connections only, enforcing Feishu allowlists in the Bridge, and blocking unwanted anonymous web channels via DLP [4].
:::

## #step-by-step-setup 03 / Step-by-Step Setup: Entra ID and Feishu Open Platform :: 从零完成微软侧与飞书开放平台全流程配置（含步骤截图） || End-to-End Setup for Entra ID and Feishu Open Platform (With Screenshots)

整个配置过程分为「微软侧定位 Agent 与建应用注册」和「飞书开放平台建机器人、导权限、配长连接与发布」两段。每一步均经过实际环境验证，所有真实凭据仅保留在本地 `.env`，不提交代码库。 || Configuration splits into two tracks: inspecting the target agent and registering the Entra ID app on the Microsoft side, followed by creating, authorizing, connecting, and publishing the Feishu bot. Every step below was verified live, with all secrets confined strictly to a local `.env` file.

### 第一阶段：核验 Copilot Studio Agent 元数据并创建 Entra ID 应用注册 || Phase 1: Inspect Agent Metadata and Create the Entra ID App Registration

先通过 Power Platform CLI（`pac` 版本需高于 `2.9.3`）确认目标环境的 `Environment ID`、目标 Agent 的 `Bot ID` 与 `schemaName`，并核实其确为 Microsoft Copilot harness（`CLICopilotRecognizer`）且处于 `Published` 状态 [6]： || First use the Power Platform CLI (`pac` > `2.9.3`) to retrieve the target `Environment ID`, `Bot ID`, and `schemaName`, verifying that the agent uses `CLICopilotRecognizer` and is published [6]:

```bash
# 1. 列出 Power Platform 环境并找到目标环境 ID（示例：Wells D365 Dev）
pac env list

# 2. 列出目标环境中的已发布智能体，记录目标 Bot ID
pac copilot list --environment <environment-id>

# 3. 克隆智能体到本地临时目录，核对 settings.mcs.yml 中的 schemaName、authenticationMode 与 recognizer.kind
pac copilot clone --bot <bot-id> --environment <environment-id> --output-dir ./agent-inspect
```

从克隆产物 `settings.mcs.yml` 与 `.mcs/conn.json` 中提取出四个核心参数：`TenantId`、`EnvironmentId`、`schemaName`（示例为 `Default_draft_jN9SRB`）以及 `recognizer.kind: CLICopilotRecognizer`。随后在同租户 Entra ID 中创建 Public Client 应用注册，授予 **Power Platform API（App ID: `8578e004-a5c6-46e7-913e-12f58912df43`）** 的委托权限 `CopilotStudio.Copilots.Invoke`（Scope ID: `204440d3-c1d0-4826-b570-99eb6f5e2aeb`）以及 Microsoft Graph 的 `User.Read` 与 `offline_access`，并由租户管理员完成同意 [4]： || Extract `TenantId`, `EnvironmentId`, `schemaName` (e.g., `Default_draft_jN9SRB`), and `recognizer.kind: CLICopilotRecognizer` from `settings.mcs.yml` and `.mcs/conn.json`. Next, create a single-tenant Public Client app registration in Microsoft Entra ID with delegated `CopilotStudio.Copilots.Invoke` on **Power Platform API** (`8578e004-a5c6-46e7-913e-12f58912df43`, scope `204440d3-c1d0-4826-b570-99eb6f5e2aeb`), plus Graph `User.Read` and `offline_access`, then grant admin consent [4]:

```bash
# 创建单租户 Public Client 应用注册（支持设备码流）
APP_ID=$(az ad app create \
  --display-name "Feishu-CRM-Master-Agent-Demo" \
  --sign-in-audience "AzureADMyOrg" \
  --is-fallback-public-client true \
  --public-client-redirect-uris "http://localhost" \
  --required-resource-accesses '[
    {
      "resourceAppId": "8578e004-a5c6-46e7-913e-12f58912df43",
      "resourceAccess": [
        {"id": "204440d3-c1d0-4826-b570-99eb6f5e2aeb", "type": "Scope"}
      ]
    },
    {
      "resourceAppId": "00000003-0000-0000-c000-000000000000",
      "resourceAccess": [
        {"id": "e1fe6dd8-ba31-4d61-89e7-88639da4683d", "type": "Scope"},
        {"id": "7427e0e9-2fba-42fe-b0c0-848c9e6a8182", "type": "Scope"}
      ]
    }
  ]' --query appId -o tsv)

# 创建服务主体并执行管理员同意（需租户管理员权限）
az ad sp create --id "$APP_ID" -o none
az ad app permission admin-consent --id "$APP_ID"
```

### 第二阶段：飞书开放平台创建机器人应用、配置权限与长连接发布 || Phase 2: Create, Authorize, Connect, and Release the Feishu Bot App

登录飞书开放平台开发者后台（`https://open.feishu.cn/app`）。若所在企业网络拦截了 `accounts.doubao.com` 导致默认登录页报网络错误，可直接使用带 `idp_direct=3&no_trap=1` 的直达登录地址绕过静默单点检测：`https://accounts.feishu.cn/accounts/page/login?app_id=7&idp_direct=3&no_trap=1&redirect_uri=https%3A%2F%2Fopen.feishu.cn%2Fapp`。按以下五步完成飞书侧配置 [5]： || Sign in to the Feishu Open Platform Developer Console (`https://open.feishu.cn/app`). If your corporate network blocks `accounts.doubao.com` and breaks the default SSO probe, bypass it directly with `https://accounts.feishu.cn/accounts/page/login?app_id=7&idp_direct=3&no_trap=1&redirect_uri=https%3A%2F%2Fopen.feishu.cn%2Fapp`. Complete the five steps below [5]:

:::flow { title: "飞书开放平台五步上线流程 || Five-Step Feishu Open Platform Setup Flow" }
1. **步骤 1 · 创建企业自建应用 || Step 1 · Create Custom App** — 在开发者后台首页选择 **Create Custom App**，填写应用名称（如 `AI CRM Master Bot`）与简介并创建；进入左侧 **Credentials & Basic Info** 复制 `App ID` 与 `App Secret` 写入本地 `.env`。 || In the Developer Console, click **Create Custom App**, enter a name (e.g., `AI CRM Master Bot`) and description, then copy `App ID` and `App Secret` from **Credentials & Basic Info** into your local `.env`.
2. **步骤 2 · 开启 Bot 机器人能力 || Step 2 · Enable Bot Capability** — 在 **Add Features** 页面找到 **Bot** 卡片并点击 **Add**，确认左侧菜单出现 **Bot** 配置项，使应用能够在私聊与群聊中收发消息。 || Under **Add Features**, click **Add** on the **Bot** card and confirm **Bot** appears in the left menu so the app can interact in DMs and group chats.
3. **步骤 3 · 批量导入 6 项核心权限 || Step 3 · Batch Import 6 Core Permission Scopes** — 打开 **Permissions & Scopes -> Batch import/export scopes**，一次性导入收发消息、私聊/群 @ 只读、附件上传与 CardKit 流式卡片更新共 6 项 Tenant Token 权限并确认添加。 || Open **Permissions & Scopes -> Batch import/export scopes** and import the 6 Tenant Token scopes covering messaging, DM/group-mention reads, file resources, and CardKit streaming updates.
4. **步骤 4 · 先启本地 Bridge 再保存长连接与订阅事件 || Step 4 · Start Local Bridge Before Saving WebSocket Mode** — 飞书保存长连接模式时会实时校验是否已有活跃 SDK 客户端在线。先在本地终端执行 `npm start` 看到 `[ws] ws client ready`，再在 **Events & Callbacks -> Event Configuration** 选择 **Receive events through persistent connection** 保存，并点击 **Add Events** 勾选 `im.message.receive_v1`（v2.0）。 || Feishu validates an active SDK WebSocket connection before saving persistent mode. Run `npm start` locally until `[ws] ws client ready` appears, then select **Receive events through persistent connection** under **Events & Callbacks -> Event Configuration**, save, and add `im.message.receive_v1` (v2.0).
5. **步骤 5 · 创建并发布 1.0.0 版本 || Step 5 · Create and Release Version 1.0.0** — 点击顶部 **Create Version**，填写版本号 `1.0.0`、移动端/桌面端默认能力选 `Bot`、设置可见范围后点击 **Save -> Publish**。个人版或限 5 人以内的小范围自建应用可免审即时生效。 || Click **Create Version**, set version `1.0.0`, default desktop/mobile feature to `Bot`, configure availability, and click **Save -> Publish**. Personal edition or small-scope apps auto-approve immediately.
:::

用于步骤 3 批量导入的权限 JSON 清单（直接粘贴至 **Batch import/export scopes -> Import** 编辑器即可） [5]： || Copy-ready JSON payload for Step 3 (**Batch import/export scopes -> Import**) [5]:

```json
{
  "scopes": {
    "tenant": [
      "im:message",
      "im:message:send_as_bot",
      "im:message.p2p_msg:readonly",
      "im:message.group_at_msg:readonly",
      "im:resource",
      "cardkit:card:write"
    ],
    "user": []
  }
}
```

以下五张脱敏实景截图依次对应步骤 1 至步骤 5 在飞书开发者后台的关键核验画面： || The five sanitized screenshots below show the expected Developer Console states across Steps 1 through 5:

<figure class="generated-diagram">
  <img src="./media/step-01-create-app.jpg" alt="步骤 1：飞书开发者后台创建自建应用入口" loading="lazy" />
  <figcaption class="diagram-caption">
    <span data-zh="图 2（步骤 1）：飞书开发者后台首页选择 Create Custom App 创建自建应用（个人版与企业租户均支持自建机器人）。" data-en="Figure 2 (Step 1): Selecting Create Custom App in the Feishu Developer Console to create a self-built bot app.">图 2（步骤 1）：飞书开发者后台首页选择 Create Custom App 创建自建应用（个人版与企业租户均支持自建机器人）。</span>
  </figcaption>
</figure>

<figure class="generated-diagram">
  <img src="./media/step-02-bot-feature.jpg" alt="步骤 2：开启 AI CRM Master Bot 机器人能力" loading="lazy" />
  <figcaption class="diagram-caption">
    <span data-zh="图 3（步骤 2）：添加 Bot 能力后的配置页；顶部提示需在 Permissions &amp; Scopes 与 Events &amp; Callbacks 补齐消息权限和事件订阅。" data-en="Figure 3 (Step 2): The Bot capability page after activation, prompting you to configure messaging scopes and event subscriptions next.">图 3（步骤 2）：添加 Bot 能力后的配置页；顶部提示需在 Permissions &amp; Scopes 与 Events &amp; Callbacks 补齐消息权限和事件订阅。</span>
  </figcaption>
</figure>

<figure class="generated-diagram">
  <img src="./media/step-03-scopes-list.jpg" alt="步骤 3：Permissions &amp; Scopes 中 6 项 Tenant Token 权限全部显示 Added" loading="lazy" />
  <figcaption class="diagram-caption">
    <span data-zh="图 4（步骤 3）：批量导入后，Permissions &amp; Scopes 列表中 cardkit:card:write、im:message、im:message.group_at_msg:readonly、im:message.p2p_msg:readonly、im:message:send_as_bot 与 im:resource 状态均为绿色 Added。" data-en="Figure 4 (Step 3): Verified Permissions &amp; Scopes list showing all six Tenant Token scopes marked Added.">图 4（步骤 3）：批量导入后，Permissions &amp; Scopes 列表中 cardkit:card:write、im:message、im:message.group_at_msg:readonly、im:message.p2p_msg:readonly、im:message:send_as_bot 与 im:resource 状态均为绿色 Added。</span>
  </figcaption>
</figure>

<figure class="generated-diagram">
  <img src="./media/step-04-ws-events.jpg" alt="步骤 4：Events &amp; Callbacks 选择 WebSocket 长连接模式" loading="lazy" />
  <figcaption class="diagram-caption">
    <span data-zh="图 5（步骤 4）：本地 Bridge 建连在线后，Event Configuration 成功保存为 Receive events through persistent connection (Recommended)，并在下方订阅 im.message.receive_v1 事件。" data-en="Figure 5 (Step 4): Event Configuration saved in Receive events through persistent connection (Recommended) mode once the local Bridge is online, followed by subscribing to im.message.receive_v1.">图 5（步骤 4）：本地 Bridge 建连在线后，Event Configuration 成功保存为 Receive events through persistent connection (Recommended)，并在下方订阅 im.message.receive_v1 事件。</span>
  </figcaption>
</figure>

<figure class="generated-diagram">
  <img src="./media/step-05-version-released.jpg" alt="步骤 5：Version Management &amp; Release 版本 1.0.0 发布上线" loading="lazy" />
  <figcaption class="diagram-caption">
    <span data-zh="图 6（步骤 5）：Version Management &amp; Release 中版本 1.0.0 状态转为 Released、应用标签变为绿色 Enabled，机器人即时对可见成员生效。" data-en="Figure 6 (Step 5): Version Management &amp; Release confirming version 1.0.0 is Released and the app badge switched to Enabled.">图 6（步骤 5）：Version Management &amp; Release 中版本 1.0.0 状态转为 Released、应用标签变为绿色 Enabled，机器人即时对可见成员生效。</span>
  </figcaption>
</figure>

## #bridge-implementation 04 / Bridge Implementation and Live Verification :: Bridge 核心实现代码与飞书端到端实测结果 || Bridge Core Implementation and End-to-End Verification in Feishu

Bridge 服务仅依赖 `@larksuiteoapi/node-sdk`、`@azure/msal-node`、`@microsoft/agents-copilotstudio-client`、`@microsoft/agents-activity` 与 `dotenv` 五个运行时包，拆分为 `copilot.ts`、`feishu-card.ts` 与 `index.ts` 三个模块 [4][5][6]。在本地飞书客户端搜索 `AI CRM Master Bot` 并发送 `分析我的pipeline`：首次消息自动触发微软设备码登录提示，授权完成后 Bridge 自动续跑原消息并通过 CardKit 流式卡片返回完整分析——顶部实时呈现 Copilot harness 加载 `query-and-report` Skill 与调用 Dataverse MCP `read_query` / `describe` 的执行轨迹，正文直接渲染 18 条在途商机汇总、总金额与按阶段分布表格。 || The Bridge relies on five runtime packages (`@larksuiteoapi/node-sdk`, `@azure/msal-node`, `@microsoft/agents-copilotstudio-client`, `@microsoft/agents-activity`, and `dotenv`) split across `copilot.ts`, `feishu-card.ts`, and `index.ts` [4][5][6]. Sending `分析我的pipeline` to `AI CRM Master Bot` in Feishu triggers a one-time Microsoft device-code prompt on the first turn, then automatically resumes and streams a CardKit card showing live Skill loading (`query-and-report`), Dataverse MCP calls (`read_query`, `describe`), and a structured Markdown report over 18 open opportunities.

<figure class="generated-diagram">
  <img src="./media/step-06-live-chat.jpg" alt="步骤 6：飞书客户端实测 AI CRM Master Bot 流式卡片回复 CRM Pipeline 分析" loading="lazy" />
  <figcaption class="diagram-caption">
    <span data-zh="图 7（端到端实测）：飞书私聊窗口中 AI CRM Master Bot 回复「分析我的pipeline」的真实流式卡片效果，清晰区分顶部工具/技能执行步骤（Loading skill: query-and-report、Calling read_query）与下方结构化 CRM 商机分析结果。" data-en="Figure 7 (Live Verification): Live Feishu chat showing AI CRM Master Bot answering '分析我的pipeline' in a streaming card that separates live Skill/MCP tool steps from the structured CRM pipeline report.">图 7（端到端实测）：飞书私聊窗口中 AI CRM Master Bot 回复「分析我的pipeline」的真实流式卡片效果，清晰区分顶部工具/技能执行步骤（Loading skill: query-and-report、Calling read_query）与下方结构化 CRM 商机分析结果。</span>
  </figcaption>
</figure>

### 核心模块一：环境变量模板与 D2E 预检流解析（`.env` & `copilot.ts`） || Core Module 1: Environment Template and D2E SSE Parsing (`.env` & `copilot.ts`)

启动前在本地 `.env` 填入飞书凭据、Entra 应用 ID 与 D2E 3p 端点（严禁提交至 Git），并在 `startConversationStreaming` 前增加 20 秒超时预检以规避 JS SDK 遇 HTTP 404 无限重试挂起的缺陷 [4][6]： || Populate `.env` locally with Feishu credentials, Entra IDs, and the D2E 3p URL (never commit secrets), and run a 20-second POST preflight before `startConversationStreaming` to avoid the JS SDK's HTTP 404 infinite-retry hang [4][6]:

```bash
FEISHU_APP_ID=cli_xxxxxxxxxxxxxxxx
FEISHU_APP_SECRET=<your-feishu-app-secret>
AZURE_TENANT_ID=<your-entra-tenant-id>
AZURE_CLIENT_ID=<your-entra-client-id>
MCS_DIRECT_CONNECT_URL=https://<envId-30>.<envId-2>.environment.api.powerplatform.com/copilotstudio/agenticruntime/3p/dataverse-backed/authenticated/bots/<schema>?api-version=1
```

```ts
const client = new CopilotStudioClient(
  { directConnectUrl: cfg.directConnectUrl, cloud: PowerPlatformCloud.Prod },
  accessToken
);

if (!conversationId) {
  await preflight(accessToken); // 404 / 401 / 403 快速失败
  for await (const act of client.startConversationStreaming({ emitStartConversationEvent: true })) {
    const raw = JSON.parse(JSON.stringify(act));
    if (raw.conversation?.id) conversationId = raw.conversation.id;
  }
}

const outgoing = Activity.fromObject({
  type: "message",
  text: userText,
  conversation: { id: conversationId },
});

for await (const act of client.sendActivityStreaming(outgoing, conversationId)) {
  const raw = JSON.parse(JSON.stringify(act));
  for (const e of raw.entities || []) {
    if (e?.type === "thought" && e.text?.trim()) reasoning.push(e.text.trim());
  }
  if (raw.channelData?.streamType === "informative" && raw.text?.trim()) {
    steps.push(raw.text.trim());
  } else if (raw.type === "typing" && raw.text && raw.text.length > partialText.length) {
    partialText = raw.text;
  } else if (raw.type === "message" && raw.text) {
    finalText = raw.text;
  }
  onProgress({ steps, reasoning, partialText, finalText });
}
```

### 核心模块二：CardKit v1 流式更新与自动降级（`feishu-card.ts`） || Core Module 2: CardKit v1 Streaming Updates with Fallback (`feishu-card.ts`)

创建 `streaming_mode: true` 的 JSON 2.0 卡片实体并回复用户消息，流式期间按 350ms 节流调用 `cardkit.v1.cardElement.content` 递增 `sequence` 刷新 Markdown，结束时必须调用 `cardkit.v1.card.settings` 关闭 `streaming_mode`；若租户未开 `cardkit:card:write`，自动降级为 `im.v1.message.patch` [5]： || Create a JSON 2.0 card with `streaming_mode: true`, reply to the triggering message, throttle `cardkit.v1.cardElement.content` updates every 350 ms with monotonic `sequence` numbers, and close `streaming_mode` via `cardkit.v1.card.settings` upon completion—falling back to `im.v1.message.patch` if `cardkit:card:write` is absent [5]:

```ts
this.sequence += 1;
await client.cardkit.v1.cardElement.content({
  path: { card_id: this.cardId, element_id: "md_content" },
  data: { content: markdown, sequence: this.sequence },
});

this.sequence += 1;
await client.cardkit.v1.card.settings({
  path: { card_id: this.cardId },
  data: {
    settings: JSON.stringify({
      config: { streaming_mode: false, summary: { content: summaryText.slice(0, 60) } },
    }),
    sequence: this.sequence,
  },
});
```

### 会话管理、斜杠指令与沙箱附件回传机制 || Session Management, Slash Commands, and Sandbox Attachment Delivery

Bridge 在多轮对话、账号绑定和文件回传上内置了四项实用约定：一是会话键采用 `chat_id:thread_key`（`thread_key` 依次取 `root_id`、`thread_id` 或 `open_id`），单聊按人隔离、群聊按话题串隔离，严禁跨用户共享 `conversationId`；二是内置 `/status`（查看目标 Agent、微软账号与会话 ID）、`/new` 或 `/reset`（清空映射重开会话）和 `/login`（主动触发设备码重绑）；三是并发保护 `pendingLogins` 防止同一用户连发多条消息弹出多个设备码；四是针对 Agent Sandbox 生成的 `data:` Base64 附件自动解码，图片走 `im.v1.image.create`、文档表格走 `im.v1.file.create` 回传至飞书会话 [5][6]。 || The Bridge enforces four operational conventions: (1) session keys use `chat_id:thread_key` (`thread_key` resolves from `root_id`, `thread_id`, or `open_id`) so DMs isolate per user and group chats isolate per thread without ever sharing a `conversationId` across identities; (2) built-in `/status`, `/new` (or `/reset`), and `/login` commands simplify troubleshooting; (3) `pendingLogins` coalesces concurrent first-turn messages into a single device-code prompt; and (4) Agent Sandbox `data:` attachments decode automatically and upload via `im.v1.image.create` (images) or `im.v1.file.create` (documents/spreadsheets) [5][6].

## #pitfalls-governance 05 / Pitfalls, Security, and Cost Governance :: 实战避坑清单、安全边界与额度治理 || Field Pitfalls, Security Boundaries, and Credit Governance

在从本地 Demo 迈向企业团队试用的过程中，有六个高频工程坑点与治理约束必须在上线前逐项闭环 [4][5][6]： || Moving from a local Demo to team-wide adoption requires closing six recurring engineering pitfalls and governance boundaries beforehand [4][5][6]:

| 高频踩坑场景 || Common Pitfall Scenario | 根因分析 || Root Cause | 验证有效的修复动作 || Verified Remediation |
|------|------|------|
| 点击飞书开放平台登录跳转 `accounts.doubao.com` 报网络错误 || Feishu Open Platform login redirects to `accounts.doubao.com` and fails | 飞书登录页前端会发起一次豆包静默单点检测，受限企业网络拦截该域名即卡死 || Feishu's login page runs a silent Doubao SSO probe that hangs when corporate networks block that host | 改用带 `idp_direct=3&no_trap=1` 参数的 `accounts.feishu.cn` 直链直接渲染扫码登录页 || Open `accounts.feishu.cn` directly with `idp_direct=3&no_trap=1` to bypass the silent probe |
| 飞书后台保存「长连接接收事件」报未检测到连接 || Saving Feishu WebSocket mode fails with no active client detected | 飞书开放平台在点击 Save 时会实时探活该 App ID 的长连接会话 [5] || Feishu probes for an active SDK WebSocket connection when Save is clicked [5] | 先运行本地 `npm start` 看到 `[ws] ws client ready`，再在控制台保存并发布版本 [5] || Start `npm start` until `[ws] ws client ready` logs, then save in the console and publish [5] |
| 流式卡片回复完成后用户无法转发或触发按钮回调 || Completed streaming card cannot be forwarded or trigger callbacks | CardKit 卡片仍停留在 `streaming_mode: true` 未收口 [5] || The CardKit entity remains stuck in `streaming_mode: true` [5] | 终态输出后必须调用 `cardkit.v1.card.settings` 将 `streaming_mode` 设为 `false` [5] || Call `cardkit.v1.card.settings` with `streaming_mode: false` once the turn completes [5] |
| 首次测试未发布的 Agent 时 Node.js 进程无限挂起 || Node.js bridge hangs indefinitely against an unpublished agent | JS 版 SSE 客户端将 404 当作可重连断流持续重试（`microsoft/Agents-for-js#1198`） [6] || The JS SSE client treats HTTP 404 as a transient drop and retries forever (`Agents-for-js#1198`) [6] | 建会话前执行一次带超时的普通 POST 预检，遇 404 立刻报错提示先发布 Agent [6] || Run a timed one-shot POST preflight before streaming and fail fast on HTTP 404 [6] |
| 设为 S2S 无认证后手动删除了 URL 中的 `/authenticated/` 导致 404 || Stripping `/authenticated/` from D2E URL under S2S causes HTTP 404 | `No authentication` 仅关闭终端用户登录，D2E 端点仍需校验调用方 Entra JWT [4] || `No authentication` only disables end-user sign-in; D2E still authenticates the caller's Entra JWT [4] | 保持 Copilot Studio 生成的原始 Connection String 路径不变 [4] || Always preserve the exact Connection String URL provided by Copilot Studio [4] |
| 启用 S2S 方案时保存 Agent 被租户 DLP 策略阻断 || Enabling S2S `No authentication` gets blocked by tenant DLP policy | DLP 启用了「禁止无 Entra ID 认证聊天」，与当前 S2S 要求冲突 [4] || Tenant DLP blocks unauthenticated chat, conflicting with S2S's `No authentication` prerequisite [4] | 优先选用 Delegated 委托模式；若必须走 S2S，按环境申请 DLP 例外并关闭匿名 Web 渠道 [4] || Prefer Delegated auth; if S2S is mandatory, scope a per-environment DLP exception and disable anonymous web channels [4] |

:::callout { title: "上线前的成本与身份治理底线 || Pre-Production Cost and Identity Governance Baseline" }
Microsoft Copilot harness 按 **Copilot Credits** 计量，且**不包含**在员工个人 Microsoft 365 Copilot 许可中 [1][4]。面向飞书群聊开放前，务必在 Power Platform Admin Center 设置环境级额度分配（Environment credit allocations）与单 Agent 消耗上限（Agent limits），在 Bridge 层落实飞书部门/白名单校验、单用户频控与 Token 加密存储（生产环境用 KMS/Key Vault 替代本地 `.cache/` 文件，并用 Authorization Code + PKCE Web 回调替代命令行设备码）；同时不要对可能已触发外部写操作的失败轮次盲目自动重试 [4]。 || Microsoft Copilot harness usage consumes **Copilot Credits** and is **not** included in individual Microsoft 365 Copilot user licenses [1][4]. Before opening the bot to Feishu groups, configure environment credit allocations and per-agent limits in the Power Platform Admin Center, enforce Feishu allowlists and rate limits in the Bridge, replace local `.cache/` files with KMS/Key Vault-encrypted token storage (plus OAuth Authorization Code + PKCE for multi-user production), and never blindly auto-retry failed turns that may have already executed side-effecting business tools [4].
:::

## #references 06 / References :: 权威参考信源列表 || Authoritative References

- [1] Microsoft Learn: About Agents Powered by the Microsoft Copilot Harness — https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/overview | Microsoft Copilot harness 架构定位、推理循环特性、Standard vs. Copilot harness 功能对照及 Copilot Credits 按量计费说明 || Architecture positioning, reasoning loop features, Standard vs. Microsoft Copilot harness comparison, and Copilot Credits billing
- [2] Microsoft Learn: Available Channels for Agents (Microsoft Copilot) — https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/publication-channels-overview | Microsoft Copilot harness 完整渠道支持矩阵（明确 Native App Direct Line 及第三方 IM 当前不可用，MCP/A2A 处于 Preview） || Complete channel availability matrix for the Microsoft Copilot harness (confirming Direct Line and third-party IMs are unavailable and MCP/A2A are in preview)
- [3] Microsoft Learn: Call Microsoft Copilot Studio Agents from Power Automate — https://learn.microsoft.com/en-us/power-automate/call-copilot-studio-agent | 明确 Power Automate 旧版 Microsoft Copilot Studio 连接器不支持 Microsoft Copilot harness，自动化调用须改用 Copilot Studio Workflow 的 Agent Node || Confirms the legacy Power Automate connector does not support Microsoft Copilot harness agents and documents the Workflow Agent Node pattern
- [4] Microsoft Learn: Integrate an Agent into a Web or Native App with Microsoft 365 Agents SDK — https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/integrate-copilot-studio-web-native-apps | Microsoft 365 Agents SDK Direct-to-Engine 集成权威指南，涵盖 Delegated 与 S2S 鉴权配置、DLP 边界、`/authenticated/` URL 规则与计费治理 || Authoritative M365 Agents SDK Direct-to-Engine integration guide covering Delegated and S2S auth, DLP constraints, `/authenticated/` URL preservation, and billing governance
- [5] Feishu Open Platform: Persistent Connection (WebSocket) & CardKit v1 Streaming Updates — https://open.feishu.cn/document/cardkit-v1/streaming-updates-openapi-overview | 飞书开放平台 CardKit v1 流式更新卡片 API（`cardkit:card:write`、`streaming_mode` 启停规范）与长连接事件订阅 3 秒响应要求 || Feishu Open Platform documentation for CardKit v1 streaming card updates (`cardkit:card:write`, `streaming_mode` lifecycle) and WebSocket persistent event subscription SLA
- [6] Microsoft Copilot Studio Plugin (`microsoft/copilot-studio-plugin`) — https://github.com/microsoft/copilot-studio-plugin | 官方 `agenticruntime/3p` Direct-to-Engine 端点构造、`CLICopilotRecognizer` 识别、`thought`/`informative` 活动流蒸馏及 `Agents-for-js#1198` 404 预检规避实现参考 || Reference implementation for `agenticruntime/3p` URL derivation, `CLICopilotRecognizer` detection, `thought`/`informative` SSE parsing, and the `Agents-for-js#1198` HTTP 404 preflight workaround
