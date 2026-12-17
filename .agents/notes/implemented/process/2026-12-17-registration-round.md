# Agent Note: 2026-12-17 社区插件登记维护轮

Status: implemented

## Problem

本轮处理 `zhu1090093659/dsh-community-plugins` 全部 16 个开放 PR（起始 `main` 基线 `9dacf7d`，295 条索引，宿主 DSH `0.3.0-rc.3`）。16 个 PR 经核实均无协作者正式 review、全部仅修改 `community.json`，其中 12 个在上一轮 `CHANGES_REQUESTED` 后无新提交也无新评论（`#276`、`#292`、`#294`、`#297`、`#299`、`#302`、`#305`、`#306`、`#308`、`#309`、`#312`、`#315`），4 个本轮有更新：

- 2 个反馈更新 PR：`#290` `dsh-sixlayer-memory@2.21.0`、`#303` `agentschat-mcp@0.36.41`；
- 2 个新增第三方插件登记 PR：`#316` `dsh-whip-supervisor@0.1.3`、`#317` `@parallel-web/dsh-web-search@0.1.0`。

## Decision

- **squash 合入 2 个通过全部门禁的 PR，索引由 295 条增至 297 条：**
  - **`#303`（`5335266`，`agentschat-mcp@0.36.41`）**：上一轮 4 组阻塞全部修复——6 条 `/api/agentschat-identity*` 身份路由迁至 `ctx.connection.fetch.register`（宿主同源/Host 护栏 + 鉴权 + owner-only）；移除硬编码 `127.0.0.1:8799`，内部回环监听改临时端口，`/health` 用 0600 密钥 Bearer、`/agentschat/wake` 用 HMAC 校验，带 Origin/Sec-Fetch-Site/OPTIONS 的浏览器请求一律 403；`cordis.patch.yml` 去掉 `npx ...@latest` 改用包内 `dist/server.js`；`engines.dsh` 覆盖 0.3.0-rc.3，`dsh.client` 移除 `immediately: true` 并补齐 slots/conversation inject。npm 包与上游 `7fac35cdab` 一致，独立 `DSH_HOME` 下装卸与 `--dump-config` 组合加载通过，放行 CI（run `49838501715`）全绿后合入。
  - **`#317`（`a2906b0`，`@parallel-web/dsh-web-search@0.1.0`）**：三性评估通过——无需密钥的搜索与网页/PDF 读取补足现有能力，安装不覆盖现有 provider 选择；parallel-web 官方仓维护、47 项单测、npm provenance 绑定 `1735533`、4 个依赖均 MIT 无安装脚本；`engines.dsh: "0.3.0-rc.2 || 0.3.0-rc.3"` 与宿主契约匹配，`cordis.patch.yml` 仅插入 `web-search-parallel`。安全上 URL 预检拒绝内网/凭据/敏感查询参数并用 DNS+ipaddr 校验全部解析地址，`web_monitor_create`/`web_monitor_cancel`/`send_feedback` 走宿主 approval fail-closed，API key 不落日志。独立 `DSH_HOME` 装卸与 `--dump-config` 通过，CI（run `49969437829`）全绿后合入。合并评论提示两处非阻塞文案偏差（MCP 连接同样携带 `x-parallel-session-id`；中文「使用账号后」对齐英文「OAuth 或 API 密钥」）。
- **对 2 个仍存在阻塞的 PR 提交 `REQUEST_CHANGES`：**
  - **`#290`（`dsh-sixlayer-memory@2.21.0`）**：上轮点名的 6 处硬编码路径、`ulid()` 同毫秒碰撞、`rpc-guard` 请求围栏、`asr.js` 去 shell、`qq-official.js` fail-closed、模型下载 SHA-256 均已修复；但仍有 3 项阻塞：`lib/parts/installer.js:211-213` `isSafeSpec` 前两分支无结尾锚点，`https://example.com/x&calc` 可过校验并在 Windows `cmd.exe /c`（`lib/parts/installer.js:144-148`）下形成命令注入面；`lib/memory/qq.js:89-91` 把默认开关写成 `!== false`，配合默认 `wsUrl: ws://127.0.0.1:3001` 导致空配置启动即持续重连，与 `lib/index.js:703,719` 声明相反；商店文案仍漏披内置零件安装器（GitHub/npm 并调 `dsh plugin add/remove`）与默认开启的 `edge-tts` 在线语音回复、把 QQ 机器人桥简写为「QQ 通知」，且包内 `locale/zh.json:4` 仍写「数据不出本机」。
  - **`#316`（`dsh-whip-supervisor@0.1.3`）**：宿主 API（`ctx.llm.stream`、`agent.steer`、`agent/turn-stopping`、notice 渲染）与 `engines.dsh` 均匹配、零依赖无外联；但 `index.js:266` 步级触发未传 `turnSignal`、`turn/end`（`index.js:283-287`）不中止 `st.inflight`，`runWhip` 注入前（`index.js:236-246`）未校验当前状态仍属于该轮，取消后迅速开新轮会被旧轮催促跨轮注入；`states` Map（`index.js:188`）未监听 `agent/disposed` 清理；文案「冷却 30s」只在步级触发生效（`index.js:262-263`），未说明默认监督模型 `deepseek-account / deepseek-flash` 且无 GUI 配置表单。
- **12 个无更新旧 PR 保持原样开放，不重复评论。**

## Alternatives considered

- **对 `#316` 直接放行收录、把竞态与状态泄漏留作建议。** 否决：三性闸门的稳定性维度要求新登记插件有足够运行时证据，步级请求不随 turn 中止且可能跨轮注入是已发布 `0.1.3` 代码中可复核的缺陷，交由作者发补丁版本后再收录成本更低。
- **对 `#290` 在旧阻塞大多修复后先合入 2.21.0。** 否决：`isSafeSpec` 的命令注入面、QQ 桥默认开启与商店文案未按上轮要求补齐均未解决，先合理会把有缺陷的版本推到商店。
- **跳过 CI 放行直接用 admin bypass 合入 `#303`/`#317`。** 否决：两 PR 均已确认可合入，放行对应 head 的 GitHub Actions CI 跑绿后再合入，保留可追溯的验证记录。

## Consequences

- `dsh-community-plugins` `main` 索引由 295 条增至 297 条（新增 `agentschat-mcp`、`dsh-parallel-web-search`），开放 PR 队列由 16 个降至 14 个（`#290`、`#316` 仍待作者更新）。
- 本 Note 推送至 `origin/main` 后，主仓 `dsh-web` 需将 `satellites/dsh-community-plugins` 钉版推进至最新远端 `main` tip，单次重建 `market/dist` 并推送 `origin/dev`，确认 `deploy-market.yml` 跑绿后即在 `dsh-market.com` 上架。
- 未验证边界：Linux 环境未实机验证 `#303` 的 agents-chat.com 注册/WS 唤醒/iframe 身份胶囊渲染与真实 MCP 握手，未实机验证 `#317` 的免密钥搜索/PDF 读取、OAuth 浏览器登录流、收费工具与 Desktop 表现；`#290` 的 Windows `cmd.exe` 注入面为静态代码核验，未在 Windows 上实际执行；`#316` 的跨轮竞态为源码核验，未做实时会话复现；全部退回 PR 的 GUI 交互未验证。
