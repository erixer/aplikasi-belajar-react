# Aplikasi Belajar React — Versi Standalone (Publik)

Aplikasi belajar React 1 minggu untuk Ahmad: 8 sesi, 23 pelajaran, 22 latihan
kode — dari `useState` dan form (`handleChange`, `handleSubmit`, `htmlFor`)
sampai list/`map`/`key`, fetch `useEffect`, pagination, cart, dan simulasi
livecode 60 menit dengan timer. Setiap latihan punya editor kode di dalam
aplikasi: tombol **Jalankan** merender hasil kodemu, **Periksa jawaban**
menguji perilaku aplikasimu sungguhan (mengetik, klik, submit).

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
  App.tsx        UI: home, sesi, pelajaran, editor latihan, timer livecode
  curriculum.ts  8 sesi / 23 pelajaran / 22 latihan (materi Bahasa Indonesia)
  mini-react.ts  renderer mini-React + pemeriksaan latihan (jalan di browser)
  exec.ts        Jalankan / Periksa jawaban via mini-react
  api.ts         state (progres, draf, hasil) di localStorage
  theme.css      Tailwind v4 + variabel tema
server.ts        server file statis Bun (port 3003)
build.mjs        build client ke client/dist/
belajar-react.service  unit systemd untuk InstaBox dev
```

## Catatan keamanan

Kode yang diketik pengguna hanya dieksekusi di browsernya sendiri
(`new Function` di dalam halaman). Jangan menambahkan endpoint
eksekusi kode di server — URL ini publik.
