// Build client React menjadi file statis di client/dist + index.html.
import tailwindPlugin from "bun-plugin-tailwind";
import { writeFileSync } from "node:fs";

const result = await Bun.build({
  entrypoints: ["./client/src/main.tsx"],
  outdir: "./client/dist",
  target: "browser",
  minify: true,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  plugins: [tailwindPlugin],
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

writeFileSync(
  "./client/dist/index.html",
  `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="color-scheme" content="light dark" />
    <link rel="icon" href="data:," />
    <link rel="stylesheet" href="./main.css" />
    <title>Aplikasi Belajar React</title>
    <script src="./main.js" type="module"></script>
  </head>
  <body>
    <div data-generated-space-root=""></div>
  </body>
</html>
`,
);

console.log("Build selesai: client/dist/");
