#!/usr/bin/env node
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { walk, readNote, splitLangs, parseSlots, wikiName, toArray, slugify } from './content/notes.mjs'
import { prepareMedia } from './content/media.mjs'
import { scanGallery } from './content/gallery.mjs'
import { renderHome, renderGallery, renderAbout, renderContact, renderLegal, render404 } from './content/render.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
// Content lives inside the project. Nothing outside this folder is read.
const CONTENT = process.env.PORTFOLIO_CONTENT || path.join(ROOT, 'content')
const BASE = (process.env.BASE_PATH || '/').replace(/\/*$/, '/')
const SHOW_DRAFTS = process.env.PORTFOLIO_DRAFTS === '1'
const WATCH = process.argv.includes('--watch')

const ROUTES = {
  home: { de: '', en: 'en/' },
  gallery: { de: 'galerie/', en: 'en/gallery/' },
  about: { de: 'ueber-mich/', en: 'en/about/' },
  contact: { de: 'kontakt/', en: 'en/contact/' },
  privacy: { de: 'datenschutz/', en: 'en/privacy/' },
}

const log = (...a) => console.log(...a)

function bi(data, key, fallback = '') {
  const de = data[`${key}_de`] ?? data[key] ?? fallback
  const en = data[`${key}_en`] ?? de
  return { de: String(de || ''), en: String(en || '') }
}

async function loadNotes() {
  const files = (await walk(CONTENT)).filter((f) => f.toLowerCase().endsWith('.md'))
  const notes = []
  for (const file of files) {
    const rel = path.relative(CONTENT, file).split(path.sep).join('/')
    if (rel.toLowerCase().startsWith('galerie/')) continue
    const note = await readNote(file)
    const langs = splitLangs(note.content)
    notes.push({ ...note, rel, langs, inFolder: rel.split('/')[0] })
  }
  return notes
}

function collectMediaNames(notes) {
  const names = new Set()
  const add = (v) => {
    const n = wikiName(v)
    if (n) names.add(n)
  }
  for (const note of notes) {
    const d = note.data
    if (d.seite === 'einstellungen') continue
    if (d.entwurf === true && !SHOW_DRAFTS) continue
    ;['portrait', 'hero_bild', 'poster'].forEach((k) => {
      if (typeof d[k] === 'string' && d[k].startsWith('[[')) add(d[k])
    })
    // inline code and fenced code are documentation, not embeds
    const body = note.content.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '')
    for (const m of body.matchAll(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) names.add(m[1].trim())
  }
  return [...names]
}

function buildSite(notes) {
  const config = notes.find((n) => n.data.seite === 'einstellungen' || n.rel.endsWith('Einstellungen.md'))
  const d = config?.data || {}
  const name = String(d.name || 'Portfolio')
  return {
    name,
    initial: String(d.initial || name.slice(0, 2)).toUpperCase(),
    tagline: bi(d, 'tagline'),
    rolle: bi(d, 'rolle'),
    standort: bi(d, 'standort'),
    kosten: bi(d, 'kosten'),
    schwerpunkte: {
      de: toArray(d.schwerpunkte_de ?? d.schwerpunkte).map(String),
      en: toArray(d.schwerpunkte_en ?? d.schwerpunkte_de ?? d.schwerpunkte).map(String),
    },
    email: d.email ? String(d.email) : '',
    discord: d.discord ? String(d.discord) : '',
    youtube: d.youtube ? String(d.youtube) : '',
    github: d.github ? String(d.github) : '',
  }
}

function pageItem(notes, key) {
  const item = notes.find((n) => String(n.data.seite || '').toLowerCase() === key)
  if (!item) return null
  return { data: item.data, slots: { de: parseSlots(item.langs.de), en: parseSlots(item.langs.en) } }
}

function faviconSvg(initial) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="6" fill="#0A0B0D"/>
  <rect x="2" y="2" width="60" height="60" rx="4" fill="none" stroke="#E5322D" stroke-width="2"/>
  <text x="32" y="43" font-family="Inter, Segoe UI, sans-serif" font-size="26" font-weight="700" fill="#E5322D" text-anchor="middle" letter-spacing="-1">${initial}</text>
</svg>
`
}

async function writeFile(rel, content, written) {
  const full = path.join(ROOT, rel)
  await fs.mkdir(path.dirname(full), { recursive: true })
  await fs.writeFile(full, content, 'utf8')
  written.push(rel.split(path.sep).join('/'))
}

async function build() {
  const t0 = Date.now()
  const notes = await loadNotes()

  const galleryFiles = await scanGallery(CONTENT)
  const galleryNames = galleryFiles.map((g) => g.name)
  const downloadableNames = galleryFiles.filter((g) => !g.noDownload).map((g) => g.name)

  const mediaInfo = await prepareMedia({
    content: CONTENT,
    root: ROOT,
    names: [...collectMediaNames(notes), ...galleryNames],
    downloads: downloadableNames,
  })

  const site = buildSite(notes)
  const gallery = galleryFiles
    .map((g) => ({ ...g, asset: mediaInfo.map.get(g.name.toLowerCase()) || null }))
    .filter((g) => g.asset)

  const ctx = {
    base: BASE,
    site,
    gallery,
    media: mediaInfo.map,
  }

  const written = []
  const report = []

  const safePage = (key) => pageItem(notes, key) || { data: {}, slots: { de: {}, en: {} } }

  for (const lang of ['de', 'en']) {
    const pathsFor = (key) => ({
      current: { de: ROUTES[key].de, en: ROUTES[key].en },
    })

    const home = safePage('start')
    await writeFile(
      lang === 'de' ? 'index.html' : 'en/index.html',
      renderHome(ctx, lang, home, pathsFor('home')),
      written
    )

    const galleryPage = safePage('galerie') || safePage('arbeiten')
    await writeFile(
      lang === 'de' ? 'galerie/index.html' : 'en/gallery/index.html',
      renderGallery(ctx, lang, galleryPage, pathsFor('gallery')),
      written
    )

    const about = safePage('ueber')
    await writeFile(
      lang === 'de' ? 'ueber-mich/index.html' : 'en/about/index.html',
      renderAbout(ctx, lang, about, pathsFor('about')),
      written
    )

    const contact = safePage('kontakt')
    await writeFile(
      lang === 'de' ? 'kontakt/index.html' : 'en/contact/index.html',
      renderContact(ctx, lang, contact, pathsFor('contact')),
      written
    )

    const privacy = safePage('datenschutz')
    await writeFile(
      lang === 'de' ? 'datenschutz/index.html' : 'en/privacy/index.html',
      renderLegal(ctx, lang, privacy, pathsFor('privacy'), ''),
      written
    )

    report.push(
      writeFile(
        lang === 'de' ? '404.html' : 'en/404.html',
        render404(ctx, lang, { current: { de: '404.html', en: 'en/404.html' } }),
        written
      )
    )
  }

  await Promise.all(report)

  // favicon
  await fs.mkdir(path.join(ROOT, 'public'), { recursive: true })
  await fs.writeFile(path.join(ROOT, 'public', 'favicon.svg'), faviconSvg(site.initial.slice(0, 1)), 'utf8')

  // prune stale generated files
  const manifestPath = path.join(ROOT, '.generated.json')
  let previous = []
  try {
    previous = JSON.parse(await fs.readFile(manifestPath, 'utf8'))
  } catch {}
  const current = new Set(written.map((w) => w.replace(/\\/g, '/')))
  for (const old of previous) {
    if (!current.has(old)) {
      await fs.rm(path.join(ROOT, old), { force: true })
      let dir = path.dirname(path.join(ROOT, old))
      while (dir !== ROOT) {
        try {
          await fs.rmdir(dir)
        } catch {
          break
        }
        dir = path.dirname(dir)
      }
    }
  }
  await fs.writeFile(manifestPath, JSON.stringify([...current].sort(), null, 2), 'utf8')

  const missingPages = ['start', 'galerie', 'ueber', 'kontakt', 'datenschutz'].filter((k) => !pageItem(notes, k))
  if (missingPages.length) log(`  ! fehlende Seiten in content/: ${missingPages.join(', ')}`)
  if (mediaInfo.missing.length) log(`  ! fehlende Dateien: ${mediaInfo.missing.join(', ')}`)
  if (!gallery.length) log('  i Galerie ist leer: Bilder in content/Galerie legen')

  log(
    `content  ${gallery.length} Bilder · ${mediaInfo.map.size} Medien · ${written.length} Seiten · ${Date.now() - t0} ms`
  )
}

await build()

if (WATCH) {
  const chokidar = (await import('chokidar')).default
  let timer = null
  let running = false
  const run = async () => {
    if (running) return
    running = true
    try {
      await build()
    } catch (err) {
      console.error(err)
    } finally {
      running = false
    }
  }
  chokidar
    .watch(CONTENT, {
      ignoreInitial: true,
    })
    .on('all', (event, file) => {
      if (event === 'addDir' || event === 'unlinkDir') return
      clearTimeout(timer)
      timer = setTimeout(run, 200)
    })
  log('watch    content/ beobachtet')
}
