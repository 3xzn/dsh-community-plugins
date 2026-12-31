# dsh-community-plugins Repository Instructions

This repository owns the community plugin index: `community.json` is the single
source of the Workshop store plugin catalog and the dsh-market.com plugin
manifest (`manifest/plugins.json`). Entries carry links and metadata only — this
repository never vendors third-party plugin code.

## Common Commands

```sh
pnpm install
pnpm build
pnpm test
pnpm typecheck
pnpm market-index:build # regenerate tracked index.json from community.json
pnpm community:check   # community.json contract + index.json drift checks
```

## Rules

- `community.json` keeps its entries in ascending `id` order, one entry per
  commit: insert at the id position, never at the tail. Required fields are
  `id`, `name`, `nameEn`, `author`, `repo`; `npm`, `category`,
  `subcategory`, and the descriptions are optional per the validator, but the
  published copy is user-visible and is reviewed as such.
- An entry's `description` / `descriptionEn` are store copy shown to every user.
  Claims about defaults, permissions, or platform support are checked against the
  upstream plugin's current source before merge. See
  [.agents/notes](.agents/notes/README.md).
- Developer workflow: for registering, updating, or reviewing index entries,
  read [dsh-community-plugin-developer](.agents/skills/dsh-community-plugin-developer/SKILL.md)
  or invoke `/dsh-community-plugin-developer` in a session rooted here.
- Use Conventional Commits (`feat(community-plugins): ...`, `fix(...)`,
  `docs(...)`). No emoji in code, comments, documentation, or commit messages.
- The integration branch is `main`.

## Agent Notes

Decision records live in [.agents/notes](.agents/notes/README.md). Read it before
changing how entries are reviewed or merged.

## Comments

- Default to no comment. Keep one only when it explains a non-obvious reason,
  invariant, compatibility or security boundary, or a tool-required directive
  that code and types cannot express.
- Delete comments that restate names or control flow, label sections or tests,
  narrate history, duplicate documentation, preserve commented-out code, or
  instruct agents about workflow. Keep retained comments current and beside the
  code they constrain.
- Preserve shebangs, license notices, generated-file headers, and TypeScript,
  lint, coverage, i18n and test directives, including Given/When/Then test
  structure markers. Never hand-edit generated or vendored comments; change the
  owning source and regenerate.
- Public API JSDoc is optional: retain only contract information not recoverable
  from the signature, types or nearby tests. A TODO needs a concrete owner or
  trigger and is removed once resolved.
