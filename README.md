# Living Word Parish | Media Booth

[Download the portable dashboard](https://github.com/Abiola246/church-media-dashboard/releases/latest/download/Media-Booth.html). Save it and open it in a current desktop browser. The PDF and pictures are embedded. Keep the file in place. Local file storage varies by browser and moving the file may hide records. Use a normal browser profile and export important notes.

## Install on Windows, macOS or Linux

Download Media-Booth.zip from Releases and extract it. Install Node.js 24. In the extracted folder run `node launch.mjs` or double-click Launch.cmd on Windows. The static files open at http://127.0.0.1:47261/ on this computer only. Wait for Offline copy ready. Use the browser’s Install app option where supported. Ctrl+C stops the local file server. Relaunch for updates. No hosting or account required.

Each browser profile, computer and address has separate records. Clearing site data removes them. Never enter passwords, keys or meeting secrets. Only manual checks are recorded.

## Source setup

With Node.js 24 and npm, from the repository root run

```sh
npm ci
npm run dev
```

For the production build, portable HTML, Edge tests and local launch run

```sh
npm run build
npm test
node launch.mjs
```

Tests use installed Microsoft Edge. Set BROWSER=chrome for installed Chrome. The static production folder is dist. Development mode does not install the offline worker.

## Content updates

Replace public/handbook.pdf with the approved PDF. Review every page and replace corresponding numbered PNGs under public. Update photos, faults and pipe-separated checklist rows in data.ts. Tags 0, 1 and 2 mean Sunday, Wednesday and both. Keep IDs stable for unchanged steps. Review event conditions in main.tsx, equipment text and page links. Update the PDF size assertion in test.mjs. Rebuild and retest. Never publish session exports.
