import { defineConfig } from 'vite'
import fs from 'node:fs'
import path from 'node:path'

const SKIP = new Set(['node_modules', 'dist', '.git', 'public', 'src', 'scripts', '.github', 'content'])

function htmlFiles(dir) {
  const acc = []
  const walk = (current) => {
    for (const ent of fs.readdirSync(current, { withFileTypes: true })) {
      if (SKIP.has(ent.name)) continue
      const full = path.join(current, ent.name)
      if (ent.isDirectory()) walk(full)
      else if (ent.name.endsWith('.html')) acc.push(full)
    }
  }
  walk(dir)
  return acc
}

const inputs = Object.fromEntries(
  htmlFiles(process.cwd()).map((file) => {
    const rel = path.relative(process.cwd(), file).replace(/\\/g, '/')
    return [rel.replace(/\.html$/, '') || 'index', file]
  })
)

const base = process.env.BASE_PATH || '/'

/**
 * Pages carry their language alternates as data-alt-* on <html>.
 * Vite would try to read a directory for `href="/arbeiten/"`, so the
 * real <link rel="alternate"> tags are injected after asset handling.
 */
function alternateLinks() {
  return {
    name: 'alternate-links',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const m = html.match(/<html[^>]*data-alt-de="([^"]*)"[^>]*data-alt-en="([^"]*)"/)
        if (!m) return html
        const [, de, en] = m
        const tags = [
          `<link rel="alternate" hreflang="de" href="${base}${de}">`,
          `<link rel="alternate" hreflang="en" href="${base}${en}">`,
          `<link rel="alternate" hreflang="x-default" href="${base}${de}">`,
        ].join('\n')
        return html.replace('</head>', `${tags}\n</head>`)
      },
    },
  }
}

/**
 * Anchor and media URLs are written root-relative by the content builder.
 * Vite rebases the `<img src>` values it recognizes itself, but not
 * `<a href>`, `srcset` lists or the gallery download links — a sub-path
 * deploy would lose the prefix on those.
 */
function rootLinks() {
  return {
    name: 'root-links',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (base === '/') return html
        return (
          html
            .replace(/(<a\b[^>]*?\bhref=")\/(?!\/)/g, `$1${base}`)
            .replace(/(\bdata-download=")\/(?!\/)/g, `$1${base}`)
            .replace(/(<meta\b[^>]*property="og:image"[^>]*content=")\/(?!\/)/g, `$1${base}`)
            // srcset is a list: "/a.webp 900w, /b.webp 1920w"
            .replace(/(\bsrcset=")([^"]*)"/g, (full, attr, list) => {
              const rebased = list
                .split(',')
                .map((part) => {
                  const bits = part.trim().split(/\s+/)
                  if (bits[0]?.startsWith('/') && !bits[0].startsWith('//')) bits[0] = base + bits[0].slice(1)
                  return bits.join(' ')
                })
                .join(', ')
              return `${attr}${rebased}"`
            })
        )
      },
    },
  }
}

/**
 * Pages committed to the repo carry Vite's dev paths (/src/styles/main.css,
 * /src/js/main.js). A browser still holding one of those raw pages from an
 * earlier deploy gets 404s for both and shows an unstyled page even though
 * the live site is fine. Mirror the built bundle under those paths too, so
 * stale pages resolve to the real CSS and JS.
 */
function sourcePathAliases() {
  return {
    name: 'source-path-aliases',
    apply: 'build',
    closeBundle() {
      const out = path.resolve('dist')
      const assets = path.join(out, 'assets')
      if (!fs.existsSync(assets)) return
      for (const file of fs.readdirSync(assets)) {
        if (/^main-.*\.css$/.test(file)) {
          fs.mkdirSync(path.join(out, 'src', 'styles'), { recursive: true })
          fs.copyFileSync(path.join(assets, file), path.join(out, 'src', 'styles', 'main.css'))
        }
        if (/^main-.*\.js$/.test(file)) {
          fs.mkdirSync(path.join(out, 'src', 'js'), { recursive: true })
          fs.copyFileSync(path.join(assets, file), path.join(out, 'src', 'js', 'main.js'))
        }
      }
    },
  }
}

export default defineConfig({
  base,
  plugins: [alternateLinks(), rootLinks(), sourcePathAliases()],
  server: {
    port: 5173,
    open: false,
    fs: { strict: false },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rollupOptions: { input: inputs },
  },
})
