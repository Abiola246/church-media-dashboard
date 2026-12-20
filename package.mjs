import { readdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true })
  .filter((x) => x.includes("."))
  .map((x) => "/" + x.replaceAll("\\", "/"));
const hash = createHash("sha256");
for (const x of files) hash.update(readFileSync("dist" + x));
writeFileSync(
  "dist/sw.js",
  `const key='booth-${hash.digest("hex")}'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(${JSON.stringify(["/", ...files])})).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('booth-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}`,
);
