import fs from 'node:fs/promises'
import path from 'node:path'
import matter from 'gray-matter'

/**
 * Recursively list files. Dot-directories and dot-files are skipped.
 */
export async function walk(dir, acc = []) {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return acc
  }
  for (const ent of entries) {
    if (ent.name.startsWith('.')) continue
    const full = path.join(dir, ent.name)
    if (ent.isDirectory()) await walk(full, acc)
    else acc.push(full)
  }
  return acc
}

export async function readNote(file) {
  const raw = await fs.readFile(file, 'utf8')
  // `%% ... %%` blocks are author notes and never reach the site
  const cleaned = raw.replace(/\uFEFF/g, '').replace(/%%[\s\S]*?%%/g, '')
  const { data, content } = matter(cleaned)
  return { file, data, content }
}

const LANG_RE = /^##\s+(DE|DEUTSCH|GERMAN|EN|ENGLISCH|ENGLISH)\s*$/i

/**
 * Splits a note body into German and English blocks.
 * `## DE` / `## EN` are the markers. Content before any marker is German.
 * English falls back to German when empty.
 */
export function splitLangs(content) {
  const out = { de: [], en: [] }
  let current = null
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(LANG_RE)
    if (m) {
      current = /^(de|deutsch|german)$/i.test(m[1]) ? 'de' : 'en'
      continue
    }
    if (current) out[current].push(line)
    else out.de.push(line)
  }
  const de = out.de.join('\n').trim()
  const en = out.en.join('\n').trim()
  return { de, en: en || de, hasEn: Boolean(en) }
}

/**
 * `### key` blocks become named slots. No `###` at all => { body }.
 */
export function parseSlots(md) {
  const slots = {}
  let key = null
  for (const line of md.split(/\r?\n/)) {
    const m = line.match(/^###\s+(.+?)\s*$/)
    if (m) {
      key = m[1].toLowerCase().replace(/\s+/g, '_')
      slots[key] = []
      continue
    }
    if (key) slots[key].push(line)
  }
  const out = {}
  for (const [k, v] of Object.entries(slots)) out[k] = v.join('\n').trim()
  if (!Object.keys(out).length) out.body = md.trim()
  return out
}

/** `[[file.png]]` or `[[file.png|Caption]]` => `file.png` */
export function wikiName(value) {
  if (!value) return null
  const s = String(value).trim()
  const m = s.match(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/)
  return (m ? m[1] : s).trim() || null
}

/** `[[file.png|cap]]` => `cap` */
export function wikiCaption(value) {
  if (!value) return null
  const m = String(value).match(/\[\[[^\]|]+\|([^\]]+)\]\]/)
  return m ? m[1].trim() : null
}

export function toArray(value) {
  if (!value) return []
  if (Array.isArray(value)) return value.flat().map(String)
  return String(value)
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function slugify(input) {
  return String(input)
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}
