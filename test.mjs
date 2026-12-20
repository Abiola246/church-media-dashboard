import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
const server = spawn(process.execPath, ["launch.mjs", "--test"]);
let b;
try {
  b = await chromium.launch({ channel: process.env.BROWSER || "msedge" });
  const p = await b.newPage();
  p.setDefaultTimeout(4000);
  const click = (t) => p.getByText(t, { exact: true }).first().click(),
    check = (id) => p.locator("#" + id + " input").check(),
    has = (t) => p.getByText(t, { exact: false }).first().waitFor();
  await p.goto("http://127.0.0.1:47261/");
  await has("Offline copy ready");
  for (const width of [1366, 390]) {
    await p.setViewportSize({ width, height: 850 });
    for (const name of ["Home", "Checklist", "Equipment", "Closeout"]) {
      await p.locator("nav button").filter({ hasText: name }).click();
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + width,
      );
      if (name === "Equipment")
        assert(
          await p.evaluate(async () => {
            await Promise.all([...document.images].map((i) => i.decode()));
            return true;
          }),
        );
    }
  }
  await click("Checklist");
  await p.getByLabel("Local date").fill("2026-12-20");
  await has("Sunday Service 12 20 2026");
  await p.getByLabel("Test session").check();
  await has("No public test output");
  await p.getByLabel("Event path", { exact: true }).selectOption("existing");

  await p.getByLabel("Event path", { exact: true }).selectOption("missing");
  assert(await p.locator("#reuse").isVisible());
  await p.getByLabel("Event path", { exact: true }).selectOption("correct");
  assert(await p.locator("#details").isVisible());
  assert.equal(await p.locator("#reuse").count(), 0);
  await p.getByLabel("Event path", { exact: true }).selectOption("existing");
  await check("desk");
  await p.reload();
  await click("Checklist");
  assert(await p.locator("#desk input").isChecked());
  assert(await p.locator("#cue input").isDisabled());
  for (const id of [
    "apps",
    "screen",
    "slidesCheck",
    "sound",
    "safe",
    "youtube",
    "facebook",
    "instagram",
    "targets",
    "picture",
    "audio",
  ])
    await check(id);
  assert(await p.locator("#cue input").isEnabled());
  await p.getByLabel("Selected service").selectOption("1");
  assert(!(await p.locator("#power input").isChecked()));
  await check("power");
  await p.getByLabel("Selected service").selectOption("0");
  assert(await p.locator("#desk input").isChecked());

  await p.getByLabel("Local date").fill("2026-12-27");
  assert(!(await p.locator("#desk input").isChecked()));
  await p.getByLabel("Local date").fill("2026-12-20");
  assert(await p.locator("#desk input").isChecked());
  await click("Low light");
  await click("Equipment");
  assert.equal(await p.locator(".gallery img").count(), 15);
  await p.locator(".gallery button").first().click();
  await p.locator("#photo img").evaluate((i) => i.decode());
  await click("Close image");
  await click("Light");
  await click("Checklist");
  await click("Something Isn't Working");
  const symptoms = await p.locator("#help .wide").allTextContents();
  assert.equal(symptoms.length, 18);
  for (const symptom of symptoms) {
    await click(symptom.trim());
    await has("Resolved");
    await click("Back");
  }

  for (const t of ["HDMI 5", "no sound", "black screen"]) {
    await p.locator("#help input").fill(t);
    await p.locator("#help .wide").first().click();
    await has("Resolved");
    await click("Back");
  }
  await click("Close");
  await p.emulateMedia({ media: "print" });
  assert(!(await p.locator("nav").isVisible()));
  assert((await p.pdf()).length > 10000);
  await p.emulateMedia({ media: "screen" });
  await click("Closeout");
  await p.locator("textarea").fill("00:25–00:31");
  for (const i of await p.locator("form input").all()) await i.fill("sample");
  await click("Add issue");
  const download = p.waitForEvent("download");
  await click("Export text");
  assert(
    (
      await (await download).createReadStream().then(async (stream) => {
        let t = "";
        for await (const x of stream) t += x;
        return t;
      })
    ).includes("sample"),
  );
  for (const yes of [false, true]) {
    p.once("dialog", (d) => (yes ? d.accept() : d.dismiss()));
    await click("Reset session");
    await click("Checklist");
    assert.equal(await p.locator("#desk input").isChecked(), !yes);
  }
  await p.context().setOffline(true);
  await p.reload();
  await click("Checklist");
  await has("Offline copy ready");
  await click("Closeout");

  await has("sample");
  await p.locator(".mobileBrand img").evaluate((i) => i.decode());
  await click("Edit");
  await p.locator("form input").nth(1).fill("Updated symptom");
  await click("Save changes");
  await has("Updated symptom");
  for (const yes of [false, true]) {
    p.once("dialog", (d) => (yes ? d.accept() : d.dismiss()));
    await click("Delete");
    assert.equal(
      await p.getByText("Updated symptom", { exact: false }).count(),
      yes ? 0 : 1,
    );
  }
  assert(
    await p.evaluate(
      async () =>
        (await (await fetch("/handbook.pdf")).blob()).size === 1609146,
    ),
  );
  assert((await p.locator('a[href="/handbook.pdf#page=12"]').count()) > 0);
  console.log("Checks passed");
} finally {
  await b?.close();
  server.kill();
}

const portable = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
});
try {
  const tab = await portable.newPage();
  await tab.goto(new URL("./Media-Booth.html", import.meta.url).href);
  await tab.getByText("Equipment", { exact: true }).click({ timeout: 4000 });
  assert(
    await tab.evaluate(async () => {
      await Promise.all([...document.images].map((i) => i.decode()));
      return (
        (await (await fetch(document.querySelector("a[download]").href)).blob())
          .size === 1609146
      );
    }),
  );
  console.log("Portable passed");
} finally {
  await portable.close();
}
