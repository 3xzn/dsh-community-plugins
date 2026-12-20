# Agent Note: 2026-12-20 社区插件登记维护轮

Status: implemented

## Problem

本轮处理 `zhu1090093659/dsh-community-plugins` 全部 16 个开放 PR（起始远端 `main` 基线 `5fa19ced`，298 条索引，本机宿主 DSH `0.3.0-rc.4`）。16 个 PR 经核实均无协作者正式 review，且全部只修改 `community.json`；本地用 `scripts/submission-policy.mjs` 对 16 位作者逐个核验，均非封禁贡献者。同轮 `dsh-skins` 的 `#120`、`#116` 处置记录在 `dsh-skins` 仓自己的 Note 中；`dsh-pet` 与 `dsh-presets` 本轮无开放 PR。

按相对上次 `CHANGES_REQUESTED` 的活动情况分为三类：
- **PR 分支有新提交与新评论（2 个）**：`#302`（`dsh-gui-forkgo` 2.2.0 → 2.2.2，head `229b06e3`）、`#290`（`dsh-sixlayer-memory` 2.21.0 → 2.21.1，head `ec8a6011`）。
- **Git URL 条目（`community.json` 无 `npm`/`version`）PR 分支未变但上游默认分支在评审后有新提交（3 个）**：`#276`（上游 `L-jh40/dsh-balance-meter` 12-06 推 `cc725d0e`，0.2.0）、`#292`（上游 `weijiafu14/hush-input` 12-13 推 `d465096b`）、`#297`（上游 `skillful2002/dsh-session-delete` 12-15 推 `7ccf6f76`，v0.1.5）。商店按 `repo` 安装直接消费上游默认分支 HEAD，因此实际安装代码已变，需按上游新 HEAD 复评。
- **其余无新提交、无新评论的 PR（11 个）**：`#294`（`dsh-shipcheck`，上游自 12-04 未变，仅余商店文案阻塞且上轮已授权维护者代补）、`#299`、`#305`、`#306`、`#308`、`#309`、`#312`、`#315`、`#316`、`#318`、`#322`。

仓库侧背景：`Submission policy` 与 `Auto-assign PR reviewers` 两个 `pull_request_target` 工作流自 12 月初起在各仓 PR 上普遍 `startup_failure`（jobs 为 0），均不在 ruleset 必需检查列表内；必需检查只有 `CI` 工作流的 `community index gate, typecheck, test and build`。作者 `z9134` 在 `#290` 留言专门询问能否以 `CI` 绿为准合入。

## Decision

- **代补文案后 squash 合入 1 个 PR，索引由 298 条增至 299 条**：
  - **`#294`（`dsh-shipcheck`，合并提交 `e644abbf`）**：上轮评审已确认代码、安全性与单测通过，唯一阻塞是中英文商店简介未披露前置条件，并明确写明维护者可直接在 PR 分支补齐。本轮按此授权把条目 rebase 到 `origin/main`（`5fa19ced`），仅修改 `description`/`descriptionEn` 补入：需先在同 profile 安装 `github:guo6x/dsh-pilot`（提醒 npm 同名 `dsh-pilot` 为 `Viger1` 的另一不兼容包）、宿主机 `Node >= 22` 与本机 Edge/Chrome、未预装时仅 `shipcheck_history` 可用而其余 4 个工具与面板运行报错、Web 面板接口仅限本机回环同源。核实上游 `master` 与 tag `v0.4.2` 均为 `a04a23c`，与上轮一致；上游 5 组测试（`core`、`runtime-lifecycle` 10/10、`plugin-contract`、`client-contract`、`socket-fence`）与本地完整 CI 步骤（`community:check` 299 条、脚本测试 21/21、typecheck、vitest 8/8、build）全过，合并后条目位于 `dsh-sherlock` 与 `dsh-sidebar-suite` 之间、严格升序。用直接 URL 加 `--force-with-lease` 推到 `guo6x/dsh-community-plugins` 的 `submit/shipcheck-v042`（新 head `100ff29`），未改动 `origin` 配置。提交 `APPROVED` review（`6428506218`）覆盖旧 `CHANGES_REQUESTED`，GitHub CI（run `50585423837`）自动触发并跑绿（19s），确认必需检查 `success` 后 squash 合并（`e644abbf`，299 条）。
- **对 5 个有实质新代码或新证据的 PR 提交 `CHANGES_REQUESTED`（均保持开放）**：
  - **`#290`（`dsh-sixlayer-memory@2.21.1`，review `6428486356`）**：`isSafeSpec` 白名单与 `installPart` 已修复（81 个元字符用例拦截、mock spawn 0 次调用），QQ 桥默认关闭（`lib/memory/qq.js:92`）、披露补齐、ulid 溢出与流式哈希均落实（`p43` 46/46 本地通过）。残留阻塞：`uninstallPart`（`lib/parts/installer.js:358-368`）未过 `isSafeSpec` 即把 `target` 传给同一 `runCliStreaming`，主会话独立 mock `spawn` 复现 `pkg&calc` 原样进入 `["plugin","--profile","desktop","remove","pkg&calc"]`，Windows 下经 `cmd.exe /c`（第 144 行）仍有命令注入面。评论同时给出非阻塞建议（`tools/p38.mjs:13` 改为 `./keys.mjs`、非 win32 跳过 PowerShell 桌面测试、`locale` 中 edge-tts 归类与 `sherpa-onnx-node`/`@andresaya/edge-tts` 前置说明），并回复作者：仓库 `pull_request_target` 故障非本 PR 引起也非必需检查，本地政策检查已通过，修好卸载校验发新版同步 `version` 后 CI 绿即可合入。
  - **`#302`（`dsh-gui-forkgo@2.2.2`，review `6428490795`）**：上轮 `Window` 模型侧 `grant` 后门已删、接管 60 分钟文案一致、`engines.dsh` 收紧为 `>=0.2.0 <0.4.0-0`，包内 exe 与 tag `v2.2.2`（`34941d4`）字节一致、上游 CI 三 job 绿。新回归阻塞：`bridge.js:185` 把首项改为 `拒绝（推荐）` 后 `bridge.js:193` 的 `intent.reject` 仍是 `拒绝`，宿主 `userQuestions.ask` 在 `dsh-user-questions/lib/index.js:835` 抛 `BAD_INTENT`、卡片不分发（主会话用宿主真实 `UserQuestionService.prototype.ask` 复现 `dispatch` 0 次；改 `reject: LABEL_DENY_RECOMMENDED` 单行后通过且默认选中拒绝、四选项映射正确），导致新装用户无法授权任何应用。一并要求同版修复：「仅本次允许」写盘永不过期而 `authz_gate` 不查 `scope`、卡片不显示实际授权 `appId` 路径、`bridge.js:183` 与 `DETAIL.md:55,84` 过度承诺及 `DshGuiGuard` 开机自启（`isolated.rs:252`）/凭据/`inject` 说明缺失；非阻塞提示 `arg_f64` NaN 死循环风险与 `SetCursorPos` 平滑轨迹钩子交互。因本地闸门阻塞，未放行 fork `action_required` CI（run `50439205029`）。
  - **`#276`（`dsh-balance-meter`，上游 `cc725d0e`，review `6428510518`）**：4 项阻塞均未修——`package.json:14` 仍有 `prepare: tsdown`；`src/routes.ts:88` 个人路径写日志、`src/service.ts:995` `C:\Users\lin\.dsh` 回落与扫盘、`localStorage` 诊断与旧仓库 README 残留；用现网官方价格页 HTML 实测 `fetchPricing()` 仍返回 `pricing table not found`，回落旧价与现价偏差达 6–12 倍（pro 缓存命中）且无测试；商店文案仍写未实现的「花费分桶明细」与未收录的 `dsh-display-polish` 同装，未披露 `DEEPSEEK_API_KEY` 必需与外网请求。指纹新功能仅本地哈希不外发原文，非阻塞；PR head 仍缺必需 CI。
  - **`#292`（`hush-input`，上游 `d465096b`，review `6428510867`）**：上轮跨站暴露（`index.js:523` CORS `*`、`python/server.py:68-70` 对回环 IP 免令牌 + `:86` `allow_origins=["*"]` 使 `HUSH_LAN_TOKEN` 对浏览器跨站无效、`/ws/stream` CSWSH）、`immediately: true`（`package.json:43`）、缺 `platforms`/`engines.dsh`/端口硬编码/uvicorn 孤儿进程均未修。新阻塞：`python/server.py:225,453-464,622-623` 与 `index.js:620`（`save_clip=1`）让录音片段默认写入 `~/.hush-input/clips/`（最多 200 个/24 小时）且不受 `HUSH_SAVE_CLIPS` 控制，与 README 和商店「不落盘」直接矛盾；`<hush-audio>` 本机路径标签进入真实聊天与远端模型而宿主无对应解析（0 命中）；`speech/transcribe` 严格返回 schema 剥掉 `clipId`；与官方语音 bundle 在 `conversation.input.activity` 单槽位冲突。另实测当前 PR 合并进最新 `main` 触发 `validateEntries` 失败（`omni-desktop-mcp comes before hush-input`），要求 rebase 并把条目移到 `hpc-web-copilot` 与 `local-browser-mcp` 之间。
  - **`#297`（`dsh-session-delete`，上游 `7ccf6f76` v0.1.5，review `6428511078`）**：弹窗移至 `shell.overlay` 与 `api-session/removed` 广播已修好（本地 11 项后端 + React 19/jsdom 前端测试全部通过），但 `package.json:30` `engines.dsh` 仍为 `<0.3.0-0`（0.3.0-rc.4 安装会被宿主拒绝回滚）；`lib/client.js:310` 仍把 `useMenuOpenState` Hook 当数组导致点菜单不关菜单；`index.js:109-117,159-161` 未校验 `location.kind` 直接 `dirname` 后递归 `rmSync`（非 jsonl 共享目录连坐删除无关文件，单测复现），SQLite `stat()` 无 `location` 时活跃会话 `force` 删除跳过 `rmSync` 却返回 `deleted: true`；仍无 `LICENSE`/`license` 字段/测试。商店文案三处失真（悬停垃圾桶、自动跳新会话、泛化确认框）与「仅限本机回环」绝对化表述未改，且与已收录 `dsh-delete-session`（默认回收站可还原）id/名称仅语序颠倒、文案原句重合，建议改名或首句突出无回收站直删差异；同时更正上轮 `dsh.client.inject` 非阻塞建议的概念误述。
- **其余 10 个无更新旧 PR（`#299`、`#305`、`#306`、`#308`、`#309`、`#312`、`#315`、`#316`、`#318`、`#322`）保持原样开放，不重复评论，不合并也不关闭。** 其中顺带核查了上游静默发布：npm `dsh-invest-workbench@1.0.3` 顶层仍无 `engines.dsh` 且 `#315` 仍指向 1.0.2；npm `dsh-later@1.20.0` 虽新增 `>=0.3.0-rc.1 <0.4.0-0` 区间但 `engines.dsh` 下限仍含 `>=0.1.2-rc.1`（低于准入线）且 `#309` 仍钉 `1.15.1`，均维持原阻塞。

## Alternatives considered

- **把 `#290` 的 `uninstallPart` 缺口降级为非阻塞建议，先合入 2.21.1。** 否决：它与上轮阻塞 1 是同一个 Windows `cmd.exe /c` 汇点，商店又按精确 `version` 安装 2.21.1，先把已知命令注入缺口推上商店违背权限安全闸门；作者发版响应快，补一行校验与单测成本低。
- **对 `#302` 只提 2.2.2 的 `BAD_INTENT` 回归，把授权范围/文档失实留到以后。** 否决：「仅本次允许」永不过期与上轮拦下的「60 分钟弹框写本次会话」是同一授权文案失真类问题，正在改的又是同一个授权卡文件，趁同一补丁版本一起对齐成本最低。
- **由维护者代改 `#276`/`#292`/`#297` 的 `community.json` 文案后直接合并（如 `#294` 那样）。** 否决：这三个都是 Git URL 条目，商店直接拉上游代码，阻塞在上游代码本身（价格解析与兜底价错误、跨站调用与默认落盘、`engines.dsh` 排除当前宿主与误删风险），改索引文案无法消除。
- **因多日未更新而批量关闭 `#308` 等 `CHANGES_REQUESTED` PR 或在无新提交时反复催更。** 否决：遵循本仓历次收录轮与闸门惯例，未回应的阻塞保持开放状态由贡献者决定跟进节奏，`#308` 非 bundle 重复条目的关闭建议已在 12-14 评审中写明，不重复发声。
- **在本地闸门已判阻塞的 PR 上提前批准 fork `action_required` CI。** 否决：延续 12-14 与 12-19 轮惯例，只在确认可合入或合入前放行必需 CI。

## Consequences

- `dsh-community-plugins` `main` 索引由 298 条增至 299 条（新增 `dsh-shipcheck`），开放 PR 由 16 个降至 15 个。`#276`、`#290`、`#292`、`#297`、`#302` 均带最新 `CHANGES_REQUESTED` 等待作者修订；其余 10 个旧 PR 状态不变。
- 本 Note 提交推入 `origin/main` 后，主仓 `dsh-web` 需把 `satellites/dsh-community-plugins` 的 gitlink 移到包含本轮合并与本 Note 的远端 `main` tip，并单次重建 `market/dist` 作为同一提交推送 `origin/dev`（市场输入 `community` 映射本仓根目录 `.`，`community.json` 变更属于内容变更），确认 `deploy-market.yml` 跑绿后商店完成上架。`dsh-skins` 本轮仅改 `.agents/notes/`，不涉及其市场输入目录 `skins/`，不动其 gitlink。
- 仓库级待办（交 owner 人工核查，不属于 PR 代码问题）：`Submission policy` 与 `Auto-assign PR reviewers` 的 `pull_request_target` 工作流跨仓 `startup_failure`（jobs 为 0、YAML 静态检查未见语法错误、`actions/permissions` 正常），疑似平台/账号层面对 `pull_request_target` 触发的启动限制；在恢复前继续用本地 `submission-policy.mjs` 与本地 `community:check` 补足闸门。
- 未验证边界：本机为 Linux，未在 Windows 真机验证 `dsh-sixlayer-memory` 的 `cmd.exe /c` 行为、`dsh-gui-forkgo` 的 UIA/键鼠弹框/平滑轨迹与 `IsolatedSession` 守护清理；未在浏览器 GUI 点击运行 `#294`；未调用真实 LLM 改稿、微软 Edge TTS、QQ WebSocket 或云端 ASR 外联；`#292` 的 Python DSP 单测因本机缺 `scipy` 未运行，`#302` 的 `SetCursorPos` 与物理钩子交互未实机验证。
