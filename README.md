# Aplikasi Belajar — React & AI Engineer Python (Versi Standalone Publik)

Dua jalur belajar untuk Ahmad, dipilih lewat tab di beranda. Setiap modul
tampil sebagai kartu di beranda (nomor, status, tujuan, pratinjau pelajaran,
jumlah pelajaran/latihan, estimasi waktu, jadwal, progres); klik kartu
membuka detail modul berisi ringkasan, daftar "Isi modul", lalu "Materi
lengkap" semua pelajaran, plus navigasi modul sebelumnya/berikutnya.

- **React** (1 minggu): 8 sesi, 23 pelajaran, 22 latihan
kode — dari `useState` dan form (`handleChange`, `handleSubmit`, `htmlFor`)
sampai list/`map`/`key`, fetch `useEffect`, pagination, cart, dan simulasi
livecode 60 menit dengan timer. Setiap latihan punya editor kode di dalam
aplikasi: tombol **Jalankan** merender hasil kodemu, **Periksa jawaban**
menguji perilaku aplikasimu sungguhan (mengetik, klik, submit).

- **AI Engineer dengan Python** (sampai mahir): 10 fase, 33 pelajaran,
  32 latihan — fondasi Python, matematika & data, ML klasik dari nol,
  deep learning dari nol (termasuk backpropagation XOR), NLP & embedding,
  LLM engineering, RAG, AI agents, produksi/MLOps, dan capstone asisten
  RAG + tool plus simulasi interview. Setiap latihan punya editor Python
  yang benar-benar menjalankan kodemu di browser (interpreter Skulpt
  di-vendor lokal di `client/public/`, dimuat malas saat jalur AI dibuka —
  tanpa API key, tanpa biaya, bisa offline setelah termuat) dan
  **Periksa jawaban** memeriksa output programmu. Bagian LLM disimulasikan
  lokal dengan mock berbentuk API sungguhan. Ada juga Latihan Bebas Python.

Jadwal: Jumat malam 22.00–00.00 (Fondasi Form), Sabtu–Minggu 09.00–11.00,
Senin–Jumat 22.00–00.00.

## Yang berubah dari versi Muse (artifact)

Versi aslinya adalah artifact fullstack Muse yang memakai runtime Muse
(server actions + database SQLite + renderer di server). Versi ini
standalone agar bisa dibuka lewat URL publik tanpa runtime Muse:

- **Static app**: client React dibuild jadi file statis (`client/dist/`).
  Tidak ada database server.
- **Progres & draf di localStorage**: pelajaran selesai, draf kode, dan
  status lulus latihan tersimpan di browser masing-masing pengguna
  (kunci `belajar-react-state-v1`). Beda browser/perangkat = progres
  terpisah. Hapus data situs = progres hilang.
- **Kode latihan dijalankan di browser**: renderer mini-React
  (`client/src/mini-react.ts`, diporting tanpa perubahan dari server
  artifact) + Sucrase berjalan di sisi klien. Tidak ada endpoint
  eksekusi kode di server, jadi URL publik aman dibuka siapa saja.
- Isi kurikulum tidak berubah: 8 sesi, 23 pelajaran, 22 latihan, dan
  semua pemeriksaan (`type`/`click`/`expectText`/`expectValue`/
  `expectCode`) sama persis.

## Menjalankan lokal

Butuh [Bun](https://bun.sh) 1.x.

```bash
bun install
bun run build     # hasil di client/dist/
bun start         # server statis di http://localhost:3003
```

Atau sajikan `client/dist/` dengan server statis apa saja
(`python3 -m http.server`, nginx, dsb).

## Deploy ke InstaBox

Mesin `dev`, port **3003**, service systemd `belajar-react`:

```bash
# dari VM ini (instabox CLI sudah login)
instabox push dev ~/workspace/aplikasi-belajar-react-standalone/ /data/home/belajar-react
instabox exec dev 'sudo cp /data/home/belajar-react/belajar-react.service /etc/systemd/system/ && sudo systemctl daemon-reload && sudo systemctl enable --now belajar-react'
instabox port publish dev 3003 --public
# URL: https://3003-agq72m7hbxha33rjsxxpzhpfem.instabox.tech
```

Cek status: `instabox exec dev 'systemctl status belajar-react --no-pager'`.

## Struktur

```
client/src/
  App.tsx        UI: tab jalur, home, sesi/fase, pelajaran, editor, timer
  curriculum.ts  jalur React: 8 sesi / 23 pelajaran / 22 latihan
  curriculum-ai.ts (+ -1/-2/-3)  jalur AI: 10 fase / 33 pelajaran / 32 latihan
  mini-react.ts  renderer mini-React + pemeriksaan latihan (jalan di browser)
  python.ts      runner Python via Skulpt + pemeriksaan output latihan
client/public/   skulpt.min.js + skulpt-stdlib.js (vendor, disalin saat build)
tests/           harness verifikasi kurikulum AI (bun tests/run-ai-checks.ts)
                 + solusi acuan (hanya untuk tes, tidak diimpor aplikasi)
  api.ts         state (progres, draf, hasil) di localStorage
  theme.css      Tailwind v4 + variabel tema
server.ts        server file statis Bun (port 3003)
build.mjs        build client ke client/dist/
belajar-react.service  unit systemd untuk InstaBox dev
```

## Catatan keamanan

Kode yang diketik pengguna hanya dieksekusi di browsernya sendiri
(React via `new Function`, Python via interpreter Skulpt). Jangan
menambahkan endpoint eksekusi kode di server — URL ini publik.
