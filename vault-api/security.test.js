import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { createApp } from './src/app.js'
import { once } from 'node:events'
const token = randomBytes(32).toString('hex')
async function fixture(t, opts) {
  const server = createApp(opts).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  return (options = {}, path = '') =>
    fetch(
      'http://127.0.0.1:' + server.address().port + '/api/nfts' + path,
      options,
    )
}
test('Public read boundary, headers and request limits', async (t) => {
  const send = await fixture(t, { token: '', limit: 4 })
  for (const method of ['POST', 'PUT', 'DELETE'])
    assert.equal((await send({ method })).status, 403)
  const r = await send({}, '/invalid')
  assert.equal(r.status, 400)
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff')
  assert.equal((await send({}, '/invalid')).status, 429)
})
test('Admin access, request type, size and schema enforced before storage', async (t) => {
  const send = await fixture(t, { token })
  const post = { method: 'POST' }
  assert.equal((await send(post)).status, 401)
  const headers = { authorization: 'Bearer ' + token }
  assert.equal((await send({ ...post, headers })).status, 415)
  headers['content-type'] = 'application/json'
  const submit = (obj) => send({ ...post, headers, body: JSON.stringify(obj) })
  assert.equal((await submit({ name: 'a'.repeat(14000) })).status, 413)
  const sample = {
    name: 'Test',
    creator: 'Studio',
    price: 1,
    category: 'Art',
    description: 'Study',
    imageUrl: 'https://ipfs.io/ipfs/test',
  }
  for (const invalid of [
    { extra: 1 },
    { creator: {} },
    { price: '1' },
    { imageUrl: 'http://example.org' },
    { name: '' },
  ])
    assert.equal((await submit({ ...sample, ...invalid })).status, 400)
})
test('Only authorized service clients can create records', async (t) => {
  const { default: NFT } = await import('./src/models/nft.model.js')
  const sample = {
    name: 'Example',
    creator: 'Studio',
    price: 0,
    category: 'Art',
    description: 'Original print',
    imageUrl: 'https://ipfs.io/ipfs/example',
  }
  const create = t.mock.method(NFT, 'create', async (data) => {
    assert.deepEqual(data, sample)
    return { _id: '123456789012345678901234' }
  })
  const send = await fixture(t, { token })
  const options = {
    method: 'POST',
    headers: {
      authorization: 'Bearer ' + token,
      'content-type': 'application/json',
    },
    body: JSON.stringify(sample),
  }
  assert.equal(
    (
      await send({
        ...options,
        headers: { ...options.headers, origin: 'https://example.org' },
      })
    ).status,
    403,
  )
  assert.equal(create.mock.callCount(), 0)
  assert.equal((await send(options)).status, 201)
  assert.equal(create.mock.callCount(), 1)
})
