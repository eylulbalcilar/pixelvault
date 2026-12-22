import { insights } from './insights.js'
import { collections } from './collections.js'
import { markets } from './markets.js'
import { initWallet } from './wallet.js'
import { works, $ } from './items.js'
import { punks } from './archive.js'
import { normalize, key, validImage, readVault } from './storage.js'
const panel = $('#panel'),
  grid = $('#grid')
let state = { items: [...works], favs: [], log: [] },
  tab = 0,
  filter = '',
  saved = false,
  list = false,
  timer
let writable = true
try {
  const raw = localStorage.getItem(key)
  if (raw) state = readVault(raw)
} catch {
  writable = false
  notice('Saved data unavailable. Changes will stay in this tab.')
}
window.addEventListener('storage', (e) => {
  if (e.key !== key) return
  writable = false
  notice('Collection changed in another tab. Reload before editing.')
})
const all = () => [...state.items, ...punks]
const safe = (s) =>
  String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const amount = (n) =>
  Number(n).toLocaleString('en-US', { maximumFractionDigits: 6 })
const paths = {
  heart: 'M12 21 3.5 12.5C-2 6 6 0 12 6 18 0 26 6 20.5 12.5Z',
  list: 'M3 5H21M3 12H21M3 19H21',
  grid: 'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  search: 'M16 16L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10',
}
const icon = (id) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[id] +
  '"/></svg>'
const art = (n) =>
  '<img class="' +
  (n.archive ? 'pixel' : '') +
  '" loading="lazy" referrerpolicy="no-referrer" src="' +
  safe(n.archive || validImage(n.imageUrl) ? n.imageUrl : '') +
  '" alt="' +
  safe(n.name) +
  '">'
const favorite = (n) => state.favs.includes(n._id)
const heart = (n) =>
  '<button class="heart" aria-label="Favorite ' +
  safe(n.name) +
  '" aria-pressed="' +
  favorite(n) +
  '">' +
  icon('heart') +
  '</button>'
const total = (items) => items.reduce((a, n) => a + Number(n.price), 0)
function notice(msg) {
  clearTimeout(timer)
  $('#notice').textContent = msg
  timer = setTimeout(() => ($('#notice').textContent = ''), 3200)
}
function persist(msg) {
  state.log.unshift({ msg, date: new Date().toISOString() })
  state.log.length = Math.min(200, state.log.length)
  try {
    if (!writable) throw new Error()
    localStorage.setItem(key, JSON.stringify(state))
    notice(msg)
  } catch {
    notice('Storage unavailable. Changes last until reload.')
  }
  draw()
}
$('.search').insertAdjacentHTML('afterbegin', icon('search'))
$('#saved').innerHTML = icon('heart')
$('#layout').innerHTML = icon('list')
let featured
function spotlight(items) {
  const n =
    (tab === 1 &&
      filter &&
      items.find((a) => a.creator === filter && a._id === state.favs.at(-1))) ||
    (tab === 1 && filter && items.find((a) => a.creator === filter)) ||
    items.find((a) => a._id === state.favs.at(-1)) ||
    items[0]
  if (!n) return
  if (
    featured !== n._id ||
    $('#portrait img')?.getAttribute('src') !== n.imageUrl
  ) {
    featured = n._id
    for (const sel of ['#portrait', '#backdrop']) {
      $(sel).innerHTML = art(n).replace(
        'loading="lazy"',
        'fetchpriority="high"',
      )
      $(sel).setAttribute('aria-hidden', 'true')
    }
  }
  $('#edition').innerHTML =
    '<b></b> ' +
    (favorite(n) ? 'FAVORITE' : 'FEATURED') +
    ' &nbsp; / &nbsp; ' +
    safe(n.creator).toUpperCase()
  $('#title').textContent = n.name
  $('#signature').textContent = n.archive
    ? 'Archive sale  ·  ' + amount(n.price) + ' ETH  ·  ' + n.date
    : amount(n.price) +
      ' ETH  ·  Saved price  ·  ' +
      n.category +
      '  ·  Ethereum'
  $('#pin').innerHTML = heart(n)
  $('#pin button').onclick = () => toggle(n)
  $('#inspect').onclick = () => detail(n)
}
$('.spotlight').onpointermove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect()
  $('#portrait').style.transform =
    'translate(' +
    ((e.clientX - rect.left) / rect.width - 0.5) * 16 +
    'px,' +
    ((e.clientY - rect.top) / rect.height - 0.5) * 12 +
    'px)'
}
$('.spotlight').onpointerleave = () => ($('#portrait').style.transform = '')
function visible() {
  const q = $('#query').value.toLowerCase().trim()
  const result = all().filter(
    (n) =>
      (!filter || n.creator === filter) &&
      (!saved || favorite(n)) &&
      [n.name, n.creator, n.category].join(' ').toLowerCase().includes(q),
  )
  const sort = $('#sort').value
  if (sort)
    result.sort((a, b) =>
      sort === 'name'
        ? a.name.localeCompare(b.name, undefined, { numeric: true })
        : sort === 'new'
          ? (b.createdAt || '').localeCompare(a.createdAt || '')
          : Number(!!a.archive) - Number(!!b.archive) ||
            (a.price - b.price) * (sort === 'low' ? 1 : -1),
    )
  return result
}
const order = ['BAYC', 'Doodles', 'Azuki']
const rank = (c) => (c === 'CryptoPunks' ? 100 : order.indexOf(c) + 1 || 99)
function draw() {
  const items = all(),
    creators = [...new Set(items.map((n) => n.creator))].sort(
      (a, b) => rank(a) - rank(b),
    )
  spotlight(items)
  const tabs = [...$('#tabs').children]
  tabs.forEach((b, i) => b.classList.toggle('active', i === tab))
  $('.tools').hidden = tab !== 1
  grid.className = tab !== 1 ? 'chart' : list ? 'list' : ''
  $('#end small').textContent = ''
  if (tab === 0)
    return collections(items, creators, { grid, safe, art, choose })
  if (tab === 2)
    return insights({ state, grid, total, amount, safe, art, detail })
  if (tab === 3) {
    grid.innerHTML =
      '<h3>Local activity</h3>' +
      state.log
        .map(
          (e) =>
            '<div class="row">' +
            safe(e.msg) +
            '<span>' +
            new Date(e.date).toLocaleString() +
            '</span></div>',
        )
        .join('') +
      '<div class="row">Vault loaded<span>Starting prices are examples</span></div>'
    return
  }
  if (!creators.includes(filter)) filter = ''
  const old = $('#filters').scrollLeft
  $('#filters').innerHTML = ['', ...creators]
    .map(
      (c) =>
        '<button class="' +
        (c === filter ? 'active' : '') +
        '">' +
        (c ? art(items.find((n) => n.creator === c)) + safe(c) : 'All') +
        ' <span>' +
        (c ? items.filter((n) => n.creator === c).length : items.length) +
        '</span></button>',
    )
    .join('')
  const strip = $('#filters'),
    active = strip.querySelector('.active')
  strip.scrollLeft = old
  const delta =
    active.getBoundingClientRect().left - strip.getBoundingClientRect().left
  if (delta < 0 || delta + active.offsetWidth > strip.clientWidth)
    strip.scrollLeft += delta - (strip.clientWidth - active.offsetWidth) / 2
  ;[...$('#filters').children].forEach(
    (b, i) =>
      (b.onclick = () => {
        filter = creators[i - 1] || ''
        draw()
      }),
  )
  $('#saved').setAttribute('aria-pressed', saved)
  const rows = visible()
  $('#end small').textContent = rows.length + ' / ' + items.length + ' ASSETS'
  grid.innerHTML = rows
    .map(
      (n) =>
        '<article class="tile"><button class="item"><span class="art">' +
        art(n) +
        '</span><span class="meta"><span><small>' +
        safe(n.creator) +
        '</small>' +
        safe(n.name) +
        '</span><span class="price"><small>' +
        (n.archive ? 'SALE · ' + n.date.slice(-4) : 'PRICE') +
        '</small>' +
        (amount(n.price) + '<em>ETH</em>') +
        '</span></span></button>' +
        heart(n) +
        '</article>',
    )
    .join('')
  if (!rows.length) {
    grid.innerHTML =
      '<div class="empty"><h3>' +
      (saved && !state.favs.length ? 'No favorites yet' : 'No matches') +
      '</h3><p>Use the heart on an artwork to save it here.</p><button class="secondary">Show all assets</button></div>'
    $('#grid button').onclick = reset
  }
  ;[...grid.querySelectorAll('article')].forEach((el, i) => {
    el.querySelector('.item').onclick = () => detail(rows[i])
    el.querySelector('.heart').onclick = () => toggle(rows[i])
  })
}
function reset() {
  tab = 1
  saved = false
  filter = ''
  $('#query').value = ''
  $('#sort').value = ''
  draw()
}
function toggle(n) {
  const removing = favorite(n)
  state.favs = removing
    ? state.favs.filter((id) => id !== n._id)
    : [...state.favs, n._id]
  persist(
    n.name + (removing ? ' removed from favorites' : ' saved to favorites'),
  )
}
function choose(creator) {
  tab = 1
  filter = creator
  saved = false
  list = false
  $('#layout').innerHTML = icon('list')
  $('#layout').ariaLabel = $('#layout').title = 'List view'
  $('#query').value = ''
  $('#sort').value = ''
  draw()
}
function show(html, cls = 'compact') {
  panel.className = cls
  panel.innerHTML = '<button id="close" aria-label="Close">×</button>' + html
  $('#close').onclick = () => panel.close()
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  $('#close').focus({ preventScroll: true })
}
function detail(n) {
  show(
    '<div class="detail"><div><button aria-label="Enlarge artwork">' +
      art(n) +
      '</button></div><div class="info"><small>' +
      safe(n.creator) +
      ' / ' +
      safe(n.category) +
      '</small><h3>' +
      safe(n.name) +
      '</h3><div class="row"><span>' +
      (n.archive ? 'Archive sale' : 'Saved price') +
      '</span>' +
      (amount(n.price) + ' ETH') +
      '</div><p>' +
      safe(n.description) +
      '</p><div class="buttons">' +
      heart(n) +
      (n.archive
        ? '<a class="secondary" rel="noopener noreferrer" target="_blank" href="' +
          safe(n.link) +
          '">Token details ↗</a>'
        : '<button class="primary">Edit NFT</button><button class="secondary danger">Remove</button>') +
      '</div></div></div>',
    '',
  )
  $('.detail button').onclick = () => {
    show(art(n), 'zoom')
    $('#panel img').onclick = $('#close').onclick = () => detail(n)
  }
  $('#panel .heart').onclick = (e) => {
    toggle(n)
    e.currentTarget.setAttribute('aria-pressed', favorite(n))
  }
  if (n.archive) return
  $('#panel .primary').onclick = () => form(n)
  $('.danger').onclick = () => {
    show(
      '<div class="sheet"><h3>Remove ' +
        safe(n.name) +
        '?</h3><p>Only this browser’s collection will change.</p><div class="buttons"><button class="secondary">Cancel</button><button class="primary">Remove from vault</button></div></div>',
    )
    $('.sheet .secondary').onclick = () => detail(n)
    $('.sheet .primary').onclick = () => {
      state.items = state.items.filter((a) => a._id !== n._id)
      state.favs = state.favs.filter((id) => id !== n._id)
      panel.close()
      persist(n.name + ' removed')
    }
  }
}
function form(n) {
  show(
    '<div class="sheet"><small>SAVED ON THIS DEVICE</small><h3>' +
      (n ? 'Edit NFT' : 'Add NFT') +
      '</h3><form><label>Name<input name="name" required maxlength="70"></label><label>Creator<input name="creator" required maxlength="55"></label><label>Price in ETH<input name="price" type="number" step="0.000001" min="0" max="100000000" required></label><label>Category<select name="category"><option>Art</option><option>Gaming</option><option>Music</option><option>Photography</option><option>Other</option></select></label><label class="wide">Image URL · IPFS or Alchemy<input name="imageUrl" type="url" pattern="https://.+" placeholder="https://" required></label><label class="wide">Description<textarea name="description" required maxlength="2000"></textarea></label><button class="wide primary">Save locally</button></form></div>',
  )
  const f = $('form')
  if (n) for (const el of f.elements) if (el.name) el.value = n[el.name]
  f.onsubmit = (e) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(f))
    for (const k of Object.keys(data)) {
      data[k] = data[k].trim()
      if (!data[k]) return f.elements[k].focus()
    }
    if (!validImage(data.imageUrl)) {
      const field = f.elements.imageUrl
      field.setCustomValidity(
        'Use a public HTTPS image on ipfs.io, alchemy.mypinata.cloud or nft2-cdn.alchemy.com without query parameters.',
      )
      field.oninput = () => field.setCustomValidity('')
      return field.reportValidity()
    }
    data.price = Number(data.price)
    if (!Number.isFinite(data.price) || data.price < 0 || data.price > 1e8)
      return
    if (n) Object.assign(n, data)
    else
      state.items.unshift({
        ...data,
        _id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      })
    panel.close()
    if (!n) reset()
    persist(data.name + (n ? ' updated' : ' added'))
  }
}
$('#add').onclick = () => form()
$('#query').oninput = $('#sort').onchange = draw
$('#saved').onclick = () => {
  saved = !saved
  draw()
}
$('#layout').onclick = (e) => {
  list = !list
  const b = e.currentTarget
  b.innerHTML = icon(list ? 'grid' : 'list')
  b.ariaLabel = b.title = list ? 'Grid view' : 'List view'
  draw()
}
$('#end button').onclick = () =>
  document.body.classList.contains('static-view')
    ? scrollTo(0, 0)
    : $('#open').click()
;[...$('#tabs').children].forEach(
  (b, i) =>
    (b.onclick = () => {
      if (i !== 4) {
        tab = i
        draw()
        return
      }
      const a = document.createElement('a')
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(state, null, 2)], {
          type: 'application/json',
        }),
      )
      a.download = 'pixelvault.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }),
)
initWallet(show, panel, notice)
draw()
markets()
setInterval(markets, 120000)

async function refreshCollection() {
  if (state.log.length || !writable) return
  try {
    const response = await fetch(
      'https://pixelvault-e9lh.onrender.com/api/nfts',
      { signal: AbortSignal.timeout(20000) },
    )
    if (!response.ok) return
    const rows = await response.json()
    if (
      !Array.isArray(rows) ||
      !rows.length ||
      state.log.length ||
      panel.open ||
      !writable
    )
      return
    const fresh = new Map()
    for (const entry of rows) {
      const item = normalize(entry)
      if (!item) return
      fresh.set(item._id, item)
    }
    const order = new Map(works.map((n, i) => [n._id, i]))
    state.items = [...fresh.values()].sort(
      (a, b) => (order.get(a._id) ?? 999) - (order.get(b._id) ?? 999),
    )
    draw()
  } catch {
    return
  }
}
refreshCollection()

const deepLink = location.pathname.match(/^\/nft\/([a-z0-9-]+)$/i)
if (deepLink) {
  const item = all().find((n) => n._id === deepLink[1])
  requestAnimationFrame(() => {
    scrollTo(0, innerHeight * 1.54)
    if (item) detail(item)
    else notice('Item unavailable in this collection.')
  })
  panel.addEventListener('close', () => history.replaceState(null, '', '/'), {
    once: true,
  })
}
