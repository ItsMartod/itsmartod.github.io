import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import sharp from 'sharp'
import { walk, slugify } from './notes.mjs'

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg'])
const VIDEO_EXT = new Set(['.mp4', '.webm'])

const LARGE_W = 1920
const SMALL_W = 900

function stamp(stat) {
  return `${stat.size}:${Math.round(stat.mtimeMs)}`
}

/**
 * Copies every referenced asset from content/ into public/media,
 * converting raster images to webp (large + small).
 *
 * Names listed in `downloads` are additionally copied to public/downloads
 * in their original format, so the gallery can hand out the source file.
 *
 * Returns Map<lowercase basename, { large, small, width, height, kind, download, bytes }>
 */
export async function prepareMedia({ content, root, names, downloads = [] }) {
  const outDir = path.join(root, 'public', 'media')
  const dlDir = path.join(root, 'public', 'downloads')
  await fs.mkdir(outDir, { recursive: true })
  await fs.mkdir(dlDir, { recursive: true })

  const downloadSet = new Set(downloads.map((n) => path.basename(String(n)).toLowerCase()))

  const index = new Map()
  for (const file of await walk(content)) {
    const ext = path.extname(file).toLowerCase()
    if (!IMAGE_EXT.has(ext) && !VIDEO_EXT.has(ext)) continue
    index.set(path.basename(file).toLowerCase(), file)
  }

  const map = new Map()
  const missing = []
  const written = new Set()
  const downloadsWritten = new Set()
  let converted = 0

  for (const rawName of names) {
    const name = String(rawName || '').trim()
    if (!name) continue
    const key = path.basename(name).toLowerCase()
    if (map.has(key)) continue

    const src = index.get(key)
    if (!src) {
      missing.push(name)
      continue
    }

    const ext = path.extname(src).toLowerCase()
    const stat = await fs.stat(src)
    const hash = crypto.createHash('sha1').update(src + stamp(stat)).digest('hex').slice(0, 8)
    const base = `${slugify(path.basename(src, path.extname(src))) || 'asset'}-${hash}`

    // original file for free download
    let download = null
    if (downloadSet.has(key)) {
      download = `${base}${ext}`
      await fs.copyFile(src, path.join(dlDir, download))
      downloadsWritten.add(download)
    }

    if (VIDEO_EXT.has(ext)) {
      const out = `${base}${ext}`
      await fs.copyFile(src, path.join(outDir, out))
      written.add(out)
      map.set(key, { kind: 'video', large: out, small: out, width: 1280, height: 720, download, bytes: stat.size })
      continue
    }

    if (ext === '.svg' || ext === '.gif') {
      const out = `${base}${ext}`
      await fs.copyFile(src, path.join(outDir, out))
      written.add(out)
      let w = 0
      let h = 0
      try {
        const m = await sharp(src).metadata()
        w = m.width || 0
        h = m.height || 0
      } catch {
        /* svg without intrinsic size */
      }
      map.set(key, { kind: 'image', large: out, small: out, width: w, height: h, smallWidth: 0, download, bytes: stat.size })
      continue
    }

    const meta = await sharp(src).metadata()
    const width = meta.width || LARGE_W
    const height = meta.height || Math.round((width * 9) / 16)

    const large = `${base}.webp`
    const small = `${base}-sm.webp`

    const largePath = path.join(outDir, large)
    const smallPath = path.join(outDir, small)
    written.add(large)
    written.add(small)

    const exists = async (p, minSize = 512) => {
      try {
        const s = await fs.stat(p)
        return s.size > minSize
      } catch {
        return false
      }
    }

    if (!(await exists(largePath))) {
      await sharp(src)
        .rotate()
        .resize({ width: Math.min(width, LARGE_W), withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 })
        .toFile(largePath)
      converted++
    }
    if (!(await exists(smallPath))) {
      await sharp(src)
        .rotate()
        .resize({ width: Math.min(width, SMALL_W), withoutEnlargement: true })
        .webp({ quality: 80, effort: 4 })
        .toFile(smallPath)
    }

    // the width descriptors in srcset must describe the files we actually wrote
    const largeMeta = await sharp(largePath).metadata()
    const smallMeta = await sharp(smallPath).metadata()

    map.set(key, {
      kind: 'image',
      large,
      small,
      width: largeMeta.width || width,
      height: largeMeta.height || height,
      smallWidth: smallMeta.width || 0,
      download,
      bytes: stat.size,
    })
  }

  // prune media that is no longer referenced
  const existing = await fs.readdir(outDir)
  for (const file of existing) {
    if (!written.has(file)) await fs.rm(path.join(outDir, file), { force: true })
  }

  // and downloads that no longer exist in content/
  for (const file of await fs.readdir(dlDir)) {
    if (!downloadsWritten.has(file)) await fs.rm(path.join(dlDir, file), { force: true })
  }

  return { map, missing, converted, written, downloads: downloadsWritten }
}
