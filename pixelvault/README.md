# PixelVault frontend

Run npm ci and npm run dev with Node.js 24. Run npm run lint, npm test and npm run build before publishing the dist directory.

- entry.js loads the gallery and starts the 3D scene when supported.
- three-main.js handles rendering and scroll progress. lock.js synthesizes the optional sound.
- vault.js manages collection state, editing, search, favorites and JSON export.
- collections.js and insights.js render the collection covers and the saved value breakdown.
- storage.js validates saved entries and image sources. Keep the image allowlist aligned with vercel.json and the API.
- wallet.js discovers browser providers and requests accounts only after a wallet is selected.
- markets.js reads public currency prices. items.js and archive.js supply the initial catalog and historical reference pieces.

Third-party notices are in THREE-LICENSE.txt and the fonts directory. Collection artwork is served by external hosts and belongs to its respective rights holders.
