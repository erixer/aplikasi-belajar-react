// Static file server untuk aplikasi belajar React (standalone).
// Tidak ada endpoint eksekusi kode di server: kode latihan dijalankan
// di browser masing-masing pengguna (lihat client/src/exec.ts).
// Jalankan: bun server.ts   (PORT default 3003)

const PORT = Number(process.env.PORT ?? 3003);
const DIST = new URL("./client/dist/", import.meta.url);

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/health") {
      return Response.json({ ok: true, app: "aplikasi-belajar-react-standalone" });
    }
    let rel = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    if (rel === "") rel = "index.html";
    if (rel.includes("..")) return new Response("Not found", { status: 404 });
    const file = Bun.file(new URL(rel, DIST));
    if (await file.exists()) return new Response(file);
    return new Response(Bun.file(new URL("index.html", DIST)));
  },
});

console.log(`Aplikasi Belajar React jalan di http://localhost:${server.port}`);
