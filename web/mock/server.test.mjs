import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createMockServer } from './server.mjs'

let server, base
before(async () => {
  server = createMockServer()
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  base = `http://127.0.0.1:${server.address().port}`
})
after(() => server.close())

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpBywAAAABJRU5ErkJggg==', 'base64')

async function signIn(username, password = 'demo1234') {
  const res = await fetch(`${base}/api/login`, { method: 'POST', body: JSON.stringify({ username, password }) })
  return { status: res.status, cookie: res.headers.get('set-cookie')?.split(';')[0] }
}

function save(cookie, fields, headers = {}) {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) form.append(key, value)
  return fetch(`${base}/api/settings/branding`, { method: 'POST', body: form, headers: { ...headers, ...(cookie && { cookie }) } })
}

const current = async () => (await fetch(`${base}/api/branding`)).json()

test('a wrong password is refused', async () => {
  assert.equal((await signIn('josh', 'nope')).status, 422)
  assert.equal((await signIn('__proto__')).status, 422)
})

test('branding cannot be changed without signing in', async () => {
  assert.equal((await save(null, { name: 'X' })).status, 401)
})

test('a cashier cannot change branding', async () => {
  const { cookie } = await signIn('ama')
  assert.equal((await save(cookie, { name: 'X' })).status, 403)
  assert.equal((await current()).name, 'DailyCare Supermarket')
})

test('another website cannot change branding', async () => {
  const { cookie } = await signIn('josh')
  assert.equal((await save(cookie, { name: 'X' }, { origin: 'http://evil.example' })).status, 403)
})

test('the super admin changes name and logo, then goes back to the default logo', async () => {
  const { cookie } = await signIn('josh')
  const res = await save(cookie, { name: 'New Name', logo: new Blob([PNG], { type: 'image/png' }) })
  assert.equal(res.status, 200)
  const { logo_url, name } = await current()
  assert.equal(name, 'New Name')
  const logo = await fetch(base + logo_url)
  assert.equal(logo.headers.get('content-type'), 'image/png')
  assert.equal((await (await save(cookie, { name: 'New Name', remove_logo: '1' })).json()).logo_url, null)
})

test('a file that only claims to be an image is refused and nothing changes', async () => {
  const { cookie } = await signIn('josh')
  const before = await current()
  const res = await save(cookie, { name: 'Should not save', logo: new Blob(['<svg/>'], { type: 'image/png' }) })
  assert.equal(res.status, 422)
  assert.deepEqual(await current(), before)
})

test('files outside the built app are not served', async () => {
  const res = await fetch(`${base}/..%2f..%2fpackage.json`)
  assert.doesNotMatch(await res.text(), /dailycare-pos-web/)
})
