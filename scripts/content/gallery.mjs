import fs from 'node:fs/promises'
import path from 'node:path'
import { walk } from './notes.mjs'

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif'])

/** Standalone token that marks an image as view-only: `01_bild_nd.png` */
const NO_DOWNLOAD = 'nd'

/** `01-eh-nacht.png` -> `Eh nacht`; `01_bild_nd.png` -> `Bild` */
function tokensFromName(file) {
  const base = path.basename(file, path.extname(file))
  return base
    .split(/[\s._-]+/)
    .filter(Boolean)
    .flatMap((t) => t.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').split(' '))
    .filter(Boolean)
}

function captionFromTokens(tokens) {
  const words = tokens.filter((t) => t.toLowerCase() !== NO_DOWNLOAD)
  if (words.length && /^\d+$/.test(words[0])) words.shift()
  const text = words.join(' ').trim()
  if (!text) return 'Bild'
  return text.replace(/^\p{Ll}/u, (c) => c.toUpperCase())
}

function formatBytes(bytes) {
  if (!bytes) return ''
  const mb = bytes / (1024 * 1024)
  if (mb >= 1) return `${mb.toFixed(1).replace('.', ',')} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

/**
 * Everything in `content/Galerie/` is the gallery. Drop an image in, it shows up.
 * Order is the file name, natural sorted (`01-`, `02-`, ...).
 * A file with a standalone `nd` token is shown but never offered as a download.
 */
export async function scanGallery(content) {
  const dir = path.join(content, 'Galerie')
  const found = (await walk(dir)).filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()))

  const items = []
  for (const file of found) {
    const stat = await fs.stat(file)
    const name = path.basename(file)
    const ext = path.extname(file).toLowerCase()
    const tokens = tokensFromName(file)
    const noDownload = tokens.some((t) => t.toLowerCase() === NO_DOWNLOAD)
    items.push({
      name,
      title: captionFromTokens(tokens),
      noDownload,
      ext,
      extLabel: ext.replace('.', '').toUpperCase(),
      bytes: stat.size,
      sizeLabel: formatBytes(stat.size),
    })
  }

  items.sort((a, b) => a.name.localeCompare(b.name, 'de', { numeric: true }))
  return items
}
