export function insights({ state, grid, total, amount, safe, art, detail }) {
  const groups = [...new Set(state.items.map((n) => n.creator))]
    .map((c, i) => {
      const items = state.items.filter((n) => n.creator === c)
      return {
        c,
        items,
        v: total(items),
        color: ['#beff36', '#cb99ff', '#70dcff', '#ff997b'][i % 4],
      }
    })
    .sort((a, b) => b.v - a.v)
  const sum = total(state.items)
  grid.innerHTML =
    '<div id="metrics">' +
    [
      ['SAVED VALUE', amount(total(state.items)) + ' ETH'],
      ['NFTS', state.items.length],
      ['FAVORITES', state.favs.length],
    ]
      .map(([k, v]) => '<div><small>' + k + '</small>' + v + '</div>')
      .join('') +
    '</div><h3>Value by collection</h3><div class="graph">' +
    groups
      .map(
        (g) =>
          '<div style="width:' +
          (g.v / (sum || 1)) * 100 +
          '%;background:' +
          g.color +
          '"></div>',
      )
      .join('') +
    '</div>' +
    groups
      .map(
        (g) =>
          '<div class="row"><i style="background:' +
          g.color +
          '"></i>' +
          safe(g.c) +
          '<span>' +
          g.items.length +
          ' NFTs &nbsp; ' +
          ((100 * g.v) / (sum || 1)).toFixed(1) +
          '%</span>' +
          amount(g.v) +
          ' ETH</div>',
      )
      .join('') +
    '<h3>Highest saved prices</h3>' +
    [...state.items]
      .sort((a, b) => b.price - a.price)
      .slice(0, 5)
      .map(
        (n) =>
          '<button class="row wide">' +
          art(n) +
          safe(n.name) +
          '<span>' +
          amount(n.price) +
          ' ETH ↗</span></button>',
      )
      .join('') +
    '<p>Starting prices are examples, not live valuations. Archive sales are excluded.</p>'
  ;[...grid.querySelectorAll('button')].forEach(
    (b, i) =>
      (b.onclick = () =>
        detail([...state.items].sort((a, b) => b.price - a.price)[i])),
  )
}
