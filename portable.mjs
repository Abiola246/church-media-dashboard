import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const read = (x) => readFileSync("dist/" + x, "utf8");
const files = Object.fromEntries(
  readdirSync("dist")
    .filter((x) =>
      /^booth\d+\.jpg$|^logo\.jpg$|^\d+\.png$|^handbook\.pdf$/.test(x),
    )
    .map((x) => ["/" + x, readFileSync("dist/" + x, "base64")]),
);
writeFileSync(
  "Media-Booth.html",
  read("index.html")
    .replace(/<meta charset="utf-8" \/>/, "")
    .replace('<html lang="en">', '<html lang="en"><meta charset="utf-8">')
    .replace(/<link rel="manifest"[^>]+>/, "")
    .replace(
      /<link rel="stylesheet" crossorigin href="([^"]+)">/,
      (_, x) => "<style>" + read(x) + "</style>",
    )
    .replace(
      /<script type="module" crossorigin src="([^"]+)"><\/script>/,
      (_, x) => `<script type="module">
window.boothFiles={}
for(const [name,b64] of Object.entries(${JSON.stringify(files)})){
window.boothFiles[name]=URL.createObjectURL(new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type:name.endsWith('pdf')?'application/pdf':name.endsWith('jpg')?'image/jpeg':'image/png'}))}
${read(x).replace(/<\/script/gi, "<\\/script")}
</script>`,
    ),
);
