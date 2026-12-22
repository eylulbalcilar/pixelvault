import { $ } from './items.js'
export function collections(items, creators, { grid, safe, art, choose }) {
  grid.className = 'covers'
  const names = creators
  grid.innerHTML = names
    .map((creator, index) => {
      const pieces = items.filter((n) => n.creator === creator)
      const covers = [pieces[0], pieces[1], pieces[2]].filter(Boolean)
      const title = creator === 'BAYC' ? 'Bored Ape Yacht Club' : safe(creator)
      return (
        '<button class="cover"><span class="triptych">' +
        covers.map((n) => '<span>' + art(n) + '</span>').join('') +
        '</span><span class="coverName"><span><small>' +
        String(index + 1).padStart(2, '0') +
        ' &nbsp; / &nbsp; ' +
        pieces.length +
        (pieces[0].archive ? ' ARCHIVE PICKS' : ' NFTS') +
        '</small>' +
        title +
        '</span><span class="arrow">↗</span></span></button>'
      )
    })
    .join('')
  ;[...grid.children].forEach(
    (b, index) =>
      (b.onclick = () => {
        choose(names[index])
        $('#tabs').scrollIntoView({ block: 'start' })
      }),
  )
  $('#end small').textContent =
    names.length + ' COLLECTIONS  /  ' + items.length + ' PIECES'
}
