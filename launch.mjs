import { createServer } from "node:http";
import { readFile } from "node:fs";
import { execFile } from "node:child_process";
const url = "http://127.0.0.1:47261/";
createServer((req, res) => {
  const name = req.url === "/" ? "/index.html" : req.url;
  const type = {
    js: "text/javascript",
    html: "text/html",
    css: "text/css",
    png: "image/png",
    jpg: "image/jpeg",
    pdf: "application/pdf",
    webmanifest: "application/manifest+json",
  }[name.split(".").pop()];
  if (!/^\/(assets\/)?[\w-]+\.\w+$/.test(name) || typeof type !== "string")
    return res.writeHead(404).end();
  readFile(new URL("./dist" + name, import.meta.url), (err, data) =>
    err
      ? res.writeHead(404).end()
      : res
          .writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" })
          .end(data),
  );
}).listen(47261, "127.0.0.1", () => {
  console.log("Open " + url + " · Ctrl+C to stop");
  if (!process.argv.includes("--test"))
    execFile(
      process.platform === "win32"
        ? "explorer.exe"
        : process.platform === "darwin"
          ? "open"
          : "xdg-open",
      [url],
      () => {},
    );
});
