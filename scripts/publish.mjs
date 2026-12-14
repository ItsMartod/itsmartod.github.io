#!/usr/bin/env node
/**
 * Inhalt aus dem Vault holen, bauen, committen, pushen.
 *
 *   npm run publish
 *
 * Das ist alles, was nach einer Aenderung im Vault noetig ist.
 * `npm run dev` bleibt fuer die Vorschau auf localhost.
 */
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const node = process.execPath

const dim = (t) => `\u001b[2m${t}\u001b[0m`

function run(label, file, args = []) {
  process.stdout.write(`${dim('·')} ${label}\n`)
  try {
    execFileSync(file, args, { cwd: ROOT, stdio: 'inherit' })
  } catch {
    console.error(`\n  ! ${label} ist fehlgeschlagen — nichts wurde veroeffentlicht.`)
    process.exit(1)
  }
}

/** git liefert bei "nichts zu tun" einen Exitcode, deshalb eigener Aufruf. */
function git(args, { quiet = false } = {}) {
  return execFileSync('git', args, {
    cwd: ROOT,
    stdio: quiet ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    encoding: 'utf8',
  })
}

run('Vault lesen und Seiten bauen', node, [path.join(ROOT, 'scripts', 'build-content.mjs')])
run('Produktionsbuild pruefen', node, [path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build'])

const branch = git(['rev-parse', '--abbrev-ref', 'HEAD'], { quiet: true }).trim()
if (branch !== 'main') {
  console.error(`\n  ! Du bist auf "${branch}", nicht auf "main". Nichts gepusht.`)
  process.exit(1)
}

git(['add', '-A'])

let staged = ''
try {
  staged = git(['diff', '--cached', '--name-only'], { quiet: true }).trim()
} catch {
  staged = ''
}

if (!staged) {
  console.log('\n  i Keine Aenderung — Seite ist schon aktuell.')
  process.exit(0)
}

const count = staged.split('\n').length
const when = new Date().toLocaleString('de-DE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

git(['commit', '-m', `Inhalt aktualisiert (${when})`, '-m', `${count} Datei(en)`])
git(['push', 'origin', 'main'])

console.log(`\n  \u2713 ${count} Datei(en) gepusht. In etwa einer Minute live:\n    https://itsmartod.github.io\n`)
