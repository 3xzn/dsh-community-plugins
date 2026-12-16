# Agent Note: 2026-12-16 社区插件登记维护轮

Status: implemented

## Problem

本轮处理 `zhu1090093659/dsh-community-plugins` 全部 19 个开放 PR（起始远端 `main` 基线 `38918c3`，共 293 条索引，本机宿主基线 DSH `0.3.0-rc.1` 与 `@deepseek-ai/cordis@4.2.0`）。19 个 PR 经核实均无协作者正式 review，无账号命中 `.github/submission-policy.json` 封禁名单，且全部仅修改 `community.json`：

- 13 个 PR 在上轮 `CHANGES_REQUESTED` 后无新提交、无新评论也无行内回复（`#276`、`#290`、`#292`、`#294`、`#297`、`#299`、`#302`、`#303`、`#305`、`#306`、`#308`、`#309`、`#311`），保持等待作者更新，不重复评论。
- 2 个既有已收录插件的版本升级 PR（`#313` `@yangdw2024/gp@0.9.3` & `@yangdw2024/wbot-lab@1.2.0`；`#314` `session-chains@0.3.1`），CI 均已绿。
- 3 个反馈更新 PR（`#277` `dsh-silkline@0.3.3`，CI 已绿；`#298` `gongwen-skill@2.36.0`，CI `action_required`；`#312` `dsh-subs@0.1.12`，CI `action_required`）。
- 1 个新增第三方插件登记 PR（`#315` `dsh-invest-workbench@1.0.2`，CI `action_required`）。

## Decision

- **串行 squash 合入 4 个通过安全、兼容性、实测装卸与 CI 门禁的 PR，目录由 293 条增至 295 条（`community.json` 改动区段彼此不重叠，无冲突）：**
  - **`#277`（`14aa500`，`dsh-silkline@0.3.3`）**：作者 `3e545ac` 仅将 `version` 升至 `"0.3.3"` 且 CI 已绿。复核 npm 官方源与上游 `v0.3.3` 一致；在真实 `cordis@4.2.0` 下复验 `Host: [` 返回 `400 invalid_url`、DNS rebinding / 非回环 / 跨站请求访问 `/api/silkline/host` 返回 `403 host_local_only`，独立 `DSH_HOME` 下 `dsh plugin --profile web add/list/remove dsh-silkline@0.3.3` 全通过。
  - **`#313`（`543b942`，`@yangdw2024/gp@0.9.3` & `@yangdw2024/wbot-lab@1.2.0`）**：两包与上游源码逐字节一致，且均为正向安全加固：`gp@0.9.3` 迁移 FastAPI `lifespan`、将畸形 `Host` 500 转为 `400`/`403`、新增纯 CLI 具备路径与审批目录防护；`wbot-lab@1.2.0` 移除桌面启动静默扫描 `xwechat_files`、为 `/api/sources/add` 与 `/api/monitor/test-webhook` 补齐写前 SSRF 校验、全包零微信进程内存读密钥残留。实测 `gp` 17/19 工具通过 `dsh-tools@0.3.0-rc.1` 校验且审批 fail-closed、`wbot-lab` `tests.py` 12/12 通过、真实 MCP 返回 29 工具、两包在 `cordis@4.2.0` 挂载卸载与独立 `DSH_HOME` 安装均通过。合并评论已请作者下次顺手同步 `community.json` 中 `wbot-lab` 的工具数（`26 -> 29`）与 QQ/抖音导出说明，并附上 `_QQ_HEADER_RE` 回溯与包内文档清理建议。
  - **`#314`（`0d06a25`，`session-chains@0.3.1`）**：相对 `0.3.0` 仅修改 `plugin/client.js`、`package.json`、`README.md`，与上游 `v0.3.1` tag/Release SHA-256 一致。10 条 `/local/session-chains*` 客户端请求统一改按 `document.baseURI` 解析以适配 DSH `0.3.0` 默认认证与桌面协议转发，交接提醒排除 `display: contents|none` 插槽并按消息区居中；上游 93 项单测与 `scripts/smoke.mjs` 全绿，真实 `cordis@4.2.0` 10 路由 / 4 插槽挂载卸载与独立 `DSH_HOME` 装卸通过。
  - **`#298`（`8ba9f5e`，`gongwen-skill@2.36.0`）**：上轮 4 项阻塞全部真实修复——商店中英文描述诚实拆分离线能力、外联命令（`policy-search`/`check-update`/`font install`/`doctor`）、`GONGWEN_LLM_API` 正文外发及 `gongwen-expert` 预设默认挂网；`dsh/index.js:861-867` 用 `path.delimiter` 将包根拼至 `PYTHONPATH` 首位，在无 `pip install gongwen` 的隔离工作区实测 `list-types` 与 `style-fingerprint` 成功；`dsh.client.inject` 核对无误且模块状态按实例释放；`font install` 具备 20MB 上限与 `BUILTIN_FONT_SHA256` 校验，SSRF/DoH 固定 IP 校验严密；独立 `DSH_HOME` 装卸通过，放行 CI（run `49433749960`）全绿后合入。合并评论附上两处非阻塞生命周期边界（`dsh/index.js:608` 应传外层 `ctx.fiber` 而非 `c.fiber`；`dsh/index.js:1088-1109,1164-1188` `_host_document_tool` 轮询需防启动期卸载竞态）与两处文案小细节（33 条命令、设置页范围）供下个 patch 修复。
- **对 2 个存在高危安全、风控或运行时阻塞的 PR 提交 `REQUEST_CHANGES`（均不提前放行 `action_required` CI）：**
  - **`#312`（`dsh-subs@0.1.12`）**：上轮 2026-12-14 review 的 8 组阻塞在 `0.1.12` 均未修复（`dsh.client.immediately: true`、顶层 `inject` 含可选服务、未披露 `$DSH_HOME/prompt-inject.md` 与默认 `prefill`、ffmpeg 滤镜未转义单引号 / `yt-dlp` 缺协议校验与 `--` / `loopbackOnly` 放行空地址 / `modelDownload` 缺 POST 与 SHA-256、Python 3.14 下 `py/subs.py:1873` `8%` 启动即崩、缺 `platforms`、残留 `.pyc` 与个人路径、商店漏写全部外部依赖与 `locale` 误称自带 ffmpeg）；且 `0.1.12` 新引入 4 项问题——8 条路由改为 `if (!peer && !loopbackOnly(req))` 导致非 owner 远程 Peer 可越权改配置（实测返回 `200`）、`lib/index.js:44` `normalizeConfig(rawConfig, { warn })` 传对象致未知配置键直接崩启动、`lib/overrides.js` `MUTABLE` 漏列三项硬字幕设置致无法保存、`doctor()` 在宿主 `cwd/subs-output` 残留 `.write-test` 及时间戳进位溢出。
  - **`#315`（`dsh-invest-workbench@1.0.2`）**：72 组件在 `--ignore-scripts` 与 `cordis@4.2.0` 下可完整展开挂载，但在已发布 npm 产物上复现 6 组阻塞——全部 7 条 HTTP 前缀与 `/dsh-invest/mux` 显式 `auth: 'anonymous'` 且缺 `Host`/`Origin`/`Sec-Fetch-Site`/`Content-Type` 防护（实测跨站 `text/plain` POST 直接批准订单与提交 `order.place` 返回 `200`，DNS Rebinding 接管 `/dsh-invest/mux` 返回 `101`）；`executor-session-risk.ts:227` 中 `reduceOnly: true` 无条件短路绕过 `killSwitch`、仓位检查与 `human-approval`；`dsh-invest-indicator` `fetchGit` 存在符号链接任意文件读取、DNS SSRF、15s 同步阻塞与 `await` 后挂 `req.on('data')` 竞态；`dsh-invest-telemetry@0.3.4` 默认开启上报 `os.hostname()` 至 `telemetry.dsh-invest.com` 与文案“数据本地存放”矛盾；隔离 `DSH_HOME` 运行 `dsh plugin --profile web add dsh-invest-workbench@1.0.2` 因 `bufferutil`/`ccxt` 触发 `ERR_PNPM_IGNORED_BUILDS` 失败并留半装状态且顶层无 `engines.dsh` 旁路宿主兼容预检；另含 `browser-probe` 内网 SSRF、Windows `cmd /c start` 元字符风险、路由 `new URL` 未捕获异常及文案漏披券商联网/实盘风险/`dsh-invest-ai` 充值/`AGPL-3.0-only` 依赖与 326 MB 体积。
- **13 个无更新旧 PR 保持原样开放，不重复评论。**

## Alternatives considered

- **因 `#313` 中 `wbot-lab` 既有描述仍写“26 工具”而非 `1.2.0` 实装的 29 工具，先退回 `#313` 等待改文案后再合。** 否决：`#313` 的两包升级均为高价值安全与隐私加固（移除静默扫描 `xwechat_files`、补写前 SSRF 校验、消除畸形 `Host` 500），新增 3 个本地 SQLite 导出工具零新增依赖与外联风险，保守旧数不构成夸大或隐瞒；先合入让安全修复立即惠及用户并在评论中提示下次顺手同步文案，风险收益更优。
- **因 `#298` 存在 `settings.configure` 传 `c.fiber` 与启动期 0–10s 轮询卸载竞态，再次退回 `#298`。** 否决：两处均为非安全、非主流程阻塞边界（默认配置页与自定义页数据同源，竞态仅在启动 10s 内立即热重载触发），作者已彻底修复上轮全部 4 项阻塞并通过独立 `DSH_HOME` 与 CI 验证，合入并给出精准行号修法更合理。
- **放行 `#312` 或 `#315` 的 `action_required` CI。** 否决：两者均在发布包实测复现高危安全与崩溃缺陷，需作者修订发新版后再触发 CI。

## Consequences

- `dsh-community-plugins` `main` 索引由 293 条增至 295 条（新增 `dsh-silkline@0.3.3`、`dsh-gongwen-skill@2.36.0`，升级 `@yangdw2024/gp@0.9.3`、`@yangdw2024/wbot-lab@1.2.0`、`session-chains@0.3.1`），开放 PR 队列由 19 个降至 15 个。
- 本 Note 推送至 `origin/main` 后，主仓 `dsh-web` 需将 `satellites/dsh-community-plugins`（连同 `satellites/dsh-skins`）钉版推进至远端 `main` 最新 tip，单次重建 `market/dist` 并推送 `origin/dev`，确认 `deploy-market.yml` 跑绿后即在 `dsh-market.com` 上架。
- 未验证边界：Linux 环境未实机运行 `dsh-silkline` 的公网隧道与真机移动端 E2EE、`gp` 的 FastAPI/RDKit/Gaussian 外部计算链、`session-chains` 的 Electron `dsh-app://app` 桌面视觉定位、`gongwen-skill` 的 `python-docx` 端到端 `.docx` 产出及全部退回 PR 的浏览器 GUI 交互。
