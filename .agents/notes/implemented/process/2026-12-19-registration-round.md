# Agent Note: 2026-12-19 社区插件登记维护轮

Status: implemented

## Problem

本轮处理 `zhu1090093659/dsh-community-plugins` 全部 18 个开放 PR（起始 `main` 基线 `5217f05`，297 条索引，宿主 DSH `0.3.0-rc.4`）。18 个 PR 经核实均无协作者正式 review、全部只修改 `community.json`，其中 12 个自 2026-12-17 轮 `CHANGES_REQUESTED` 后无新提交也无新评论（`#276`、`#290`、`#292`、`#294`、`#297`、`#299`、`#305`、`#306`、`#308`、`#309`、`#312`、`#315`）；本轮有新活动 6 个：反馈更新 `#302`（`dsh-gui-forkgo@2.2.0`）、`#316`（`dsh-whip-supervisor@0.2.0`），新登记 `#318`（`@ziyingzhishang/dsh-codex-style@1.15.9`）、`#321`（`dsh-next-hint`，无 npm）、`#322`（`dsh-arknights-skins@0.3.3`），以及版本升级 `#320`（`dsh-session-overlay` 0.1.19 → 0.1.21）。

## Decision

- **squash 合入 2 个通过全部门禁的 PR，索引由 297 条增至 298 条：**
  - **`#320`（`f1f76c2`，`dsh-session-overlay@0.1.21`）**：npm 0.1.20/0.1.21 均存在，0.1.21 shasum `2e6849bf...`、gitHead `54861f78...` 与上游 main 头提交一致；PR 描述的 0.1.20 回归修复（long-poll 失败重试）、openSession 重试、200ms 滚动节流与源码一致；`engines.dsh >=0.3.0-rc.1` 覆盖当前 0.3.0-rc.4，`dsh.client.inject` 4 个包与 win32 平台声明在宿主存在；CI 在 head `95c1e83` 通过。非阻塞建议已写入评论（`descriptionEn` 缺兼容范围、重试缺行为用例、提交信息前缀）。
  - **`#321`（`5ec3858`，新增 `dsh-next-hint`）**：三性评估通过——输入框回合结束后的 ghost 文本下一句建议，索引内无同类插件；插件 0.5.0（MIT，上游 main `646bc3c`，npm 未发布、按 CONTRIBUTING 省略 `npm/version` 走 repo 安装），本地 `node --test` 106 项全过，`npm install github:xiaoshenming/dsh-next-hint#main` 实测可装且无需构建、零运行时依赖；宿主 0.3.0-rc.4 的 `conversation.input.placeholder` chain 槽、`conversation.composer.dock`、`ctx.llm.prepareCall`、`webServer.register` 与 `/api/next-hint` 均核对一致；`evaluatePluginCompatibility` 对 rc.4 通过（经 `@deepseek-ai/dsh-llm` peer 拦截 0.2.x）；放行 CI（run `50198617391`，attempt 2）全绿后合入。插件仓的非阻塞缺陷（菜单检测对 `display: contents` 外层失效、`session.cwd` 应为 `session.header.cwd`、`dsh.engines.dsh` 位置、README 隐私措辞）写入评论。
- **对 4 个仍存在阻塞的 PR 提交 `REQUEST_CHANGES`：**
  - **`#302`（`dsh-gui-forkgo@2.2.0`）**：上轮两处阻塞已修复（条目升序位置、`gui-skill-filesystem` 的 `providerName: gui-filesystem`，npm/tag `v2.2.0` 一致、15 项 Rust 单测与 CI 全绿）；但 `rust/src/tools/window.rs:387-408` 的 `Window(mode="authz", action="grant")` 可由模型直接写入 allow/always 授权，与 `docs/DETAIL.md:32`「工具里没有给自己授权的捷径」矛盾（`main.rs:174-195` schema 对模型开放该模式）；`control.rs:126-136` 弹框文案「本次会话」与 60 分钟持久授权不一致；建议 `engines.dsh` 上界改 `<0.4.0-0`。
  - **`#316`（`dsh-whip-supervisor@0.2.0`）**：上轮三项阻塞基本落实（每轮 abort、dispose 清理、冷却/默认模型文案），npm/tag 一致、20 项单测通过；但 `index.js:518-521` 的 `agent/turn-stopping` 直接 `await st.inflight` 未接 hook `signal`，用户取消本轮后旧催促仍会 `agent.steer()` 并被宿主改投 next-turn 开启新轮；`Config` 字段没有 `.volatile()`，宿主设置页不会渲染表单，商店文案「设置页表单修改」不成立（且 `normalizeConfig` 未读 Volatile 对象）；PR 描述仍是 0.1.3 旧文案。
  - **`#318`（`dsh-codex-style@1.15.9`）**：npm/tag 一致，但插件 `src/dom-contract.js` 的 59 个宿主 CSS Modules 编译类名在 0.3.0-rc.4 宿主产物 0 命中（宿主已换为 `hHd-Xa_*`、`pI_x6G_*` 等），且未声明 `dsh.engines.dsh`，安装门禁无法拦截；图标侧栏等布局会静默失效，商店文案仍以图标侧栏为卖点且缺兼容范围与主题互斥披露。
  - **`#322`（`dsh-arknights-skins@0.3.3`）**：npm/tag/Release 一致、13 项上游测试通过、0.3.0-rc.4 API 与类名自动重映射核验通过；但上游 `package.json:69` 的 `dsh.client.immediately: true` 违反 0.3 宿主阶段一契约（脚本隔离下报错并首屏预取 554KB 脚本，沿用 #312/#303 先例），且商店文案未披露全局主题互斥与默认开机动画接管加载页。
- **12 个无更新旧 PR 保持原样开放，不重复评论。**

## Alternatives considered

- **对 `#318` 按作者自述「0.2.x 验证通过」先收录。** 否决：当前宿主与线上安装门禁都是 0.3.0-rc.4，59 个类名 0 命中会让核心布局静默失效且无安装提示，与三性闸门的兼容性要求相悖。
- **对 `#302` 的应用授权捷径只列为建议、先合入 2.2.0。** 否决：模型可绕过用户问答卡自行写入永久授权，属于权限安全边界，且与商店详情页文案直接矛盾。
- **对 `#316` 的跨轮注入只按非阻塞记录。** 否决：用户取消本轮后旧催促会被宿主改投 next-turn 并唤醒新轮，是可复现的行为缺陷；设置页表单表述同样与宿主 0.3.0-rc.4 实际不符。
- **对 `#322` 的 `immediately: true` 先合并再等作者修。** 否决：维护者已在 #312、#303 两次将其列为必改项，本插件开机动画走 `webserver/index-inject`，不依赖阶段一。

## Consequences

- `dsh-community-plugins` `main` 索引由 297 条增至 298 条（新增 `dsh-next-hint`，`dsh-session-overlay` 版本升至 0.1.21），开放 PR 队列由 18 个降至 16 个。
- 本 Note 推送至 `origin/main` 后，主仓 `dsh-web` 需将 `satellites/dsh-community-plugins` 钉版推进至最新远端 `main` tip，与 `satellites/dsh-skins` 的新钉版一起单次重建 `market/dist` 并推送 `origin/dev`，确认 `deploy-market.yml` 跑绿后即上架。
- 未验证边界：本机为 Linux，未在 Windows 桌面宿主或真实 GUI 中挂载验证 `#320`、`#321` 的运行效果；`#316` 的跨轮注入为按插件代码与宿主 `dsh-agent-loop` 源码的本地模拟，未实机复现；`#318` 的类名失配为对宿主 0.3.0-rc.4 产物的静态扫描，未在浏览器运行；全部退回 PR 的插件新版本与 GUI 交互未验证。
