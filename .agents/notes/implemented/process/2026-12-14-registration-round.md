# Agent Note: 2026-12-14 社区插件登记维护轮

Status: implemented

## Problem

本轮处理 `zhu1090093659/dsh-community-plugins` 全部 19 个开放 PR（起始 `main` 基线 `d1c0bca`，共 291 条索引，宿主 SDK 与 CLI 基线已升级至 `@deepseek-ai/*@0.3.0-rc.1` 与 `@deepseek-ai/cordis@4.2.0`）。19 个 PR 经核实均无协作者正式 review，无账号命中 `.github/submission-policy.json` 封禁名单，且全部仅修改 `community.json`：

- 3 个 PR 在上一轮 `CHANGES_REQUESTED` 后无新提交也无作者回复（`#276` `dsh-balance-meter`、`#292` `hush-input`、`#294` `dsh-shipcheck`），保持等待作者更新，不重复评论。
- 1 个既有插件版本升级（`#296` `dsh-session-overlay`）。
- 4 个反馈更新 PR（`#290` `dsh-sixlayer-memory`、`#277` `dsh-silkline`、`#282` `gaussian-dsh-plugin`、`#285` `wbot-lab`）。
- 11 个新增第三方插件登记 PR（`#297` `dsh-session-delete`、`#298` `gongwen-skill`、`#299` `dsh-stock-terminal`、`#302` `dsh-gui-forkgo`、`#303` `agentschat-mcp`、`#305` `oxrail-dsh`、`#306` `dsh-regrevia`、`#308` `oxrail`、`#309` `dsh-later`、`#311` `dsh-writing-style`、`#312` `dsh-subs`）。

## Decision

- **合入 3 个通过全部安全、兼容性、实测安装与 CI 门禁的 PR，目录由 291 条增至 293 条（`community.json` 按 `id` 升序排列，三者无冲突串行 squash 合入）：**
  - **`#296`（`47859cf`，`dsh-session-overlay@0.1.19`）**：升级既有条目支持 DSH `0.3.0-rc.1`。核对 `src/host/desktop-auth.ts` 移除 0.2 已删接口、保留 `auth: 'required'` + `webServer.getOrigin()` 精确 `Host`/回环/`Origin`/`sec-fetch-site`/`X-DSH-Session-Card` 校验，修复 `bridge.js` 二次写头、`follow-notifications.js` 卸载清定时器、`routes/card.ts` 非法 JSON 400 并恢复透明区域点击穿透；独立 `DSH_HOME` 实测 `dsh plugin --profile web add dsh-session-overlay@0.1.19` 下载解析正常且 Linux 宿主按 `dsh.bundle.platforms: ["win32"]` 正确拦截激活。
  - **`#282`（`d6266d3`，`gaussian-dsh-plugin` / `@yangdw2024/gp@0.8.2`）**：2026-12-06 轮 4 项阻塞与 2 项建议全部落实。`submit_gaussian_job` 已按 `dsh-user-approval@0.3.0-rc.1` 传入 `agent`/`callId`/`signal` 且缺 `exec.agent.session` 时 fail-closed；`scripts/`、`mcp_server.py` 已随包分发；`plugins.bundle.config` 补齐 `key: "@yangdw2024/gp"` 与相对路径 `api/gaussian/*`；`README.md`、`locale/{zh,en}.json`（`meta.{title,description}`）、多端版本号与外部模式回环/Host/Origin 校验均对齐。实测 17/17 工具通过 `dsh-tools@0.3.0-rc.1` Schema 校验，真实 `cordis@4.2.0` 挂载卸载与独立 `DSH_HOME` `dsh plugin --profile web add @yangdw2024/gp@0.8.2` 均通过。
  - **`#285`（`b38159d`，`wbot-lab` / `@yangdw2024/wbot-lab@1.1.1`）**：2026-12-06 轮 2 项文实不符阻塞与 3 项建议全部落实。全包扫描 `OpenProcess` / `ReadProcessMemory` / `wechat_db_source` / `SOURCE.md` 为 0 命中；`SKILL.md`、`one_click_wbot.ps1`、`dsh-plugin.mjs`、`README*` 与 `DISCLOSURE` 均已对齐官方导出与 Web/RSS 流程；`requirements-wechat.txt` 已随包打包；`/api/wechat/quick-watch` 最小权限、`ipv4_mapped` CGNAT 解包与 `APP_VERSION = '1.1.1'` 已同步。实测 `dsh-plugin.mjs` 在真实 `cordis@4.2.0` + `dsh-skill@0.3.0-rc.1` 注册/读取/卸载正常，独立 `DSH_HOME` `dsh plugin --profile web add @yangdw2024/wbot-lab@1.1.1` 通过，隔离 `WBOT_DATA_DIR` 下 `tests.py` 11/11 通过。
- **对其余 13 个存在明确安全、运行时、打包、许可或兼容性阻塞的 PR 提交 `REQUEST_CHANGES`（均不提前放行 `action_required` CI）：**
  - **`#277`（`dsh-silkline@0.3.2`）**：上一轮 4 项运行时阻塞已在真实 `cordis@4.2.0` + `0.3.0-rc.1` 载荷下验证修通；但 `0.3.2` 的 `server.js:330` 实测收到未认证 `Host: [` 请求触发 `unhandledRejection: TypeError: Invalid URL` 导致宿主崩溃，且 `isTrustedLocalOrigin` 缺回环 `remoteAddress`/`Host` 校验。已实测验证 npm 上已发布的 `0.3.3` 修复两项并返回 `400 invalid_url`，退回仅要求将 PR `version` 升至 `"0.3.3"`。
  - **`#290`（`dsh-sixlayer-memory`）**：PR 指向的 `2.20.1` 在 npm 返回 `E404`（`latest` 为 `2.20.0`）；硬编码 `D:/001/...` 与 `C:/000001/...` 路径、`/memory-core` 鉴权与请求体上限、`asr.js` `{ shell: true }`、`qq-official.js` fail-open、商店文案“数据不出本机”等旧阻塞大多未修；新增 `setup.js` 硬编码 `curl.exe` 下载约 280 MB 模型无 SHA-256 校验；定位到 `lib/memory/util.js:48-72` 的 `ulid()` `slice(0, 26)` 截断丢弃同毫秒自增字节导致 `verify-all.mjs` 14 项套件报 `UNIQUE constraint failed`。
  - **`#297`（`dsh-session-delete`）**：`engines.dsh`（`>=0.2.0-rc.1 <0.3.0-0`）排除 `0.3.0-rc.1`；商店文案三处与 `v0.1.4` 源码不符（悬停图标已删、无删除后跳转、未说明工具/命令无确认直删）；`useMenuOpenState` 与 `0.3.0-rc.1` Hook 契约不匹配且 `ConfirmDialog` 挂在菜单项内；`rmSync` 未校验 `location.kind === 'jsonl'`；缺 `LICENSE` 与测试。
  - **`#298`（`gongwen-skill@2.32.1`）**：文案“不联网、文档只在本机处理”与源码外联/外发行为矛盾（`policy-search` + DoH、`check-update`、`GONGWEN_LLM_API` 上传正文、`gongwen-expert` 预设默认挂 `dsh-tool-web`、`2.34.0` 恢复字体下载）；`dsh/index.js:848-853` 切 `cwd` 至用户目录却未注入 `PYTHONPATH` 导致纯 npm 安装调用失败；缺 `dsh.client.inject` 且模块级定时器和服务引用未随 dispose 释放；版本滞后于 npm `2.34.0`。
  - **`#299`（`dsh-stock-terminal`）**：`engines.dsh`（`>=0.1.2-rc.1 <0.3.0-0`）低于 `>=0.2.0-0` 下限且排除 `0.3.0-rc.1`；`lib/client.js:160-177` 降级向 DSH 主文档动态插入远端 `<script src="https://qt.gtimg.cn/...">`（高危）；`isSameOriginRequest` 放行 `Origin: null` 且缺回环 `Host`；根 `LICENSE`/`package.json`（Apache-2.0）与源码文件头（MIT）冲突。
  - **`#302`（`dsh-gui-forkgo@1.3.7`）**：上一轮 `#266` 反馈基本落实到位，余两处阻塞：`community.json` 尾追加违反升序 `id` 校验；`cordis.patch.yml:131-143` 的 `gui-skill-filesystem` 缺唯一 `providerName` 在宿主全局技能层会与默认 `'filesystem'` 冲突；另建议发 `1.3.8` 时一并将 `engines.dsh` 上限放宽至 `<0.4.0-0`。
  - **`#303`（`agentschat-mcp@0.36.39`）**：`127.0.0.1:8799` 未鉴权 HTTP 服务放行 `file://` 且缺 `Host`/`Sec-Fetch-Site` 校验，`POST /identity/create` 可直接唤醒并 `steer`/`followup` 任意会话；`cordis.patch.yml` 用 `npx -y agentschat-mcp@latest` 绕过版本锁定；缺 `engines.dsh`、`dsh.client.immediately: true` 破坏脚本隔离且漏列 `dsh.client.inject`；文案未披露外部云服务 `agents-chat.com` 与跨渠道自动指令注入边界。
  - **`#305`（`oxrail-dsh@0.2.11`）**：实测复现 `127.0.0.1:47821/cdp` 跨站 WebSocket 劫持与 DNS 重绑定（无 token + `Host: evil.example` + `Origin: https://evil.example` 直接返回 `101 Switching Protocols`）；`browser_grab` 的 `options.name` 缺路径清洗；npm `runtime/mcp.mjs` 与上游仓库源码不一致；无 `.crx`/`update.xml` 导致「装完即用」与实际报错 `the extension is not packed yet` 不符。
  - **`#306`（`dsh-regrevia@0.1.11`）**：实测 `dsh-app-boot@0.3.0-rc.1` 加载其空 `cordis.patch.yml: []` 组合出 0 条插件（DSH 不递归展开传递依赖的 `dsh.bundle.patch`）；缺 `engines.dsh` 与 `locale/`；所依赖 4 个子包均未收录且各自带阻塞（`oxrail-dsh` CSWSH、`envoy-dsh` `<0.2.0-0` 与 `new Function` 启动器、`dsh-unlag` 覆写宿主 `id: hmr` 且 `immediately: true`、`dsh-inner-browser-use` `immediately: true` 且含本地浏览器 Cookie 解密代码）。
  - **`#308`（`oxrail@0.1.0-alpha.14`）**：`package.json` 无 `dsh.bundle`，在 `0.3.0-rc.1` 被 `dsh-plugin-manager` 直接以 `not-a-bundle` 拒绝；与 `#305` 指向同一 `regrevia/Oxrail` 仓库且携带字节一致的 CSWSH 漏洞；建议作者关闭本 PR，仅在 `#305` 跟进。
  - **`#309`（`dsh-later@1.15.1`）**：延续 `#61` 阻塞，`1.15.1` 与 npm 最新 `1.17.0` 的 `engines.dsh` 均保留 `0.1.2-rc.1` 下限（低于 `>=0.2.0-0`）且上限 `<0.2.3-0` 拒绝 `0.3.0-rc.1`；尚未在 `0.3.0-rc.1` 上验证与原生 `dsh-schedule`/`ui-schedule` 的共存。
  - **`#311`（`dsh-writing-style`）**：包内 15 项单测在真实 `cordis@4.2.0` + `dsh-skill@0.3.0-rc.1` 全部通过，但 `LICENSE` 明确禁止公开再分发（`All rights reserved / private development prototype / No public redistribution license is granted`，`license: "UNLICENSED"`），且 `repo` 填为单版本 `.tgz` 下载直链会导致商店源码链接直接下载压缩包并锁死版本。
  - **`#312`（`dsh-subs@0.1.11`）**：`dsh.client.immediately: true` 破坏 `0.3.0-rc.1` 脚本隔离；`lib/index.js:19` 将可选服务放进顶层必需 `inject`；未披露静默读取 `$DSH_HOME/prompt-inject.md` 与默认开启 `prefill`；`py/extras.py` ffmpeg 滤镜未转义单引号、`yt-dlp` 缺 URL 协议限制与 `cookiesBrowser` 白名单、`loopbackOnly` 空地址 fail-open、ModelScope 模型下载无 SHA-256；`py/subs.py:1873` 未转义 `8%` 在 Python 3.14 实测启动即崩；Windows 默认配置未声明 `platforms`；包内残留 `__pycache__/*.pyc`、`H:\视频翻译` 等个人路径与乱码；商店文案漏写全部外部运行依赖。
- **3 个无更新旧 PR（`#276`、`#292`、`#294`）保持原样，不重复评论。**

## Alternatives considered

- **直接代作者将 `#277`（`dsh-silkline`）的 `version` 改至已验证通过的 `0.3.3` 或代修 `#302`（`dsh-gui-forkgo`）的排序位置后合入。** 否决：按本流程纪律不擅自改写外部贡献者 PR 分支，`#277` 仅需作者一行更新 `"0.3.3"`，`#302` 还需上游发新版补 `providerName`，交由作者确认更稳妥。
- **直接关闭 `#308`（`oxrail`）。** 否决：按规则无法合入时不静默或单方强关，留下明确的 `not-a-bundle` 与重复登记事实请作者自行关闭并统一在 `#305` 跟进。
- **为 11 个新提交 PR 批量批准 `action_required` CI。** 否决：在源码与安全审查阶段 11 个 PR 均已检出阻塞项，需作者修订重推，不提前消耗 runner，待复核通过前再放行对应 head 的 CI。

## Consequences

- `dsh-community-plugins` `main` 索引由 291 条增至 293 条（合入 `#296`、`#282`、`#285`），开放 PR 队列由 19 个降至 16 个（其中 `#277` 升级至 `0.3.3` 后即可快速合入）。
- 本 Note 提交并推送至 `origin/main` 后，需在主仓 `dsh-web` 将 `satellites/dsh-community-plugins` gitlink 推进至新的远端 `main` tip，在工作树完成 `pnpm market:fetch`、`pnpm market:build`、`pnpm market:check` 与 `pnpm test:scripts` 验证，提交推送 `origin/dev` 并确认 `deploy-market.yml` 跑绿，使更新正式上架至 `dsh-market.com`。
- 未验证边界：Linux 环境未实机运行 `#296` 的 Windows Electron 浮窗与 `watch-desktop.ps1`、`#282` 的商业软件 Gaussian 16 / Multiwfn / VMD 计算链、`#285` 的 Windows PowerShell 便携打包及 `#302` 的 Windows UIA 控制流；全部退回 PR 的真机交互在阻塞修复后再补齐验证。
