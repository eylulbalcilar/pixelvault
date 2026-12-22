# PixelVault

[Open PixelVault](https://pixelvault-three.vercel.app)

Explore Ethereum collectibles through an interactive Three.js vault. Choose a collection, inspect artwork, save favorites, edit a personal list and export it as JSON. Browsers without WebGL 2 open the gallery directly.

## Collection data

The public API supplies Azuki, Doodles and Bored Ape Yacht Club records. A bundled snapshot keeps the gallery available during service startup. Twelve historical CryptoPunks sales appear in a separate selection sourced from the [Larva Labs archive](https://archive.larvalabs.com/cryptopunks/topsales). Archive prices are excluded from saved totals. The initial collection prices are examples. CoinGecko provides the separate market feed.

Edits and favorites stay in the current browser profile. Export the collection before clearing site data. A wallet connection shares the selected address with the page. It does not import holdings, authorize edits to the shared catalog, sign messages or submit transactions.

## Development

Use Node.js 24 and run these commands from the respective directories.

| Directory | Install | Check | Start |
| --- | --- | --- | --- |
| pixelvault | npm ci | npm run lint && npm test && npm run build | npm run dev |
| vault-api | npm ci | npm test | npm run dev |

The frontend uses Vite and JavaScript. Production browser headers and detail routes are configured in pixelvault/vercel.json. See [frontend notes](pixelvault/README.md) for the application layout.

## Service settings

Store MONGO_URI in the server's environment. Set PUBLIC_ORIGIN to the frontend origin. CLIENT_URL is accepted for existing installations. PORT defaults to 5000. The optional import script requires a server-side ALCHEMY_URL. Run imports only against the intended database with a verified backup.

GET /api/nfts lists up to 60 items per page starting at page 1. GET /api/nfts/:id reads one item. Public writes are disabled. Keep VAULT_ADMIN_TOKEN unset unless a trusted service needs write access. For that use case, configure an independent random secret of at least 32 bytes, sent as a bearer token over HTTPS from the service. This grants access to the shared catalog. Never include it in a browser build.

Application limits are 120 requests and 12 write attempts per minute per IP per process. Configure TRUSTED_PROXY_CIDRS only for verified forwarding proxies. Without trusted forwarding, clients behind a proxy may share its quota. For multiple replicas, use a shared limit store and provider-level traffic controls.

The repository does not include credentials or database dumps in the current release. Keep local secrets and backups out of version control.
