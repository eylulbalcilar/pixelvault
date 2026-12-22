import test from 'node:test'
import assert from 'node:assert/strict'
import { works } from '../src/items.js'
import { readVault, normalize, validImage } from '../src/storage.js'
test('The bundled collection can be stored and restored', () => {
  const state = readVault(JSON.stringify({ items: works, favs: [], log: [] }))
  assert.equal(state.items.length, 36)
  assert.equal(new Set(state.items.map((n) => n._id)).size, 36)
})
test('Keep stored items separate from archive metadata', () => {
  const item = normalize({ ...works[0], archive: true, link: 'unexpected' })
  assert.equal(item.archive, undefined)
  assert.equal(item.link, undefined)
  assert.equal(normalize({ ...works[0], price: -1 }), null)
  assert.equal(validImage('https://example.org/a.png'), false)
  assert.throws(() => readVault('{"items":null}'))
})
