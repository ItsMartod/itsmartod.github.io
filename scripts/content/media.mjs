import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import sharp from 'sharp'
import { walk, slugify } from './vault.mjs'

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg'])
const VIDEO_EXT = new Set(['.mp4', '.webm'])

const LARGE_W = 1920
const SMALL_W = 900

function stamp(stat) {
  return `${stat.size}:${Math.round(stat.mtimeMs)}`
}

/**
 * Copies every referenced asset from the vault into public/media,
 * converting raster images to webp (large + small).
 *
 * Returns Map<lowercase basename, { large, small, width, height, kind }>
 */
export async function prepareMedia({ vault, root, names }) {
  const outDir = path.join(root, 'public', 'media')
  await fs.mkdir(outDir, { recursive: true })

  const index = new Map()
  for (const file of await walk(vault)) {
    const ext = path.extname(file).toLowerCase()
    if (!IMAGE_EXT.has(ext) && !VIDEO_EXT.has(ext)) continue
    index.set(path.basename(file).toLowerCase(), file)
  }

  const map = new Map()
  const missing = []
  const written = new Set()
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

    if (VIDEO_EXT.has(ext)) {
      const out = `${base}${ext}`
      await fs.copyFile(src, path.join(outDir, out))
      written.add(out)
      map.set(key, { kind: 'video', large: out, small: out, width: 1280, height: 720 })
      continue
    }

    if (ext === '.svg' || ext === '.gif') {
      const out = `${base}${ext}`
      await fs.copyFile(src, path.join(outDir, out))
      written.add(out)
      map.set(key, { kind: 'image', large: out, small: out, width: 0, height: 0 })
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

    map.set(key, { kind: 'image', large, small, width, height })
  }

  // prune media that is no longer referenced
  const existing = await fs.readdir(outDir)
  for (const file of existing) {
    if (!written.has(file)) await fs.rm(path.join(outDir, file), { force: true })
  }

  return { map, missing, converted, written }
}
