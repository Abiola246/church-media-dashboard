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

## Revision 3 operator guide

Sunday now uses OBS directly to YouTube only at 10:30 AM local time. For an incorrect or missing event, pause and ask the media lead. Wednesday uses Zoom. Computer 1 receives Blackmagic video and Scarlett sound for both services. Computer 2 runs ProPresenter only. The virtual monitor feeds the splitter and HDMI 4. The handheld receiver feeds HDMI 5.

Previous service notes and issue logs remain available. Complete fresh checks for this revision. The active question bank replaces earlier built-in questions and keeps separately added questions. Old favorites and local edits to replaced built-in questions do not automatically transfer. Export a backup before editing. Photos 200–205 in public are the six illustrations from handbook pages 2–6.

Select Tools to open the booth. Use the section selector above the photographs for the map, simulation, inventory, camera presets, training, quizzes, maintenance, shutdown, questions, history and backup. Home offers the same shortcuts. All operator records stay local. Nothing controls a device.

- The panorama strip uses separate real camera angles. It is not a stitched 360-degree scan. Select a photograph, zoom and drag or scroll. Numbered markers and the matching buttons select the same equipment. The identification exercise asks for the first item in each view.
- Map routes show functional signal paths. The orange supply lines describe Wednesday power checks, not exact outlets. Purple indicates camera control. No network wiring, individual PTZ switcher assignments, channel numbers, presets or hardware shutdown states are assumed.
- The simulator covers selected verified controls. Select a marker to read its function, then practice in the sandbox. Sample framing, levels, program and preview are illustrations. The ATEM rear photograph shows the input bank. Check the printed socket label in person. A complete rear photograph is unavailable for other devices.
- Under Camera presets, choose the camera and add only locally confirmed values. Blank fields remain unconfigured. Inventory supports JPEG and PNG references up to 5 MB per file. The initial inventory identifies equipment types and known units. Verify serial numbers, quantities and condition locally.
- Maintenance tasks start only when a volunteer saves them. The next date is calculated from completion. Monthly intervals use the same day where possible and otherwise the last day of that month. No external notifications are sent.
- Training progress is recorded after each completed module. Quiz attempts are recorded at submission. The pass mark starts at 80%. The guide questions are separate from scored handbook quizzes.
- History & backup accepts an optional editor and reason for subsequent changes. The media lead creates a private admin file on first use. Store it securely outside the project. Use it to unlock question editing, restore a prior section version or import a backup. Lock afterward. This local guard does not provide identity verification or security against someone controlling the device. Clearing browser data also removes the local guard.
- Export JSON regularly. Use only trusted exports. A restore replaces local records and their history after confirmation. A safety copy downloads first. Admin files, display preferences and transient simulation state are separate. History includes previous field values, deleted records and uploaded photos. Keep exports private. Use one editing tab at a time.
- Upgrades import legacy booth sessions once from the same browser profile and origin. Keep the original local address or portable file path. If switching computers, export JSON and import on the destination. Browser storage may be evicted, especially in private mode. After updating the installed version, reopen with the local launcher and refresh once to pick up the new offline cache.

## Equipment sources

Church procedures follow the 13-page Revision 3 parish handbook. The supplied Living Word Media Photos pages 1–13 provide actual booth views. Pages 14–17 are reference photographs credited in that PDF to FoMaKo, Store DJ, Moog Audio and Sweetwater respectively. The alternate FoMaKo model differs from the installed controller. Use photo 11 for placement. The Scarlett uses the installed photo. All images are bundled. Document links below are for maintainers only.

- [Blackmagic Design ATEM Mini manual](https://documents.blackmagicdesign.com/UserManuals/ATEM_Mini_Manual.pdf) for source selection, audio and transitions.
- [Behringer X32 user manual](https://cdn.mediavalet.com/aunsw/musictribe/KFu2mOVhXU-yuVe8pIt-3w/hTtb7XpHWEuDcO9d-7roZw/Original/8849399545886.pdf) for channel controls and Sends on Faders.
- [Accsoon CineView HE manual](https://accsoon.com/wp-content/uploads/2023/03/CineView-HE-User-Manual.pdf) for OLED link indicators, groups and power.
- [Focusrite Scarlett 2i2 fourth generation guide](https://userguides.focusrite.com/hc/en-gb/articles/19640363197458-Scarlett-2i2-4th-Gen-hardware-features) for front panel functions.
- [FoMaKo controller reference](https://www.fomako.net/uploads/20230823/0d6ab4c5df1b736630837bdf4b35112d.pdf) for general PTZ concepts only. The installed model number is unconfirmed.

Maintain photo references in public/booth1.jpg through public/booth17.jpg. Update library.ts and Booth.tsx together if camera angles change. Rerun npm run build and npm test to exercise both the legacy workflows and feature suite.


