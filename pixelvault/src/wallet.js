export function discover(host, changed) {
  const wallets = new Map()
  function add(provider, name) {
    if (typeof provider?.request !== 'function' || wallets.has(provider)) return
    const label =
      typeof name === 'string' && name.trim()
        ? name.trim().slice(0, 48)
        : 'Browser wallet'
    wallets.set(provider, label)
    changed(wallets)
  }
  host.addEventListener('eip6963:announceProvider', (event) =>
    add(event.detail?.provider, event.detail?.info?.name),
  )
  function scan() {
    host.dispatchEvent(new Event('eip6963:requestProvider'))
    const provider = host.ethereum
    if (Array.isArray(provider?.providers) && provider.providers.length) {
      for (const p of provider.providers) add(p)
    } else if (!wallets.size) add(provider)
  }
  host.addEventListener('ethereum#initialized', scan)
  scan()
  return { wallets, scan }
}
export const addressOf = (accounts) =>
  Array.isArray(accounts) &&
  typeof accounts[0] === 'string' &&
  /^0x[0-9a-f]{40}$/i.test(accounts[0])
    ? accounts[0]
    : ''
export async function connect(provider) {
  const address = addressOf(
    await provider.request({ method: 'eth_requestAccounts' }),
  )
  if (!address) throw new Error('Empty account')
  return address
}
export function initWallet(show, panel, notice) {
  const trigger = document.querySelector('#wallet')
  let address = '',
    provider = null,
    pending = false,
    attempt = 0
  trigger.hidden = false
  const { wallets, scan } = discover(window, () => {
    if (panel.open && panel.querySelector('#choices') && !pending)
      queueMicrotask(render)
  })
  function update(accounts) {
    address = addressOf(accounts)
    trigger.textContent = address
      ? address.slice(0, 6) + '…' + address.slice(-4)
      : 'Connect Wallet'
    if (!address && provider) {
      provider.removeListener?.('accountsChanged', update)
      provider.removeListener?.('disconnect', disconnect)
      provider = null
    }
    if (panel.open && panel.querySelector('#choices')) render()
  }
  function disconnect() {
    update([])
  }
  function button(parent, text, action, style = 'secondary') {
    const b = document.createElement('button')
    b.className = style
    b.textContent = text
    b.onclick = action
    parent.append(b)
  }
  function render(message = '') {
    const root = panel.querySelector('#choices')
    if (!root || !panel.open) return
    root.replaceChildren()
    const title = panel.querySelector('h3'),
      note = panel.querySelector('p')
    title.textContent = address ? 'Connected wallet' : 'Connect Wallet'
    if (address) {
      note.textContent = address
      button(root, 'Disconnect from PixelVault', disconnect)
      return
    }
    if (pending) {
      note.textContent =
        'Approve account access in your wallet. No signature or transaction is requested.'
      return
    }
    note.textContent =
      message || 'Choose a wallet to share your public address.'
    for (const [p, name] of wallets)
      button(root, name, () => request(p), 'primary')
  }
  async function request(p) {
    if (pending) return
    pending = true
    const id = ++attempt
    render()
    try {
      const account = await connect(p)
      if (id !== attempt || !panel.open) return
      provider = p
      provider.on?.('accountsChanged', update)
      provider.on?.('disconnect', disconnect)
      update([account])
    } catch (error) {
      if (id !== attempt) return
      pending = false
      render(
        error?.code === 4001
          ? 'Connection declined. Choose a wallet to retry.'
          : error?.code === -32002
            ? 'A request is already open. Check your wallet extension.'
            : 'Could not connect. Unlock your wallet and try again.',
      )
    } finally {
      if (id === attempt) pending = false
    }
  }
  panel.addEventListener('close', () => {
    attempt++
    pending = false
  })
  trigger.onclick = () => {
    scan()
    if (!wallets.size) return notice('No wallet detected in this browser.')
    show(
      '<div class="sheet"><small>PIXELVAULT / ETHEREUM</small><h3></h3><p role="status"></p><div id="choices"></div></div>',
    )
    render()
  }
}
