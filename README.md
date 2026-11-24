# BA Frontend

Frontend Nuxt SPA (`ssr: false`) yang di-deploy sebagai website statis di
Cloudflare Workers Static Assets. URL API dan gambar dikonfigurasi melalui
`runtimeConfig.public` di `nuxt.config.ts` (`NUXT_PUBLIC_API_URL` dan
`NUXT_PUBLIC_IMAGE_URL`, lihat `.env.example`).

## Development

Gunakan Node.js 22.22.3+ (atau versi 24/26 yang didukung Nuxt) dan Bun 1.4.3.

```bash
bun install --frozen-lockfile
bun run dev
```

Development server tersedia di `http://localhost:3000`.

## Tooling dan pemeriksaan kode

Proyek memakai Vite+ 1.3.0 dengan Oxlint dan Oxfmt default, dikonfigurasi di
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
bun run preview:cloudflare
```

Output statis ada di `.output/public`. Preview Cloudflare lokal tersedia di
`http://localhost:8787`.

`wrangler.jsonc` mengatur direktori output dan fallback SPA ke `index.html`,
sehingga URL halaman bisa dibuka langsung atau di-refresh. Header HTTP ada di
`public/_headers`; cache immutable hanya diterapkan pada aset build `/_nuxt/`.

Preset Nitro ditetapkan ke `static` di `nuxt.config.ts` agar environment Workers
CI tetap menghasilkan website statis. Script Wrangler memakai konfigurasi root
secara eksplisit agar redirect konfigurasi sisa build server tidak ikut dipakai.

## Deploy ke Cloudflare dari Git

Hubungkan repository ini melalui dashboard **Workers & Pages → Create
application → Import a repository**, lalu isi:

| Pengaturan            | Nilai                      |
| --------------------- | -------------------------- |
| Worker name           | `ba-fe`                    |
| Production branch     | Branch produksi repository |
| Build command         | `bun run generate`         |
| Deploy command        | `bun run deploy`           |
| Preview command       | `bun run deploy:preview`   |
| Path / Root directory | `/`                        |
| API token             | `Create new token`         |

Jika nama Worker berbeda, sesuaikan `name` di `wrangler.jsonc`. Preview builds
bisa diaktifkan untuk branch lain; `deploy:preview` mengunggah versi preview
tanpa mempromosikannya ke produksi.

Pada pengaturan build, set `NODE_VERSION=22.22.3` dan `BUN_VERSION=1.4.3`.
Cloudflare menginstal dependencies sebelum menjalankan build command.

## Deploy dari lokal

Login Cloudflare sekali sebelum deployment pertama:

```bash
bunx wrangler login
```

Build lalu deploy:

```bash
bun run generate
bun run deploy
```

Untuk validasi konfigurasi tanpa upload:

```bash
bun run deploy --dry-run
```

## Domain dan autentikasi

Tambahkan domain frontend melalui pengaturan **Domains & Routes** Worker.
Jika domain frontend berubah, sesuaikan CORS dan `trustedOrigins` Better Auth
di backend. Request frontend memakai `credentials: "include"`; gunakan domain
frontend di bawah `ubberkahamanah.my.id` untuk pengujian login dengan API saat
ini agar tetap same-site. Preview `workers.dev` berbeda site dengan domain API.

Sebelum memindahkan domain produksi, cek login, refresh URL halaman, request API,
upload, dan gambar pada deployment baru.
