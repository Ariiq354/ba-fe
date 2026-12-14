# BA Frontend

Frontend Nuxt SPA (`ssr: false`) yang di-deploy sebagai website statis di
Railway Websites. URL API dan gambar dikonfigurasi melalui
`runtimeConfig.public` di `nuxt.config.ts`.

## Development

Gunakan Node.js 22.22.3+ (atau versi 24/26 yang didukung Nuxt) dan Bun 1.4.3.

```bash
bun install --frozen-lockfile
bun run dev
```

Development server tersedia di `http://localhost:3000`.

## Tooling dan pemeriksaan kode

Proyek memakai Vite+ dengan Oxlint dan Oxfmt default, dikonfigurasi di
`vite.config.ts`. Dependency Vite Nuxt diarahkan ke Vite+ core melalui override;
development dan build tetap memakai perintah Nuxt dan `nuxt.config.ts`.

```bash
bun run lint        # Oxlint
bun run lint:fix    # Oxlint dengan autofix
bun run fmt         # Format dengan Oxfmt
bun run fmt:check   # Periksa format tanpa mengubah file
bun run typecheck   # Pemeriksaan tipe Nuxt/Vue
bun run check       # vp check, lalu pemeriksaan tipe Nuxt/Vue
```

Pemeriksaan tipe Vue tetap menggunakan `nuxt typecheck`/`vue-tsc`, bukan hanya
checker TypeScript Vite+. ESLint dan preset Antfu tidak digunakan lagi.
Untuk integrasi editor, pasang ekstensi **Oxc** di VS Code atau **oxc-zed** di Zed.

## Build dan preview statis

```bash
bun run generate
bun run preview
```

Output statis ditulis langsung ke direktori `dist/` melalui `nitro.output.publicDir`
di `nuxt.config.ts` dengan preset `static`.

- `railpack.json` mengatur step build Railway agar menjalankan `bun run generate`.
- `public/_redirects` mengatur fallback SPA (`/* /index.html 200`), sehingga URL
  halaman bisa dibuka langsung atau di-refresh.
- `public/_headers` mengatur security header dan cache immutable untuk `/_nuxt/*`.

## Deploy ke Railway Websites dari Git

1. Buka [railway.com/new](https://railway.com/new) dan pilih **Website** (atau di
   project Railway yang ada, klik **Create** / `⌘K` lalu pilih **Website**).
2. Pilih repository GitHub ini.

Railpack otomatis mendeteksi Bun (`bun.lock`), menjalankan `bun run generate`
sesuai `railpack.json`, dan menyajikan folder `dist/` sebagai static site di
Railway CDN tanpa container.

Pengaturan di tab **Settings** Website (opsional untuk override eksplisit):

| Pengaturan       | Nilai                      |
| ---------------- | -------------------------- |
| Website type     | `Static site` / `Detected` |
| Output directory | `dist`                     |
| Fallback file    | `index.html`               |

Jika ingin mengunci versi runtime di Railway, tambahkan environment variable
`RAILPACK_NODE_VERSION` dan `RAILPACK_BUN_VERSION` pada service Website.

## Deploy dari lokal

Pasang [Railway CLI](https://docs.railway.com/cli) lalu login sekali sebelum
deployment pertama:

```bash
railway login
```

Deploy ke Railway Websites:

```bash
bun run deploy
```

Perintah tersebut menjalankan `railway up --website`. Jika direktori belum
ter-link ke service Website, CLI akan membuatnya otomatis, melakukan build via
Railpack, dan mencetak URL `*.up.railway.app`.

## Domain dan autentikasi

Tambahkan custom domain melalui **Settings → Networking** pada service Website
Railway. Jika domain frontend berubah, sesuaikan CORS dan `trustedOrigins` Better
Auth di backend. Request frontend memakai `credentials: "include"`; gunakan
domain frontend di bawah `ubberkahamanah.my.id` untuk pengujian login dengan API
saat ini agar tetap same-site. Domain bawaan `*.up.railway.app` berbeda site
dengan domain API.

Sebelum memindahkan domain produksi, cek login, refresh URL halaman, request API,
upload, dan gambar pada deployment baru.
