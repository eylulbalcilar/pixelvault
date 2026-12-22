import { $ } from './items.js'
let loading = false
export async function markets() {
  if (document.hidden || loading) return
  loading = true
  const coins = {
    bitcoin: 'BTC',
    ethereum: 'ETH',
    solana: 'SOL',
    dogecoin: 'DOGE',
    binancecoin: 'BNB',
  }
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=' +
        Object.keys(coins).join(',') +
        '&vs_currencies=usd&include_24hr_change=true',
      { signal: AbortSignal.timeout(10000) },
    )
    if (!res.ok) throw new Error()
    const data = await res.json()
    const entries = Object.entries(coins).map(([k, v]) => {
      const { usd, usd_24h_change: change } = data[k]
      if (!Number.isFinite(usd) || !Number.isFinite(change)) throw new Error()
      const row = document.createElement('span'),
        delta = document.createElement('em')
      delta.className = change < 0 ? 'down' : ''
      delta.textContent = change.toFixed(2) + '%'
      row.append(
        v +
          ' $' +
          usd.toLocaleString('en-US', { maximumFractionDigits: 6 }) +
          ' ',
        delta,
      )
      return row
    })
    $('#market').replaceChildren('24H / COINGECKO ', ...entries)
  } catch {
    $('#market').textContent =
      'Market feed unavailable · Vault prices are saved locally.'
  } finally {
    loading = false
  }
}
