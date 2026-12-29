#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const COMMUNITY_FILE = path.join(ROOT, 'community.json')
const INDEX_FILE = path.join(ROOT, 'index.json')

const PACKAGE_NAME_RE = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/u
const SEMVER_RE = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/u
const DEFAULT_PUBLISH_TIMESTAMP = Math.floor(Date.parse('2026-12-29T00:00:00Z') / 1000)

const CATEGORY_DECLARATIONS = {
  ui: { title: { en: 'UI & Interface', zh: '界面与交互' } },
  agent: { title: { en: 'Agent & Presets', zh: '智能体与预设' } },
  tools: { title: { en: 'Tools & Productivity', zh: '工具与效率' } },
  knowledge: { title: { en: 'Knowledge & Skills', zh: '知识与技能' } },
  integration: { title: { en: 'Integrations & Remote', zh: '集成与远程' } },
  security: { title: { en: 'Security & Policy', zh: '安全与策略' } },
  utility: { title: { en: 'Utilities', zh: '实用工具' } },
  other: { title: { en: 'Other', zh: '其他' } },
}

const LABEL_DECLARATIONS = {
  community: { title: { en: 'Community', zh: '社区插件' } },
  'official-overlap': { title: { en: 'Official Alternative', zh: '官方已提供同类能力' } },
}

const SORT_KEY_DECLARATIONS = {
  rank: { title: { en: 'Catalog Order', zh: '目录顺序' }, order: 'asc' },
}

function cleanText(value) {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

function cleanHttpUrl(value) {
  const text = cleanText(value)
  if (!text) return undefined
  const stripped = text.replace(/^git\+/i, '').replace(/\.git$/i, '')
  try {
    const url = new URL(stripped)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined
    if (url.username !== '' || url.password !== '') return undefined
    if (url.href.includes('?') || url.href.includes('#')) return undefined
    return url.href
  } catch {
    return undefined
  }
}

export function buildCommunityMarketIndex(entries) {
  const plugins = []
  const seen = new Set()
  let rank = 1

  for (const item of entries) {
    const name = cleanText(item?.npm)
    const version = cleanText(item?.version)
    if (!name || !PACKAGE_NAME_RE.test(name) || seen.has(name)) continue
    if (!version || !SEMVER_RE.test(version)) continue
    seen.add(name)

    const enTitle = cleanText(item.nameEn) ?? cleanText(item.name) ?? name
    const zhTitle = cleanText(item.name)
    const title = zhTitle && zhTitle !== enTitle ? { en: enTitle, zh: zhTitle } : { en: enTitle }
    const enDesc = cleanText(item.descriptionEn) ?? cleanText(item.description)
    const zhDesc = cleanText(item.description)
    const description = enDesc
      ? (zhDesc && zhDesc !== enDesc ? { en: enDesc, zh: zhDesc } : { en: enDesc })
      : undefined
    const author = cleanText(item.author)
    const repoUrl = cleanHttpUrl(item.repo)
    const category = typeof item.category === 'string' && Object.hasOwn(CATEGORY_DECLARATIONS, item.category)
      ? item.category
      : 'other'
    const labels = ['community']
    if (item.officialOverlap !== undefined) labels.push('official-overlap')
    const publishTimestamp = typeof item.publishTimestamp === 'number'
      && Number.isInteger(item.publishTimestamp)
      && item.publishTimestamp >= 0
      ? item.publishTimestamp
      : DEFAULT_PUBLISH_TIMESTAMP

    plugins.push({
      name,
      title,
      ...(description ? { description } : {}),
      ...(author ? { author } : {}),
      ...(repoUrl ? { repository: { url: repoUrl } } : {}),
      metadata: {
        category,
        keywords: item.subcategory ? [String(item.subcategory)] : [],
        labels,
        sortKeys: { rank: rank++ },
      },
      versions: [
        {
          version,
          publishTimestamp,
          source: { type: 'npm' },
        },
      ],
    })
  }

  return {
    format: 1,
    title: {
      en: 'DSH Community Plugins',
      zh: 'DSH 社区插件索引',
    },
    description: {
      en: 'Versioned community packages curated by dsh-community-plugins for DSH native Discover.',
      zh: '由 dsh-community-plugins 维护、可直接接入 DSH 原生「发现」页签的版本化社区插件索引。',
    },
    metadata: {
      categories: CATEGORY_DECLARATIONS,
      labels: LABEL_DECLARATIONS,
      sortKeys: SORT_KEY_DECLARATIONS,
    },
    plugins,
  }
}

function main() {
  const check = process.argv.includes('--check')
  const entries = JSON.parse(fs.readFileSync(COMMUNITY_FILE, 'utf8'))
  const doc = buildCommunityMarketIndex(entries)
  const serialized = JSON.stringify(doc, null, 2) + '\n'
  if (check) {
    if (!fs.existsSync(INDEX_FILE)) {
      throw new Error('index.json is missing; run pnpm run market-index:build')
    }
    const existing = fs.readFileSync(INDEX_FILE, 'utf8')
    if (existing !== serialized) {
      throw new Error('index.json is stale; run pnpm run market-index:build')
    }
    console.log('market-index: OK (' + doc.plugins.length + ' versioned plugins)')
    return
  }
  fs.writeFileSync(INDEX_FILE, serialized, 'utf8')
  console.log('market-index: wrote ' + doc.plugins.length + ' versioned plugins to index.json')
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main()
}
