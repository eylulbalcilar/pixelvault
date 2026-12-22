import NFT from '../models/nft.model.js'
const fields = [
  'name',
  'creator',
  'category',
  'description',
  'imageUrl',
  'price',
]
const projection = fields.join(' ') + ' createdAt updatedAt'
function clean(body) {
  if (
    !body ||
    Array.isArray(body) ||
    Object.keys(body).length !== fields.length
  )
    return
  const data = {}
  for (const [key, max] of Object.entries({
    name: 70,
    creator: 55,
    category: 20,
    description: 2000,
    imageUrl: 2048,
  })) {
    const s = body[key]
    if (
      typeof s !== 'string' ||
      !s.trim() ||
      s.length > max ||
      /[<>\u0000-\u0008\u000b-\u001f]/.test(s)
    )
      return
    data[key] = s.trim()
  }
  if (
    !['Art', 'Gaming', 'Music', 'Photography', 'Other'].includes(data.category)
  )
    return
  if (!Number.isFinite(body.price) || body.price < 0 || body.price > 1e8) return
  const url = URL.parse(data.imageUrl)
  if (
    !url ||
    url.protocol !== 'https:' ||
    url.port ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !['alchemy.mypinata.cloud', 'nft2-cdn.alchemy.com', 'ipfs.io'].includes(
      url.hostname,
    )
  )
    return
  return { ...data, price: body.price }
}
export function validate(req, res, next) {
  const data = clean(req.body)
  if (!data) return res.status(400).json({ message: 'Invalid NFT fields' })
  res.locals.data = data
  next()
}
export async function getAllNFTs(req, res) {
  const page = req.query.page ?? '1'
  if (typeof page !== 'string' || !/^([1-9]\d{0,2})$/.test(page))
    return res.sendStatus(400)
  const items = await NFT.find({}, projection)
    .sort({ _id: 1 })
    .skip((Number(page) - 1) * 60)
    .limit(60)
    .maxTimeMS(2500)
    .lean()
  res.set('Cache-Control', 'public,max-age=15,s-maxage=60').json(items)
}
export async function createNFT(req, res) {
  const doc = await NFT.create(res.locals.data)
  res.status(201).json({ _id: doc._id })
}
export async function getNFTById(req, res) {
  const doc = await NFT.findById(req.params.id, projection)
    .maxTimeMS(2500)
    .lean()
  if (!doc) return res.sendStatus(404)
  res.json(doc)
}
export async function updateNFT(req, res) {
  const doc = await NFT.findByIdAndUpdate(
    req.params.id,
    { $set: res.locals.data },
    { runValidators: true, new: true, maxTimeMS: 2500, projection },
  )
  if (!doc) return res.sendStatus(404)
  res.json(doc)
}
export async function deleteNFT(req, res) {
  const doc = await NFT.findByIdAndDelete(req.params.id, { maxTimeMS: 2500 })
  res.sendStatus(doc ? 204 : 404)
}
