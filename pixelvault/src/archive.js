const sales = [
  [5822, 8000, '12 Feb 2022'],
  [4156, 2690, '15 Jul 2022'],
  [8857, 2000, '11 Sep 2021'],
  [7804, 4850, '20 Mar 2024'],
  [3100, 4500, '04 Mar 2024'],
  [2338, 1500, '06 Aug 2021'],
  [2924, 3300, '28 Sep 2022'],
  [5577, 2500, '09 Feb 2022'],
  [4464, 2500, '12 Jul 2022'],
  [5217, 2250, '30 Jul 2021'],
  [7252, 1600, '04 Aug 2021'],
  [2140, 1600, '30 Jul 2021'],
]
export const punks = sales.map(([id, price, date]) => ({
  _id: 'punk' + id,
  name: 'Punk #' + id,
  creator: 'CryptoPunks',
  category: 'Pixel art',
  archive: true,
  price,
  date,
  imageUrl:
    'https://files.larvalabs.com/cryptopunks/original/punk' + id + '.png',
  link: 'https://www.cryptopunks.app/cryptopunks/details/' + id,
  description:
    'Historical sale recorded on ' +
    date +
    ' in the Larva Labs archive. This is a reference piece and is excluded from your vault value.',
}))
