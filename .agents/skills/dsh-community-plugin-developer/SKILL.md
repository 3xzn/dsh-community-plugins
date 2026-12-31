---
name: dsh-community-plugin-developer
description: 在 dsh-community-plugins 仓开发/登记/维护社区插件索引条目：插件本体留在作者自己的仓库（官方 cordis bundle、仅基于 @deepseek-ai/* NPM SDK），本仓 community.json 只登记元数据与链接，按 id 升序插入，同步重建并提交派生的 index.json（官方 Plugins -> Discover 索引来源），过 pnpm community:check、脚本测试、typecheck、test 后向本仓提 PR；本仓作为 npm 外部行与 submodule gitlink 被 dsh-web 消费，市场内容取 gitlink 钉住的提交而非工作树。当用户要开发社区插件、登记/接入社区插件到 dsh web 创意工坊或 Plugins -> Discover、更新 community.json / index.json、处理插件下架或重上架时使用。
whenToUse: 用户要新建第三方社区插件、把插件登记进社区插件索引、更新 community.json 或 index.json、维护下架/重上架，或询问社区插件如何出现在创意工坊插件目录、dsh-market.com 与官方 Plugins -> Discover。不适用于：皮肤（dsh-skins 的 dsh-skin-developer）、宠物（dsh-pet 的 dsh-pet-developer）、预设（dsh-presets 的 AGENTS.md / CONTRIBUTING.md）、dsh-web 本仓家族插件开发（dsh-web 的 packages/AGENTS.md 与 docs/plugins.md）。
disable-model-invocation: true
user-invocable: true
---

# 社区插件开发者（dsh-community-plugins）

社区插件索引的契约、校验脚本与展示数据都归 [dsh-community-plugins](https://github.com/zhu1090093659/dsh-community-plugins) 仓所有，本文件所在仓即该仓；在 dsh-web 克隆里它是子模块 `satellites/dsh-community-plugins`。字段约束、投稿政策与下架/重上架规则的权威文本是 [CONTRIBUTING.md](../../../CONTRIBUTING.md) 与 [AGENTS.md](../../../AGENTS.md)，本技能只给工作顺序、跨仓边界和已踩过的坑，不整表复述字段定义。索引条目只含元数据与链接，**绝不把第三方插件源码搬进本仓或 dsh-web**。本包保留的 cordis 行是 inert 兼容行，**没有设置页社区插件卡**；条目展示在 dsh-market.com 创意工坊插件目录、GUI 创意工坊插件分类，以及满足版本条件时的官方原生 `Plugins -> Discover`。

## 1. 插件本体（在作者自己的仓库完成）

- 插件本体在贡献者自己的仓库按官方 cordis bundle 标准实现：`package.json` 的 `dsh.bundle.patch` 指向 `cordis.patch.yml`，`dsh.client` 声明浏览器半区与 `platform: "web"`，类型与 host 值导入基于 `node_modules` 的 `@deepseek-ai/*` NPM SDK（宿主核心包放 `devDependencies`/peer，不放 `dependencies`），禁止引用 DSH 源码 checkout。细则见 dsh-web 的 [packages/AGENTS.md](https://github.com/zhu1090093659/dsh-web/blob/dev/packages/AGENTS.md) 与 [docs/plugins.md](https://github.com/zhu1090093659/dsh-web/blob/dev/docs/plugins.md)。
- 索引只收链接和元数据：`repo` 必须是 `https://` 仓库 URL，不能带空白或 shell 元字符（市场会把它拼进 shell 命令）；`npm` 必须是合法 npm 包名（未发布到 npm 的包省略 `npm`，商店按 `repo` 安装）。完整校验正则与逻辑看 [scripts/community-index.cjs](../../../scripts/community-index.cjs)。
- 收录评审会核对上游源码与维护状态：商店展示文案 `description` / `descriptionEn` 中关于默认行为、权限、平台或宿主兼容范围的宣称，必须对照上游当前源码与发布信息确认，不能凭 README 自述或标题下结论（规则见 [AGENTS.md](../../../AGENTS.md)）。

## 2. 登记 / 更新条目（命令在本仓根目录执行）

1. 按 `id` **升序插入位置**在 `community.json` 数组中插入或修改**一个**对象，不要尾部追加，不要重排或重格式化其它条目，保持 UTF-8 与 LF 行尾、每条一个对象的既有排版（见 [CONTRIBUTING.md](../../../CONTRIBUTING.md)）。数组顺序即商店目录顺序，按 id 就位也能减少并发登记的合并冲突。
2. 关键字段边界（完整规则以 `CONTRIBUTING.md` 与 `scripts/community-index.cjs` 为准）：
   - 必填：`id`、`name`、`nameEn`、`author`、`repo`；`category` / `subcategory` 可选，但 `subcategory` 只在 `category` 已填时接受，合法枚举以 `scripts/community-index.cjs` 中的 `CATEGORIES` 与 `SUBCATEGORIES` 为准。
   - **要进官方 `Plugins -> Discover` 必须有精确 `npm` + `version`**：`index.json` 生成器（`scripts/build-market-index.mjs`）为 Discover 产出 `manifest/plugin-market-index.json` 消费的数据，安装时按 `<npm>@<version>` 执行 `pnpm add`。`version` 必须是精确 SemVer（如 `1.2.3`，不能是范围或 tag）且与 `npm` 同时出现、对应 `repo` 的发布版本；缺 `npm` 或缺精确 `version` 的条目留在创意工坊目录，但不会进入 Discover 版本化索引。
   - 兼容性声明（如 `engines.dsh` 范围）要与上游当前发布一致：优先开放下界范围而非锁死单个版本或加上界，避免宿主判定不满足而把商店条目变成永远装不上的条目（见 `CONTRIBUTING.md`）。
   - 投稿账号若在 [.github/submission-policy.json](../../../.github/submission-policy.json) 的封禁名单内，会被 `submission-policy.yml` 直接关闭；可用 `node scripts/submission-policy.mjs --list` 查看当前策略。
3. **同步派生的 `index.json` 并跑本仓门禁**（`index.json` 是入库文件，`community:check` 会检查它的漂移；只跑 `community:check` 而不先重建会在改过 `community.json` 后直接报 `index.json is stale`）：

```sh
pnpm install
pnpm market-index:build
pnpm community:check
node --test scripts/community-index.test.mjs scripts/submission-policy.test.mjs
pnpm typecheck
pnpm test
pnpm build
```

4. 提交时把 `community.json` 与重新生成的 `index.json` 一起按精确路径暂存提交（不要 `git add -A` 带走无关文件），commit message 用 Conventional Commits（如 `feat(community-plugins): add <id>`）且禁 emoji。PR 开在 **`dsh-community-plugins`**（不是 `dsh-web`）；dsh-web 的 `reject-non-content-pr.yml` 会把投错仓的社区索引 PR 关闭并指向本仓。

## 3. dsh-web 这一侧（消费方式、市场构建与 gitlink 顺序）

- **dsh-web 怎样消费本仓**：
  - 插件运行时：dsh-web 聚合包 `dsh-web-all` 以精确版本依赖已发布的 `@linxin666/dsh-client-ui-community-plugins` npm 包（作为 `rows:` 外部行，行是 inert 兼容行），不靠 submodule 源码运行界面。
  - 市场内容：dsh-web 按 `market-inputs.lock.json` 把 `community` 输入映射到 `satellites/dsh-community-plugins` 的内容路径 `.`（仓根），并从 **submodule gitlink 记录的提交 SHA** 物化内容到 `.market-inputs/`（git-ignored），再由 `scripts/market-build` 派生 `manifest/plugins.json` 与官方 Discover 索引 `manifest/plugin-market-index.json`。
  - `pnpm market:fetch`：在 dsh-web 根执行，按 gitlink SHA 物化 pinned 内容。子模块工作树 HEAD 正好等于 gitlink 时直接复制工作树；否则下载该 gitlink 提交的 tarball（子模块停在别的分支或领先 gitlink 时，默认会提示并忽略未钉住的工作树改动）。
  - `pnpm market:fetch --local`：仅本地预览用，强制读取子模块当前工作树（哪怕偏离 gitlink）。由此产生的 `market/dist` 来自未钉住内容，**不能提交也不能当作 pin 验证通过**。预览完要恢复正式状态，重新运行不带 `--local` 的 `pnpm market:fetch` 并重跑 `pnpm market:build`。
- **本地预览与 pin 校验（在 dsh-web 根执行）**：
  - 本地看市场效果：确认子模块已初始化后 `pnpm market:fetch && pnpm market:build`（要读未提交/未对齐 gitlink 的子模块改动才加 `--local`）。
  - 校验钉版一致性：`pnpm market:fetch` 后跑 `pnpm market:build && pnpm market:check`（可加 `pnpm market:fetch --check` 确认 `.market-inputs` 缓存都在 pin 上）。`market:check` 会先验证 `.market-inputs` 缓存与 gitlink pin 一致，再对比内存重算结果与本地 `market/dist`；因此 `--local` 写入的 off-pin 缓存会让 `market:check` 失败——这是防误提交保护，不是脚本坏了。
  - `market/dist/` 和 `lib/` 在 dsh-web 都是 **git-ignored 构建产物，绝不提交入库**。生产站 `dsh-market.com` 的更新链路是：卫星改动合并并推送到本仓远端 -> dsh-web 移动 `satellites/dsh-community-plugins` gitlink 并推送到 `dev` -> [.github/workflows/deploy-market.yml](https://github.com/zhu1090093659/dsh-web/blob/dev/.github/workflows/deploy-market.yml) 构建试穿壳、拉 pinned 输入、生成并校验 `market/dist`、跑 `test:scripts` 后部署 Worker。dsh-web 侧细则见 [docs/market-and-satellites.md](https://github.com/zhu1090093659/dsh-web/blob/dev/docs/market-and-satellites.md)。
- **推送顺序铁律（三步缺一不可）**：先在 `dsh-community-plugins` 提交 -> 把该提交推送到本仓远端（本仓 `main` 分支规则集下，无直推权限的贡献者走 PR 合入；规则见 [dsh-web CONTRIBUTING.md](https://github.com/zhu1090093659/dsh-web/blob/dev/CONTRIBUTING.md)） -> 回 dsh-web 更新并提交 `satellites/dsh-community-plugins` gitlink。只存在于本地的卫星提交一旦被写进已推送的 dsh-web gitlink，任何全新克隆和 CI 按 SHA 拉 tarball 都会 `HTTP 404`；本地因为直接复制子模块工作树会假绿。dsh-web 的 gitlink pre-push 守卫会拦截未推送的 gitlink。
- **技能/文档类提交也移动 gitlink 吗**：`community` 在 `market-inputs.lock.json` 里的路径是 `.`，所以任何本仓提交都会改变市场输入 SHA；只改 `.agents/` 或文档的提交不改变 `community.json` 派生的市场清单字节，但更新 gitlink 时仍须先推卫星、再在 dsh-web 跑 `pnpm market:fetch && pnpm market:build && pnpm market:check` 验证，且只提交 gitlink 而不提交 `market/dist`。

## 4. 验收清单

- [ ] 插件实现留在作者自己的仓库，本仓 diff 只有该条目的 `community.json` 变更与对应的 `index.json` 重建结果（无全文件重排、无第三方源码）
- [ ] 条目按 `id` 升序就位，商店文案与 `engines.dsh` 声明已对照上游当前源码/发布核实
- [ ] 若需出现在 `Plugins -> Discover`，`npm` 与精确 SemVer `version` 已填写且与发布版本一致
- [ ] 本仓 `pnpm community:check`、脚本测试、`pnpm typecheck`、`pnpm test` 全部通过
- [ ] PR 开在 `dsh-community-plugins`，未触碰 `submission-policy.json` 封禁规则
- [ ] 需要上架到市场时：卫星提交已在远端 `main` 可达后，才在 dsh-web 移动 gitlink；`pnpm market:fetch && pnpm market:build && pnpm market:check` 通过且 `git ls-files market/dist` 为 0

## 5. 常见坑

- **去 GUI 设置页找「社区插件」卡**：该卡已不存在；去创意工坊插件分类、dsh-market.com 或（带精确 `npm`+`version` 时）官方 `Plugins -> Discover` 看条目。
- **尾部 append `community.json` 或整文件重格式化**：违反升序约定、制造并发冲突和超大不可审 diff；按 `id` 插入点做单条最小 diff。
- **改了 `community.json` 只跑 `pnpm community:check`**：`community:check` 含 `build-market-index.mjs --check`，`index.json` 未重建会直接报 stale；先跑 `pnpm market-index:build` 并一起提交 `index.json`。
- **想进 Discover 却只填 `npm` 或写 `version: "^1.2.3"` / `"latest"`**：Discover 安装吃精确 `<npm>@<version>`，非精确版本会被排除在 `index.json` 的版本化插件清单外。
- **在 dsh-web 根跑 `pnpm community:check`**：这是本仓脚本，必须先进入 `dsh-community-plugins`（或 `satellites/dsh-community-plugins`）目录执行。
- **子模块停在 detached/旧提交却以为 `market:fetch` 会读它**：默认 `market:fetch` 读 gitlink pin，不读偏离 pin 的工作树；本地预览显式用 `--local`，正式校验前重新跑默认 `market:fetch`。
