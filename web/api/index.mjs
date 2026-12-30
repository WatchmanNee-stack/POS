import { createHmac, timingSafeEqual } from 'node:crypto'

const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? 'demo1234'
const SESSION_SECRET = process.env.VERCEL_DEMO_SESSION_SECRET ?? 'dailycare-demo-session-v1'
const SESSION_HOURS = 12

const users = {
  Josh: { name: 'Josh', username: 'Josh', role: 'super_admin', branch: 'Accra Central' },
  Solomon: { name: 'Solomon', username: 'Solomon', role: 'super_admin', branch: 'Accra Central' },
  Ama: { name: 'Ama', username: 'Ama', role: 'cashier', branch: 'Accra Central' },
  "Branch Manager": { name: 'Branch Manager', username: 'Branch Manager', role: 'branch_manager', branch: 'Accra Central' },
  Supervisor: { name: 'Supervisor', username: 'Supervisor', role: 'supervisor', branch: 'Accra Central' },
  Pharmacist: { name: 'Pharmacist', username: 'Pharmacist', role: 'pharmacist', branch: 'Accra Central' },
}

const encode = (value) => Buffer.from(value).toString('base64url')
const decode = (value) => Buffer.from(value, 'base64url').toString('utf8')
const signature = (value) => createHmac('sha256', SESSION_SECRET).update(value).digest('base64url')

function createSession(username) {
  const payload = encode(JSON.stringify({ username, exp: Date.now() + SESSION_HOURS * 60 * 60 * 1000 }))
  return `${payload}.${signature(payload)}`
}

function sessionUser(cookie = '') {
  const token = cookie.match(/(?:^|; )session=([^;]+)/)?.[1]
  if (!token) return null
  const [payload, providedSignature] = token.split('.')
  if (!payload || !providedSignature) return null
  const expectedSignature = signature(payload)
  const provided = Buffer.from(providedSignature)
  const expected = Buffer.from(expectedSignature)
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return null
  try {
    const data = JSON.parse(decode(payload))
    if (!data.username || data.exp <= Date.now()) return null
    return users[data.username] ?? null
  } catch {
    return null
  }
}

function send(res, status, data, headers = {}) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value)
  res.end(data === undefined ? undefined : JSON.stringify(data))
}

async function body(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') return Buffer.from(req.body)
    if (Buffer.isBuffer(req.body) || req.body instanceof Uint8Array) return Buffer.from(req.body)
    return Buffer.from(JSON.stringify(req.body))
  }
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  return Buffer.concat(chunks)
}

function routePath(req) {
  const queryPath = req.query?.path
  if (typeof queryPath === 'string') return `/api/${queryPath.replace(/^\/+/, '')}`
  if (Array.isArray(queryPath)) return `/api/${queryPath.join('/').replace(/^\/+/, '')}`
  const pathname = new URL(req.url, 'http://local').pathname
  return pathname === '/api/index' ? '/api/' : pathname
}

export default async function handler(req, res) {
  const path = routePath(req)
  const route = `${req.method} ${path}`
  const user = sessionUser(req.headers.cookie)

  if (route === 'GET /api/branding') {
    return send(res, 200, { name: 'DailyCare Supermarket', logo_url: null })
  }
  if (route === 'GET /api/branding/logo') {
    return send(res, 404, { message: 'No logo.' })
  }
  if (route === 'POST /api/login') {
    let input
    try {
      input = JSON.parse((await body(req)).toString() || '{}')
    } catch {
      return send(res, 400, { message: 'Bad request.' })
    }
    const nextUser = users[input.username]
    if (!nextUser || input.password !== DEMO_PASSWORD) {
      return send(res, 422, { message: 'Wrong username or password.' })
    }
    return send(res, 200, nextUser, {
      'Set-Cookie': `session=${createSession(nextUser.username)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_HOURS * 60 * 60}`,
    })
  }
  if (!user) return send(res, 401, { message: 'Please sign in.' })
  if (route === 'GET /api/me') return send(res, 200, user)
  if (route === 'POST /api/logout') {
    return send(res, 204, undefined, { 'Set-Cookie': 'session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' })
  }
  if (route === 'POST /api/settings/branding') {
    if (user.role !== 'super_admin') return send(res, 403, { message: 'Only the super admin can change this.' })
    const form = await new Request('http://local/', {
      method: 'POST',
      headers: { 'content-type': req.headers['content-type'] ?? '' },
      body: await body(req),
    }).formData()
    const name = String(form.get('name') ?? '').trim()
    if (!name || name.length > 60) return send(res, 422, { message: 'Enter a name of 1 to 60 characters.' })
    return send(res, 200, { name, logo_url: null })
  }
  return send(res, 404, { message: 'Not found.' })
}
