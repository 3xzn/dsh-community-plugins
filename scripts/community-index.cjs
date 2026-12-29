#!/usr/bin/env node
'use strict'

const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const JSON_FILE = path.join(ROOT, 'community.json')

/** Market turns repository URLs into shell commands, so only path-safe characters are accepted. */
const REPO_RE = /^https:\/\/[A-Za-z0-9._~\/-]+$/
const NPM_RE = /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/

const REQUIRED = ['id', 'name', 'nameEn', 'author', 'repo']
const OPTIONAL = ['description', 'descriptionEn', 'npm', 'version', 'category', 'subcategory']
const OVERLAP_LEVELS = ['full', 'partial']
/** Applied verbatim as `<npm>@<version>`, so only exact SemVer is installable. */
const SEMVER_RE = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/u
const CATEGORIES = ['ui', 'agent', 'tools', 'knowledge', 'integration', 'security', 'utility']
/** Subcategories are category-scoped: an entry may set one only alongside its category. */
const SUBCATEGORIES = {
  ui: ['terminal', 'chat', 'render', 'panel'],
  agent: ['preset'],
  tools: ['context', 'browser', 'api', 'model', 'dev'],
  knowledge: ['memory', 'reading', 'qa'],
  integration: ['remote', 'bridge', 'sync', 'external-ai'],
  security: ['access', 'policy'],
  utility: ['cleanup', 'stats', 'notify', 'net'],
}

/** Descending ids would break the one-point merge contract. */
function assertSortedById(raw) {
  for (let i = 1; i < raw.length; i++) {
    const previous = raw[i - 1].id
    const current = raw[i].id
    if (typeof previous === 'string' && typeof current === 'string' && previous > current) {
      throw new Error(
        'community.json: entries must be sorted by id: ' + previous + ' comes before ' + current,
      )
    }
  }
}

function validateEntries(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error('community.json: expected a non-empty array of entries')
  }
  const seen = new Set()
  for (const entry of raw) {
    if (typeof entry !== 'object' || entry === null) {
      throw new Error('community.json: every entry must be an object')
    }
    for (const key of REQUIRED) {
      if (typeof entry[key] !== 'string' || entry[key].trim() === '') {
        throw new Error('community.json: entry ' + JSON.stringify(entry.id) + ' missing required string field ' + key)
      }
    }
    if (seen.has(entry.id)) {
      throw new Error('community.json: duplicate entry id ' + entry.id)
    }
    seen.add(entry.id)
    if (!REPO_RE.test(entry.repo)) {
      throw new Error('community.json: entry ' + entry.id + ' repo must be an https:// URL of path-safe characters')
    }
    if (entry.npm !== undefined && (typeof entry.npm !== 'string' || !NPM_RE.test(entry.npm))) {
      throw new Error('community.json: entry ' + entry.id + ' npm must be a valid package name')
    }
    if (entry.version !== undefined) {
      if (entry.npm === undefined) {
        throw new Error('community.json: entry ' + entry.id + ' version requires npm')
      }
      if (typeof entry.version !== 'string' || !SEMVER_RE.test(entry.version)) {
        throw new Error('community.json: entry ' + entry.id + ' version must be an exact SemVer string')
      }
    }
    for (const key of OPTIONAL) {
      if (entry[key] !== undefined && typeof entry[key] !== 'string') {
        throw new Error('community.json: entry ' + entry.id + ' ' + key + ' must be a string')
      }
    }
    if (entry.category !== undefined && !CATEGORIES.includes(entry.category)) {
      throw new Error('community.json: entry ' + entry.id + ' category must be one of ' + CATEGORIES.join(' / '))
    }
    if (entry.subcategory !== undefined) {
      if (entry.category === undefined) {
        throw new Error('community.json: entry ' + entry.id + ' subcategory requires a category')
      }
      const legal = SUBCATEGORIES[entry.category]
      if (!legal || !legal.includes(entry.subcategory)) {
        throw new Error('community.json: entry ' + entry.id + ' subcategory must be one of ' + legal.join(' / '))
      }
    }
    if (entry.officialOverlap !== undefined) {
      const ov = entry.officialOverlap
      if (typeof ov !== 'object' || ov === null || Array.isArray(ov)) {
        throw new Error('community.json: entry ' + entry.id + ' officialOverlap must be an object')
      }
      if (!OVERLAP_LEVELS.includes(ov.level)) {
        throw new Error('community.json: entry ' + entry.id + ' officialOverlap.level must be one of ' + OVERLAP_LEVELS.join(' / '))
      }
      if (!Array.isArray(ov.officialPackages) || ov.officialPackages.length === 0 || !ov.officialPackages.every((p) => typeof p === 'string' && NPM_RE.test(p))) {
        throw new Error('community.json: entry ' + entry.id + ' officialOverlap.officialPackages must be a non-empty array of valid package names')
      }
      if (typeof ov.note !== 'string' || ov.note.trim() === '' || typeof ov.noteEn !== 'string' || ov.noteEn.trim() === '') {
        throw new Error('community.json: entry ' + entry.id + ' officialOverlap.note and noteEn must be non-empty strings')
      }
    }
  }
  assertSortedById(raw)
}

function main() {
  const raw = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'))
  validateEntries(raw)
  console.log('community-index: OK (' + raw.length + ' entries)')
}

if (require.main === module) main()

module.exports = { validateEntries }
