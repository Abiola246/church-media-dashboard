import { Tools } from "./Tools";
import { modes, Diagnostic } from "./Booth";
import { data, openStore, change } from "./store";
import { LayoutGrid } from "lucide-react";
import React, { useState as state } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  ListChecks,
  Monitor,
  NotebookPen,
  LifeBuoy,
  Moon,
  BookOpen,
  Sun,
  ArrowRight,
} from "lucide-react";
import { services, rows, photos, faults } from "./data";

const asset = (path: string) => (window as any).boothFiles?.[path] || path;
const local = new Date(),
  today = new Date(+local - local.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
const fields = [
  "Time",
  "Symptom",
  "Affected audience",
  "Action",
  "Result",
  "Follow-up owner",
];
const page = (p: string | number) => (
  <a target="_blank" href={asset("/handbook.pdf") + "#page=" + p}>
    Open relevant page · {p}
  </a>
);
const copy = async (t: string) => {
  try {
    await navigator.clipboard.writeText(t);
    alert("Copied");
  } catch {
    prompt("Copy manually", t);
  }
};
const initial = {
  times: {} as Record<string, string>,
  checks: {} as Record<string, boolean>,
  path: "",
  test: false,
  special: "",
  notes: "",
  logs: [] as string[][],
  draft: [] as string[],
  edit: -1,
};
function App() {
  const [mode, modeSet] = state(0);
  function jump(i: number) {
    modeSet(i);
    go(4);
  }
  const [v, view] = state(0),
    [s, set] = state(Number(localStorage.service || 0)),
    [date, D] = state(localStorage.day || today),
    [dark, theme] = state(localStorage.dark === "true"),
    [q, Q] = state(""),
    [fid, F] = state(""),
    [zoom, Z] = state(""),
    [, refresh] = state(0),
    [offline, O] = state(false);
  React.useEffect(() => {
    if (
      location.protocol !== "file:" &&
      "serviceWorker" in navigator &&
      (import.meta as any).env.PROD
    )
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => O(true))
        .catch(() => O(false));
  }, []);
  const key = "booth:" + s + ":" + date,
    a: typeof initial = {
      ...initial,
      ...data[key],
    },
    c = a.checks;
  function save(x: Partial<typeof initial>) {
    try {
      const times = { ...a.times };
      if (x.checks) {
        for (const id of Object.keys(times))
          if (!x.checks[id]) delete times[id];
        for (const id of Object.keys(x.checks))
          if (x.checks[id] && !a.checks[id])
            times[id] = new Date().toISOString();
      }
      change(
        key,
        { ...a, ...x, times },
        "Session · " + Object.keys(x).join(", "),
      );
      refresh((n) => n + 1);
    } catch {
      alert("Storage unavailable. Changes were not saved.");
    }
  }
  function go(i: number, j = s) {
    localStorage.service = j;
    set(j);
    view(i);
    window.scrollTo(0, 0);
  }
  function guided(id: string) {
    help();
    F(id);
  }
  function help(t = "") {
    Q(t);
    F("");
    (document.querySelector("#help") as HTMLDialogElement).showModal();
  }
  React.useEffect(() => {
    document.querySelector("#help")?.scrollTo(0, 0);
  }, [fid]);
  const title =
    a.special.trim() ||
    "Sunday Service " +
      date.slice(5).replace("-", " ") +
      " " +
      date.slice(0, 4);
  const items = rows.filter(
    (r) =>
      (r.tag === s || r.tag === 2) &&
      (r.page !== "3" ||
        (r.id === "safe"
          ? a.test
          : a.path === "missing" ||
            (a.path === "correct" && r.id !== "reuse"))),
  );
  const done = (id: string) => !!c[id] && (id !== "find" || !!a.path),
    next = items.find((r) => !done(r.id)),
    count = items.filter((r) => done(r.id)).length;
  function resume() {
    go(1);
    requestAnimationFrame(() =>
      document
        .getElementById(next?.id || "list")
        ?.scrollIntoView({ block: "center" }),
    );
  }
  const summary = [
    services[s] + " · " + date,
    "Replay timestamps / notes",
    a.notes,
    ...a.logs.map((l) =>
      fields.map((f, i) => f + " — " + (l[i] || "")).join("\n"),
    ),
  ].join("\n\n");
  const progress = (
    <>
      <div className="line">
        <b>{services[s]}</b>
        <strong>
          {count} / {items.length} · {Math.round((count * 100) / items.length)}%
        </strong>
      </div>
      <progress value={count} max={items.length} />
      <small>Manual checks only · No live or device detection</small>
    </>
  );
  const event = (
    <article>
      <b>Sunday · 10:30 AM local</b>
      <small>
        For corrections, open the existing event and skip reuse. Changing path
        clears event and later checks.
      </small>
      <input
        placeholder="Special-service title override"
        aria-label="Special-service title override"
        value={a.special}
        onChange={(e) => save({ special: e.target.value, checks: {} })}
      />
      <div className="line">
        {title}
        <button onClick={() => copy(title)}>Copy</button>
      </div>
      <label>
        <input
          type="checkbox"
          checked={a.test}
          onChange={() => save({ test: !a.test, checks: {} })}
        />
        Test session
      </label>
      <p className="warn">
        Tests require approved nonpublic visibility. Verify no destination
        broadcasts publicly. Changing title or test mode clears manual checks.
      </p>
      <select
        aria-label="Event path"
        value={a.path}
        onChange={(e) =>
          save({
            path: e.target.value,
            checks: {
              desk: c.desk,
              apps: c.apps,
              screen: c.screen,
              slidesCheck: c.slidesCheck,
              sound: c.sound,
              find: true,
            },
          })
        }
      >
        <option value="" disabled>
          Choose event path
        </option>
        <option value="existing">Existing · verified correct</option>
        <option value="missing">Missing · new event</option>
        <option value="correct">Existing · needs correction</option>
      </select>
    </article>
  );
  const log = (
    <article>
      <h2>Operator handoff</h2>
      <p>Leave out credentials, meeting secrets and stream keys.</p>
      <label data-notes={a.notes}>
        Replay edits · start and end timestamps
        <textarea
          value={a.notes}
          onChange={(e) => save({ notes: e.target.value })}
        />
      </label>
      {a.logs.map((l, i) => (
        <section key={i}>
          {fields.map((f, j) => (
            <div key={f}>
              <b>{f}</b> {l[j]}
            </div>
          ))}
          <button onClick={() => save({ draft: l, edit: i })}>Edit</button>
          <button
            onClick={() =>
              confirm("Delete this issue?") &&
              save({
                logs: a.logs.filter((_, j) => j !== i),
                edit: -1,
                draft: [],
              })
            }
          >
            Delete
          </button>
        </section>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          let logs = a.logs.slice();
          logs[a.edit < 0 ? logs.length : a.edit] = a.draft;
          save({ logs, draft: [], edit: -1 });
        }}
      >
        {fields.map((f, i) => (
          <label key={f}>
            {f}
            <input
              required
              value={a.draft[i] || ""}
              onChange={(e) => {
                let draft = a.draft.slice();
                draft[i] = e.target.value;
                save({ draft });
              }}
            />
          </label>
        ))}
        <button className="primary">
          {a.edit < 0 ? "Add issue" : "Save changes"}
        </button>
        <button type="button" onClick={() => save({ draft: [], edit: -1 })}>
          Cancel
        </button>
      </form>
      <button onClick={() => copy(summary)}>Copy summary</button>
      <button onClick={() => print()}>Print</button>
      <a
        download={services[s] + date + ".txt"}
        href={"data:text/plain;charset=utf-8," + encodeURIComponent(summary)}
      >
        Export text
      </a>
    </article>
  );
  const f = faults.find((x) => x.id === fid),
    match = (t: string) => t.toLowerCase().includes(q.trim().toLowerCase());
  return (
    <div className={dark ? "dark" : ""}>
      <nav>
        <h2>
          <img
            className="brand"
            src={asset("/logo.jpg")}
            alt="Living Word Mesquite"
          />
          Living Word Parish
        </h2>
        <small>MEDIA BOOTH</small>
        {[House, ListChecks, Monitor, NotebookPen].map((Icon, i) => (
          <button
            key={i}
            className={v === i ? "active" : ""}
            onClick={() => go(i)}
          >
            <Icon />
            {["Home", "Checklist", "Equipment", "Closeout"][i]}
          </button>
        ))}
        <button className={v === 4 ? "active" : ""} onClick={() => jump(0)}>
          <LayoutGrid />
          Tools
        </button>
        <button
          onClick={() => {
            localStorage.dark = !dark;
            theme(!dark);
          }}
        >
          {dark ? <Sun /> : <Moon />}
          {dark ? "Light" : "Low light"}
        </button>
      </nav>
      <main>
        <header>
          <b className="mobileBrand">
            <img src={asset("/logo.jpg")} alt="Living Word Mesquite" />
            Media Booth
          </b>
          <button className="alert" onClick={() => help()}>
            <LifeBuoy /> Something Isn't Working
          </button>
        </header>
        <div className="line controls">
          <select
            aria-label="Selected service"
            value={s}
            onChange={(e) => go(v, +e.target.value)}
          >
            {services.map((x, i) => (
              <option key={x} value={i}>
                {x}
              </option>
            ))}
          </select>
          <input
            aria-label="Local date"
            type="date"
            value={date}
            onChange={(e) => {
              if (e.target.value) {
                D(e.target.value);
                localStorage.day = e.target.value;
              }
            }}
          />
        </div>
        <small>
          Saved only on this device in this browser ·{" "}
          {location.protocol === "file:"
            ? "Portable offline copy"
            : offline
              ? "Offline copy ready"
              : "Offline copy unconfirmed"}
        </small>
        <div className="layout">
          <div>
            <h1>
              {
                [
                  "Choose a service",
                  services[s],
                  "Equipment & settings",
                  "Closeout & handoff",
                  modes[mode],
                ][v]
              }
            </h1>
            {v === 4 ? (
              <Tools mode={mode} jump={jump} help={guided} go={go} s={s} />
            ) : !v ? (
              <>
                <div className="cards">
                  {services.map((x, i) => (
                    <button key={x} onClick={() => go(1, i)}>
                      {i ? <Monitor /> : <Sun />}
                      {x}
                      <ArrowRight />
                    </button>
                  ))}
                </div>
                <button className="wide" onClick={() => help()}>
                  <LifeBuoy /> Troubleshoot
                </button>
                <article>
                  {progress}
                  <h3>Next unchecked step</h3>
                  {next?.step || "All manual checks recorded"}
                  <p />
                  <button className="primary" onClick={resume}>
                    Resume <ArrowRight />
                  </button>
                </article>
                <article>
                  <h2>Booth tools</h2>
                  <div className="toolgrid">
                    {modes.map((m, i) => (
                      <button key={i} onClick={() => jump(i)}>
                        {m}
                      </button>
                    ))}
                  </div>
                </article>
              </>
            ) : v === 2 ? (
              <>
                <article>
                  <button onClick={() => jump(0)}>Virtual media booth</button>
                  <button onClick={() => jump(1)}>Equipment Map</button>
                  <button onClick={() => jump(4)}>Inventory</button>
                  <h2>Camera signal</h2>
                  <div className="route">
                    {[
                      "Camera HDMI out",
                      "Accsoon TX · with camera",
                      "Wireless",
                      "RX · in booth",
                      "Blackmagic HDMI input 5",
                    ].map((x) => (
                      <span key={x}>{x}</span>
                    ))}
                  </div>
                  Check power and link. Preview input 5 with switcher operator
                  before airing. Move camera to verify motion. {page(6)}
                  <h2>ProPresenter 7</h2>Screens → Configure Screens. Audience →
                  stage LED. Stage → booth TV. Sunday Windows Identify order{" "}
                  <div className="diagram displays">
                    <div>1</div>
                    <div>2 | 4</div>
                    <div>3</div>
                  </div>
                  Displays 2 and 4 are grouped. Show a familiar slide. Confirm
                  readability from the room and stage view at the booth. If
                  reversed, correct with the presentation operator and retest.{" "}
                  {page(7)}
                  <h2>Saved OBS · comparison only</h2>48 kHz stereo. Both
                  Desktop Audio fields and monitoring use Realtek HD Audio (Main
                  Speaker). Mic/Auxiliary uses Microphone (Blackmagic Design).
                  Inputs 2–4 Default. Blackmagic Design video · Resolution/FPS
                  Type Device Default, FPS matches output, Video Format Any,
                  Color Space and Range Default, Buffering Auto-Detect. Show
                  differences to lead before changes. {page(10)}
                  <h2>Sunday sound path</h2>Check both ends of the red cable
                  between the audio mixer and camera console. Confirm MIC 1 and
                  MIC 2 are on. Windows output example · Realtek HD Audio (Main
                  Speaker). {page(11)}
                  <h2>Wednesday power</h2>Before Zoom, check both illuminated
                  switches and the Scarlett and Blackmagic power lights. If
                  dark, check the connected supply with the booth lead. Leave
                  controls unchanged. {page(6)}
                  <h2>Zoom sources</h2>Microphone (Scarlett 2i2 4th Gen) · LG
                  FHD (Intel(R) Display Audio) · Noise removal (default) ·
                  Blackmagic Design camera. {page(5)}
                </article>
                <p>
                  Historical examples only. Dates, times, faders and illuminated
                  buttons may vary. Select an image to enlarge.
                </p>
                <div className="gallery">
                  {photos.map(([n, p, t]) => (
                    <article key={n}>
                      <button
                        onClick={() => {
                          Z("/" + n + ".png");
                          document
                            .querySelector<HTMLDialogElement>("#photo")!
                            .showModal();
                        }}
                      >
                        <img src={asset("/" + n + ".png")} alt={t} />
                        {t} · Zoom
                      </button>
                      {page(p)}
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div id="list">
                {progress}
                {v === 1 && !!s && (
                  <article className="diagram">
                    <div>
                      <Monitor /> Left screen
                      <br />
                      Computer 1 · HP below
                      <br />
                      Zoom only
                    </div>
                    <div>
                      <Monitor />
                      <Monitor /> Right pair
                      <br />
                      Computer 2 · Dell above
                      <br />
                      ProPresenter only
                    </div>
                  </article>
                )}
                {Array.from(new Set(items.map((r) => r.group)))
                  .filter((g) => v === 1 || g === "Closeout")
                  .map((g) => (
                    <section key={g}>
                      <h2>
                        {g}
                        {g === "Closeout" ? " · Suggested shutdown" : ""}
                      </h2>
                      {g === "Event" && event}
                      {g === "Closeout" && (
                        <button onClick={() => jump(8)}>
                          Equipment shutdown guide
                        </button>
                      )}
                      {g === "Equipment startup" && (
                        <p className="warn">
                          Update Restream first. Leave saved OBS settings
                          unchanged. Preview confirms local picture only.
                        </p>
                      )}
                      {g === "During service" && (
                        <p>
                          Use headphones on a separate device with speaker
                          muted. Check a single failed channel before
                          interrupting others.
                        </p>
                      )}
                      {items
                        .filter((r) => r.group === g)
                        .map((r) => {
                          let lock =
                            r.id === "cue" &&
                            items
                              .slice(0, items.indexOf(r))
                              .some((x) => !done(x.id));
                          return (
                            <article id={r.id} key={r.id}>
                              <label>
                                <input
                                  type="checkbox"
                                  disabled={
                                    lock || (r.id === "find" && !a.path)
                                  }
                                  checked={done(r.id)}
                                  onChange={() =>
                                    save({
                                      checks: {
                                        ...c,
                                        ...(!s &&
                                        items.indexOf(r) <
                                          items.findIndex((x) => x.id === "cue")
                                          ? { cue: false }
                                          : {}),
                                        [r.id]: !done(r.id),
                                      },
                                    })
                                  }
                                />
                                <span>
                                  {lock
                                    ? "Hold · Complete setup, event and destination checks first. " +
                                      r.step
                                    : (r.id === "cue"
                                        ? "Ready for team cue · "
                                        : "") + r.step}
                                  <small>{r.result}</small>
                                  {done(r.id) && (
                                    <small>
                                      {a.times[r.id]
                                        ? new Date(
                                            a.times[r.id],
                                          ).toLocaleString()
                                        : "Previously checked · time unavailable"}
                                    </small>
                                  )}
                                </span>
                              </label>
                              {page(r.page)}
                              {r.help && (
                                <button onClick={() => help(r.help)}>
                                  Help
                                </button>
                              )}
                            </article>
                          );
                        })}
                    </section>
                  ))}
                {v === 3 ? (
                  log
                ) : (
                  <button onClick={() => go(3)}>Handoff & issue log</button>
                )}
              </div>
            )}
          </div>
          <aside>
            <article>
              <h3>
                <BookOpen /> Handbook
              </h3>
              <a href={asset("/handbook.pdf")} target="_blank">
                View handbook
              </a>
              {page(v === 3 ? 12 : v === 2 ? 6 : next?.page || 12)}
              <a href={asset("/handbook.pdf")} download="handbook.pdf">
                Download PDF
              </a>
            </article>
            <article>
              <h3>Quick help</h3>
              {(s
                ? ["Zoom", "HDMI 5", "feedback"]
                : ["no sound", "black screen", "stopped"]
              ).map((t) => (
                <button key={t} onClick={() => help(t)}>
                  {t}
                </button>
              ))}
            </article>
            <button
              onClick={() => {
                if (v !== 3) go(1);
                setTimeout(() => print(), 150);
              }}
            >
              Print {v === 3 ? "handoff" : "checklist"}
            </button>
            <button
              onClick={() =>
                confirm(
                  "Reset checks and event options for " +
                    services[s] +
                    " " +
                    date +
                    "? Notes and issues stay.",
                ) && save({ checks: {}, path: "", special: "", test: false })
              }
            >
              Reset session
            </button>
          </aside>
        </div>
      </main>
      <dialog id="help">
        <div className="line">
          <h2>Troubleshoot</h2>
          <button onClick={() => document.querySelector("dialog")!.close()}>
            Close
          </button>
        </div>
        <input
          placeholder="Search symptoms or procedures"
          value={q}
          onChange={(e) => {
            Q(e.target.value);
            F("");
          }}
        />
        {f ? (
          <>
            <h3>{f.name}</h3>
            <Diagnostic key={f.id} id={f.id} />
            {page(f.page)}
            {["camera", "tv", "missing"].includes(f.id) && page(6)}
            {f.id === "stream" && page(11)}
            <p>
              Suggested escalation · Record tests and ask the{" "}
              {+f.page === 8 ? "sound" : "media"} lead for help.
            </p>
            <button onClick={() => document.querySelector("dialog")!.close()}>
              Resolved
            </button>
            <button
              onClick={() => {
                document.querySelector("dialog")!.close();
                if (!a.draft[1])
                  save({
                    draft: [
                      a.draft[0] || new Date().toLocaleTimeString(),
                      f.name,
                      ...a.draft.slice(2),
                    ],
                  });
                go(3);
                setTimeout(
                  () => document.querySelector("form")?.scrollIntoView(),
                  50,
                );
              }}
            >
              Still Not Working · Log issue
            </button>
            <button onClick={() => F("")}>Back</button>
          </>
        ) : (
          <>
            {faults
              .filter((x) => match(Object.values(x).join(" ")))
              .map((x) => (
                <button className="wide" key={x.id} onClick={() => F(x.id)}>
                  {x.name}
                </button>
              ))}
            {q && (
              <>
                <h3>Matching procedures</h3>
                {rows
                  .filter((x) => match(x.step + x.result))
                  .map((x) => (
                    <article key={x.id}>
                      {services[x.tag] || "Both"} · {x.step} {x.result}{" "}
                      {page(x.page)}
                    </article>
                  ))}
              </>
            )}
          </>
        )}
      </dialog>
      <dialog id="photo">
        <button
          onClick={() => {
            Z("");
            document.querySelector<HTMLDialogElement>("#photo")!.close();
          }}
        >
          Close image
        </button>
        {zoom && (
          <img
            src={asset(zoom)}
            alt={photos.find((x) => zoom === "/" + x[0] + ".png")?.[2]}
          />
        )}
      </dialog>
    </div>
  );
}
openStore()
  .then(() => createRoot(document.getElementById("root")!).render(<App />))
  .catch(() => {
    document.getElementById("root")!.textContent =
      "Local storage unavailable. Enable IndexedDB and reopen the dashboard in a regular browser window.";
  });
