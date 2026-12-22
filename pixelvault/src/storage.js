export const key = 'pixelvault.local.v1'
export function validImage(value) {
  try {
    const u = new URL(value)
    return (
      typeof value === 'string' &&
      value.length <= 2048 &&
      u.protocol === 'https:' &&
      ['nft2-cdn.alchemy.com', 'alchemy.mypinata.cloud', 'ipfs.io'].includes(
        u.hostname,
      ) &&
      !u.port &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash
    )
  } catch {
    return false
  }
}
export function normalize(entry) {
  if (!entry || typeof entry !== 'object') return null
  const {
    _id,
    name,
    creator,
    price,
    category,
    description,
    imageUrl,
    createdAt,
  } = entry
  if (
    typeof _id !== 'string' ||
    !/^([a-f0-9]{24}|[a-f0-9-]{36})$/i.test(_id) ||
    ![name, creator, category, description].every(
      (v) => typeof v === 'string' && v.trim() && v.length <= 2000,
    ) ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 1e8 ||
    !validImage(imageUrl)
  )
    return null
  return {
    _id,
    name,
    creator,
    price,
    category,
    description,
    imageUrl,
    createdAt: typeof createdAt === 'string' ? createdAt : '',
  }
}
export function readVault(raw) {
  const value = JSON.parse(raw)
  if (!value || !['items', 'favs', 'log'].every((k) => Array.isArray(value[k])))
    throw new Error('Invalid collection')
  const items = value.items.map(normalize)
  if (items.some((n) => !n)) throw new Error('Invalid entry')
  const favs = value.favs.filter(
    (id) => typeof id === 'string' && !/^wave[0-5]$/.test(id),
  )
  const log = value.log
    .filter((e) => typeof e?.msg === 'string' && typeof e.date === 'string')
    .slice(0, 200)
  return { items, favs, log }
}
