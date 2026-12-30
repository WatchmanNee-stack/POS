// TEMPORARY stand-in for the real back end. It keeps everything in memory and
// uses demo passwords. Never run it in a shop. The behaviour to copy is in docs/api.md.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { dirname, extname, join, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const DIST = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? 'demo1234'
const MAX_LOGO = 1024 * 1024
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }

const imageType = (b) => {
  if (b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png'
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg'
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp'
  return null
}

export function createMockServer() {
  const users = {
    Josh: { name: 'Josh', username: 'Josh', role: 'super_admin', branch: 'Accra Central' },

    Solomon: { name: 'Solomon', username: 'Solomon', role: 'super_admin', branch: 'Accra Central' },

    Ama: { name: 'Ama', username: 'Ama', role: 'cashier', branch: 'Accra Central' },

    "Branch Manager": { name: 'Branch Manager', username: 'Branch Manager', role: 'branch_manager', branch: 'Accra Central' },

    Supervisor: { name: 'Supervisor', username: 'Supervisor', role: 'supervisor', branch: 'Accra Central' },

    Pharmacist: { name: 'Pharmacist', username: 'Pharmacist', role: 'pharmacist', branch: 'Accra Central' },
  }
  const sessions = new Map()
  let name = 'DailyCare Supermarket'
  let logo = null // { bytes, type, version }
  const branding = () => ({ name, logo_url: logo ? `/api/branding/logo?v=${logo.version}` : null })

  async function body(req, limit = 2 * MAX_LOGO) {
    const chunks = []
    let size = 0
    for await (const chunk of req) {
      size += chunk.length
      if (size > limit) throw Object.assign(new Error('That upload is too large.'), { status: 413 })
      chunks.push(chunk)
    }
    return Buffer.concat(chunks)
  }

  function send(res, status, data, headers = {}) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff', ...headers })
    res.end(data === undefined ? undefined : JSON.stringify(data))
  }

  async function api(req, res, path) {
    const token = req.headers.cookie?.match(/(?:^|; )session=([a-f0-9]+)/)?.[1]
    const user = users[sessions.get(token)]
    const route = `${req.method} ${path}`

    // Blocks other websites from posting to this server with the signed-in cookie.
    const origin = req.headers.origin
    if (req.method !== 'GET' && origin && new URL(origin).host !== req.headers.host && !/^http:\/\/(localhost|127\.0\.0\.1):5173$/.test(origin))
      return send(res, 403, { message: 'Request blocked.' })

    if (route === 'GET /api/branding') return send(res, 200, branding())
    if (route === 'GET /api/branding/logo') {
      if (!logo) return send(res, 404, { message: 'No logo.' })
      res.writeHead(200, { 'Content-Type': logo.type, 'X-Content-Type-Options': 'nosniff' })
      return res.end(logo.bytes)
    }
    if (route === 'POST /api/login') {
      const { username, password } = JSON.parse((await body(req, 4096)).toString() || '{}')
      if (!Object.hasOwn(users, username) || password !== DEMO_PASSWORD)
        return send(res, 422, { message: 'Wrong username or password.' })
      const next = randomBytes(24).toString('hex')
      sessions.set(next, username)
      return send(res, 200, users[username], { 'Set-Cookie': `session=${next}; HttpOnly; SameSite=Strict; Path=/` })
    }
    if (!user) return send(res, 401, { message: 'Please sign in.' })
    if (route === 'GET /api/me') return send(res, 200, user)
    if (route === 'POST /api/logout') {
      sessions.delete(token)
      return send(res, 204, undefined, { 'Set-Cookie': 'session=; Max-Age=0; Path=/' })
    }
    if (route === 'POST /api/settings/branding') {
      if (user.role !== 'super_admin') return send(res, 403, { message: 'Only the super admin can change this.' })
      const form = await new Request('http://local/', {
        method: 'POST', headers: { 'content-type': req.headers['content-type'] ?? '' }, body: await body(req),
      }).formData()
      const nextName = String(form.get('name') ?? '').trim()
      if (!nextName || nextName.length > 60) return send(res, 422, { message: 'Enter a name of 1 to 60 characters.' })
      let nextLogo = form.get('remove_logo') === '1' ? null : logo
      const upload = form.get('logo')
      if (upload && typeof upload !== 'string') {
        const bytes = Buffer.from(await upload.arrayBuffer())
        const type = imageType(bytes)
        if (!type || bytes.length > MAX_LOGO) return send(res, 422, { message: 'Use a PNG, JPG or WebP image up to 1 MB.' })
        nextLogo = { bytes, type, version: randomBytes(4).toString('hex') }
      }
      // Change nothing until every field has passed.
      name = nextName
      logo = nextLogo
      return send(res, 200, branding())
    }
    return send(res, 404, { message: 'Not found.' })
  }

  return createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://local').pathname
      if (path.startsWith('/api/')) return await api(req, res, path)
      let file = join(DIST, path)
      if (!file.startsWith(DIST + sep) || !extname(file)) file = join(DIST, 'index.html')
      const data = await readFile(file).catch(() => null)
      if (!data) return send(res, 404, { message: 'Not found. Run "npm run build" first.' })
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' })
      res.end(data)
    } catch (error) {
      send(res, error.status ?? 400, { message: error.status ? error.message : 'Bad request.' })
    }
  })
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const port = Number(process.env.PORT ?? 8000)
  const host = process.env.HOST ?? '127.0.0.1'
  createMockServer().listen(port, host, () => console.log(`Stand-in server on http://${host}:${port}`))
}
