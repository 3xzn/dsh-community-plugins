import { describe, expect, it } from 'vitest'
import entries from '../community.json'
import marketIndex from '../index.json'

const REQUIRED = ['id', 'name', 'nameEn', 'author', 'repo'] as const
const CATEGORIES = ['ui', 'agent', 'tools', 'knowledge', 'integration', 'security', 'utility'] as const
const SUBCATEGORIES: Record<string, readonly string[]> = {
  ui: ['terminal', 'chat', 'render', 'panel'],
  agent: ['preset'],
  tools: ['context', 'browser', 'api', 'model', 'dev'],
  knowledge: ['memory', 'reading', 'qa'],
  integration: ['remote', 'bridge', 'sync', 'external-ai'],
  security: ['access', 'policy'],
  utility: ['cleanup', 'stats', 'notify', 'net'],
} as const
const OVERLAP_LEVELS = ['full', 'partial'] as const
const NPM_RE = /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/
const SEMVER_RE = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/u

describe('community.json index contract', () => {
  it('is a non-empty array of fully specified entries', () => {
    const list = entries as unknown[]
    expect(Array.isArray(list)).toBe(true)
    expect(list.length).toBeGreaterThan(0)
    for (const raw of list) {
      const entry = raw as Record<string, unknown>
      for (const key of REQUIRED) {
        expect(typeof entry[key], key + ' of ' + String(entry.id)).toBe('string')
        expect((entry[key] as string).trim()).not.toBe('')
      }
      expect(String(entry.repo)).toMatch(/^https:\/\/[A-Za-z0-9._~\/-]+$/)
      if (entry.npm !== undefined) {
        expect(String(entry.npm)).toMatch(NPM_RE)
      }
      if (entry.category !== undefined) {
        expect(CATEGORIES).toContain(entry.category)
      }
      if (entry.subcategory !== undefined) {
        expect(entry.category, 'subcategory requires a category: ' + String(entry.id)).toBeDefined()
        expect(SUBCATEGORIES[String(entry.category)]).toContain(entry.subcategory)
      }
      if (entry.officialOverlap !== undefined) {
        const overlap = entry.officialOverlap as Record<string, unknown>
        expect(OVERLAP_LEVELS).toContain(overlap.level)
        expect(Array.isArray(overlap.officialPackages)).toBe(true)
        expect((overlap.officialPackages as unknown[]).length).toBeGreaterThan(0)
        for (const pkg of overlap.officialPackages as unknown[]) {
          expect(String(pkg)).toMatch(NPM_RE)
        }
        expect(String(overlap.note ?? '').trim()).not.toBe('')
        expect(String(overlap.noteEn ?? '').trim()).not.toBe('')
      }
    }
  })

  it('keeps entries in ascending id order', () => {
    const ids = (entries as Array<{ id: string }>).map((e) => e.id)
    expect(ids).toEqual([...ids].sort())
  })

  it('keeps entry ids unique', () => {
    const ids = (entries as Array<{ id: string }>).map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('index.json format-1 market contract', () => {
  it('emits valid format-1 metadata, unique npm entries, and official-overlap labels', () => {
    const doc = marketIndex as {
      format: number
      metadata: {
        categories: Record<string, unknown>
        labels: Record<string, unknown>
      }
      plugins: Array<{
        name: string
        icon?: string
        metadata: { category: string; labels: string[] }
        versions: Array<{ version: string; publishTimestamp: number; source: { type: string } }>
      }>
    }
    expect(doc.format).toBe(1)
    expect(doc.metadata.categories).toHaveProperty('agent')
    expect(doc.metadata.categories).toHaveProperty('integration')
    expect(doc.metadata.categories).toHaveProperty('utility')
    expect(doc.metadata.labels).toHaveProperty('official-overlap')
    expect(doc.plugins.length).toBeGreaterThan(0)

    const names = new Set<string>()
    for (const plugin of doc.plugins) {
      expect(plugin.name).toMatch(NPM_RE)
      expect(names.has(plugin.name)).toBe(false)
      names.add(plugin.name)
      expect(doc.metadata.categories).toHaveProperty(plugin.metadata.category)
      expect(plugin.icon).toBeUndefined()
      expect(plugin.versions.length).toBeGreaterThan(0)
      for (const version of plugin.versions) {
        expect(version.version).toMatch(SEMVER_RE)
        expect(Number.isInteger(version.publishTimestamp)).toBe(true)
        expect(version.publishTimestamp).toBeGreaterThanOrEqual(0)
        expect(version.source.type).toBe('npm')
      }
    }

    const versionedOverlapNames = (entries as Array<{ npm?: string; version?: string; officialOverlap?: unknown }>)
      .filter((entry) => entry.npm && entry.version && entry.officialOverlap !== undefined)
      .map((entry) => entry.npm as string)
    expect(versionedOverlapNames.length).toBeGreaterThan(0)
    for (const pkgName of versionedOverlapNames) {
      const found = doc.plugins.find((plugin) => plugin.name === pkgName)
      expect(found, pkgName + ' should exist in index.json').toBeDefined()
      expect(found?.metadata.labels).toContain('official-overlap')
    }
  })
})
