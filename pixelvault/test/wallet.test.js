import test from 'node:test'
import assert from 'node:assert/strict'
import { discover, addressOf, connect } from '../src/wallet.js'
test('Wallet discovery does not request accounts and ignores duplicate announcements', async () => {
  const host = new EventTarget()
  const address = '0x' + '1'.repeat(40)
  const calls = []
  const provider = {
    request: async ({ method }) => {
      calls.push(method)
      return [address]
    },
  }
  const { wallets, scan } = discover(host, () => {})
  assert.equal(wallets.size, 0)
  host.addEventListener('eip6963:requestProvider', () =>
    host.dispatchEvent(
      new CustomEvent('eip6963:announceProvider', {
        detail: { provider, info: { name: 'Example' } },
      }),
    ),
  )
  scan()
  scan()
  assert.equal(wallets.size, 1)
  assert.equal(calls.length, 0)
  assert.equal(await connect(provider), address)
  assert.deepEqual(calls, ['eth_requestAccounts'])
})
test('Empty accounts and rejected requests leave the wallet disconnected', async () => {
  assert.equal(addressOf([]), '')
  await assert.rejects(connect({ request: async () => [] }))
  await assert.rejects(
    connect({
      request: async () => {
        throw new Error('Rejected')
      },
    }),
  )
})
