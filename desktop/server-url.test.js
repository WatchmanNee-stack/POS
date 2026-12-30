const { test } = require('node:test')
const assert = require('node:assert/strict')
const { normaliseServerUrl } = require('./server-url')

test('accepts addresses people are likely to type', () => {
  assert.equal(normaliseServerUrl('192.168.1.10:8000'), 'http://192.168.1.10:8000')
  assert.equal(normaliseServerUrl(' https://pos.example.com/sign-in '), 'https://pos.example.com')
})

test('refuses anything that is not a web server', () => {
  for (const bad of ['', 'file:///etc/passwd', 'javascript://alert(1)', 'http://user:pw@host', 'two words'])
    assert.equal(normaliseServerUrl(bad), null, bad)
})
