import { chromium } from "playwright";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
const server = spawn(process.execPath, ["launch.mjs", "--test"]);
let browser;
try {
  browser = await chromium.launch({ channel: process.env.BROWSER || "msedge" });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } }),
    errors = [];
  p.on("pageerror", (e) => {
    console.log(e);
    errors.push(e.message);
  });
  p.setDefaultTimeout(3500);
  const l = (t) => p.locator(t),
    txt = (t) => p.getByText(t, { exact: true }).first(),
    click = (t) => txt(t).click(),
    label = (t) => p.getByLabel(t, { exact: true }),
    jump = (i) => label("Booth tools").selectOption(String(i)),
    has = (t) => p.getByText(t).first().waitFor(),
    ok = () => p.once("dialog", (d) => d.accept()),
    fit = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        await l("h1").innerText(),
      );
  await p.addInitScript(() => {
    if (!localStorage.seed) {
      localStorage.seed = "1";
      localStorage.day = "2026-12-20";
      localStorage["booth:0:2026-12-20"] = JSON.stringify({
        checks: { desk: true },
        logs: [],
        special: "Legacy title",
        notes: "old note",
      });
    }
  });
  await p.goto("http://127.0.0.1:47261");
  await has("Offline copy ready");
  await click("Checklist");
  assert(!(await l("#desk input").isChecked()));
  await has("Legacy title");
  await click("Closeout");
  assert.equal(await l("textarea").inputValue(), "old note");
  await click("Checklist");
  await l("#apps input").check();
  await l("#apps small").last().waitFor();
  await p.context().setOffline(true);
  await p.reload();
  await click("Checklist");
  assert(await l("#apps input").isChecked());
  await click("Tools");
  for (const width of [390, 768, 1366]) {
    await p.setViewportSize({ width, height: 850 });
    for (let i = 0; i <= 10; i++) {
      await jump(i);
      await fit();
    }
  }
  await p.setViewportSize({ width: 390, height: 844 });
  console.log("Migration and layouts passed");
  await jump(0);
  await click("Panorama strip");
  await l(".strip button").first().click();
  for (let i = 1; i <= 13; i++) {
    await label("Photo angle").selectOption(String(i));
    await l(".pan img").evaluate((img) => img.decode());
    await l(".point").first().click();
  }
  await click("+ Zoom");
  await has("150%");
  await click("Guided tour");
  await click("Complete stop");
  await click("Identify equipment");
  await l(".point").first().click();
  await has("Correct");
  await jump(1);
  await label("Trace route").selectOption("0");
  assert.equal(await l(".nodes .linked").count(), 6);
  await l(".nodes button").nth(6).click();
  await click("Simulate controls");
  for (const i of [5, 6, 10, 12, 13, 15]) {
    await label("Simulator device").selectOption(String(i));
    for (const v of [
      "Virtual Equipment View",
      "Actual Church Equipment View",
      "Rear connections",
    ]) {
      if (await txt(v).count()) await click(v);
      await l(".pan img").evaluate((img) => img.decode());
      for (const b of await l(".point").all()) await b.click({ force: true });
      await fit();
    }
    if (i === 5) {
      await click("Left");
      await click("Tight");
    }
    if (i === 6) {
      await click("Preview 5 · Handheld");
      await click("CUT to program");
      await has("Sample program · Handheld");
      await click("Take 5 · Handheld");
      await has("Sample program · Handheld");
    }
    if (i === 10 || i === 15) {
      await click("Mute sample");
      await has("Muted");
    }
    if (i === 13) {
      await click("Simulate lost link");
      await has("No picture");
    }
  }
  console.log("Booth and simulations passed");
  await click("Something Isn't Working");
  for (const b of await l("#help .wide").all()) {
    await b.click();
    await click("Yes");
    await click("No");
    await click("Still Not Working");
    await click("Back");
  }
  await click("Close");
  await jump(3);
  await click("PTZ camera 2");
  await click("Add preset");
  await label("Preset name").fill("Practice");
  await l("form input[type=file]").setInputFiles("public/logo.jpg");
  await click("Save record");
  await has("Practice");
  await click("Edit record");
  await click("Remove image");
  await click("Save record");
  ok();
  await click("Remove record");
  await jump(4);
  await click("Add equipment");
  await l("form input").first().fill("Test mixer");
  await click("Save record");
  await label("Search records").fill("Test mixer");
  await has("1 inventory");
  await click("Edit record");
  await label("Condition").fill("Confirmed");
  await click("Save record");
  await label("Filter Condition").selectOption("Confirmed");
  await Promise.all([p.waitForEvent("download"), click("Export inventory")]);
  await jump(5);
  for (let i = 0; i < 13; i++) {
    await l(".tools .wide").first().click();
    await click("Complete module");
  }
  await has("13 / 13 modules");
  await jump(6);
  await l(".tools input").fill("90");
  await click("Set passing score");
  for (let i = 0; i < 13; i++) {
    await l(".tools .wide")
      .nth((3 - ((i * 2 + 1) % 3)) % 3)
      .click();
    await click(i === 12 ? "Finish quiz" : "Next question");
  }
  await has("100% · Passed");
  await click("Retake quiz");
  assert.equal(await l(".tools .wide").count(), 3);
  await jump(7);
  await click("Add task");
  await l("form select").nth(1).selectOption("Custom");
  await label("Custom days").fill("3");
  await label("Due date").fill("2020-01-01");
  await click("Save record");
  await has("Overdue");
  ok();
  await click("Mark completed");
  await has("Upcoming");
  await jump(8);
  await has("Confirm with media lead");
  console.log(
    "Diagnostics, presets, inventory, training, quizzes and maintenance passed",
  );
  await jump(9);
  console.log(await l(".tools>small").innerText());
  await label("Difficulty").selectOption("Advanced");
  assert((await l(".entry small").first().innerText()).includes("Advanced"));
  await label("Difficulty").selectOption("");
  await label("Search records").fill("HDMI 5");
  await l(".entry .wide").first().click();
  await click("Save favorite");
  await click("Favorites");
  await has("1 questions");
  await click("Recent");
  await has("1 questions");
  await jump(10);
  ok();
  const [key] = await Promise.all([
    p.waitForEvent("download"),
    click("Create admin file"),
  ]);
  await click("Lock admin");
  await l(".tools input[type=file]").setInputFiles(await key.path());
  await click("Lock admin");
  await l(".tools input[type=file]").setInputFiles(await key.path());
  await jump(9);
  await click("Add question");
  await label("Question").fill("Custom test");
  await label("Answer").fill("Example");
  await label("Category").fill("Training");
  await click("Save record");
  await click("+ Custom test");
  await click("Edit record");
  await label("Answer").fill("Updated");
  await click("Save record");
  await jump(10);
  ok();
  await l(".tools article")
    .nth(1)
    .getByText("Restore previous version")
    .click();
  await jump(9);
  await click("+ Custom test");
  await has("Example");
  ok();
  await click("Remove record");
  await jump(10);
  const [copy] = await Promise.all([
    p.waitForEvent("download"),
    click("Export JSON backup"),
  ]);
  ok();
  await l(".tools input[type=file]").setInputFiles(await copy.path());
  await has("Choose a service");
  await click("Tools");
  await jump(7);
  await has("Upcoming");
  assert.deepEqual(errors, []);
  console.log("Offline knowledge center, history, admin, JSON restore passed");
  await p.goto(new URL("./Media-Booth.html", import.meta.url).href);
  await click("Tools");
  await l(".pan img").evaluate((img) => img.decode());
  console.log("Portable booth passed");
} finally {
  await browser?.close();
  server.kill();
}
