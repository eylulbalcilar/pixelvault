import mongoose from 'mongoose'
import dotenv from 'dotenv'
import NFT from './models/nft.model.js'

dotenv.config()

const collections = [
  {
    address: '0x8a90CAb2b38dba80c64b7734e58Ee1dB38B8992e',
    name: 'Doodles',
    category: 'Art',
  },
  {
    address: '0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D',
    name: 'BAYC',
    category: 'Art',
  },
  {
    address: '0xED5AF388653567Af2F388E6224dC7C4b3241C544',
    name: 'Azuki',
    category: 'Art',
  },
]

const fetchAndSeedNFTs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('MongoDB connected')

    let allNFTs = []
    const nftApiBase = process.env.ALCHEMY_URL.replace('/v2/', '/nft/v3/')

    for (const collection of collections) {
      const response = await fetch(
        `${nftApiBase}/getNFTsForCollection?contractAddress=${collection.address}&withMetadata=true&limit=12`,
        { signal: AbortSignal.timeout(15000) },
      )
      if (!response.ok) throw new Error('Collection unavailable')
      const data = await response.json()
      if (!Array.isArray(data.nfts) || !data.nfts.length)
        throw new Error('Incomplete collection')

      const nfts = data.nfts.map((nft) => ({
        name: nft.name || `${collection.name} #${nft.tokenId}`,
        creator: collection.name,
        price: 0,
        category: collection.category,
        description: nft.description || `${collection.name} NFT`,
        imageUrl: (
          nft.image?.cachedUrl ||
          nft.image?.pngUrl ||
          nft.image?.thumbnailUrl ||
          nft.raw?.metadata?.image ||
          ''
        ).replace('ipfs://', 'https://alchemy.mypinata.cloud/ipfs/'),
      }))

      allNFTs = [...allNFTs, ...nfts]
      console.log(`${collection.name} fetched`)
    }

    if (allNFTs.length === 0) {
      console.log(
        'No NFTs fetched, aborting seed to avoid wiping the collection',
      )
      return
    }

    for (const row of allNFTs) await new NFT(row).validate()
    const operations = allNFTs.map((row) => ({
      updateOne: {
        filter: { creator: row.creator, name: row.name },
        update: { $setOnInsert: row },
        upsert: true,
        timestamps: false,
      },
    }))
    const result = await NFT.bulkWrite(operations)
    console.log(result.upsertedCount + ' new items imported')
  } catch {
    process.exitCode = 1
    console.error('Seeding failed')
  } finally {
    await mongoose.connection.close()
  }
}

fetchAndSeedNFTs()
