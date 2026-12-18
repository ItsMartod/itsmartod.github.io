import fs from 'node:fs/promises'
import path from 'node:path'
import { walk } from './notes.mjs'

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif'])

/** `eh-nacht-01.png` -> `Eh nacht 01` */
function captionFromName(file) {
  const base = path.basename(file, path.extname(file))
  const text = base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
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
 */
export async function scanGallery(content) {
  const dir = path.join(content, 'Galerie')
  const found = (await walk(dir)).filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()))

  const items = []
  for (const file of found) {
    const stat = await fs.stat(file)
    const name = path.basename(file)
    const ext = path.extname(file).toLowerCase()
    items.push({
      name,
      title: captionFromName(file),
      ext,
      extLabel: ext.replace('.', '').toUpperCase(),
      bytes: stat.size,
      sizeLabel: formatBytes(stat.size),
    })
  }

  items.sort((a, b) => a.name.localeCompare(b.name, 'de', { numeric: true }))
  return items
}
