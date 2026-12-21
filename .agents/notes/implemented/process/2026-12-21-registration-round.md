# Agent Note: 2026-12-21 社区插件登记维护轮

Status: implemented

## Problem

`zhu1090093659/dsh-community-plugins` 的开放 issue [#324](https://github.com/zhu1090093659/dsh-community-plugins/issues/324) 由 `yes-this-app` 申请登记 Git 安装插件 `dsh-plugin-tongkuan`。该插件没有发布到 npm，申请希望以仓库默认分支作为安装来源，并给出了中英文商店文案。登记前基线为 `origin/main` `e04e412`，目录 299 条。

## Decision

- 核对上游仓库 `yes-this-app/dsh-plugin-tongkuan` 为公开仓库，默认分支 `main` 的 `package.json` 当时为 0.7.38，`cordis.patch.yml` 挂载 `dsh-plugin-tongkuan`，README 说明四个工具按需读取公开目录、查询在本地匹配、离线回退缓存或内置数据。登记条目按申请的 `id` 升序插在 `dsh-plugin-restart-button` 与 `dsh-plugin-upgrader` 之间。
- 条目保留申请中的 `id`、`name`、`nameEn`、`author`、`repo`、`category: utility` 与双语描述；因未发布 npm，不写 `npm` 和 `version`，商店按 `repo` 安装 Git 默认分支。描述明确生成成品仍需其他工具且可能收费，避免把查找与改写说明误解为已包含制作能力。
- `pnpm community:check` 通过（300 条），`node --test scripts/community-index.test.mjs` 13/13，`pnpm test` 8/8，`pnpm typecheck` 通过；`git diff --check` 无空白问题。提交 `7149015` 只增加 `community.json` 的 10 行。

## Alternatives considered

- 等待上游发布 npm 再登记：Git 条目本来就受目录支持，申请也给出了上游默认分支的安装与宿主加载复测，不必强制等待 npm 发布。
- 填写当前 `package.json` 的 0.7.38 作为 `version`：目录校验要求 `version` 与 `npm` 成对出现，而该包是私有包，不能把仓库版本伪装成 npm 版本。
- 删去可能收费提示：这是用户可见且与上游 README 的边界一致，保留更准确。

## Consequences

- 社区目录由 299 条增至 300 条，`dsh-plugin-tongkuan` 以 Git 仓库为安装源。主仓 `dsh-web` 需要把 `satellites/dsh-community-plugins` gitlink 推到包含本提交的 `main`，并按主仓市场流程重建 `market/dist` 内容。
- 验证边界：检查了上游公开元数据、挂载清单与 README，未在这一轮启动独立 DSH profile 调用真实模型或成品工具；插件运行时声明未由本轮独立复测覆盖，沿用申请者报告。
