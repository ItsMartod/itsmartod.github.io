import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const node = process.execPath

const children = []
const shutdown = () => {
  for (const child of children) {
    if (!child.killed) child.kill()
  }
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

function start(args, label) {
  const child = spawn(node, args, { cwd: ROOT, stdio: 'inherit', env: process.env })
  children.push(child)
  child.on('exit', (code) => {
    if (label === 'build' && code !== 0) {
      console.error('content build failed')
      process.exit(code ?? 1)
    }
  })
  return child
}

const initial = spawn(node, [path.join(ROOT, 'scripts', 'build-content.mjs')], {
  cwd: ROOT,
  stdio: 'inherit',
  env: process.env,
})

initial.on('exit', (code) => {
  if (code !== 0) process.exit(code ?? 1)
  start([path.join(ROOT, 'scripts', 'build-content.mjs'), '--watch'], 'watch')
  start([path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js')], 'vite')
})
