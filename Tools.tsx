import React, { useState as use } from "react";
import { Booth, Photo, modes } from "./Booth";
import {
  data,
  historyLog,
  download,
  editor,
  identity,
  reason,
  restore,
  backup,
  change,
} from "./store";
import {
  devices,
  questions,
  lessons,
  names,
  routes,
  pic,
  diagnostics,
} from "./library";
import { rows, services, faults } from "./data";
const day = (d = new Date()) =>
  new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const inventory = devices
  .map((d, i) => ({
    id: "d" + i,
    Equipment: d.name,
    Manufacturer:
      (
        {
          0: "HP",
          2: "Dell",
          5: "FoMaKo",
          6: "Blackmagic Design",
          10: "Focusrite",
          12: "Accsoon",
          13: "Accsoon",
          15: "Behringer",
        } as any
      )[i] || "",
    Model:
      (
        {
          2: "XPS",
          6: "ATEM Mini Extreme",
          10: "Scarlett 2i2 4th Generation",
          12: "CineView HE",
          13: "CineView HE",
          15: "X32 full-size",
        } as any
      )[i] || "",
    Location: d.location,
    Photo: d.p,
    "Connected devices": routes(i)
      .map((r) => names(r[2]))
      .join("\n"),
    revision: 3,
    Condition: "Unverified",
  }))
  .filter((x) => x.id !== "d20");
const defaults: any = {
  inventory,
  questions,
  presets: [],
  maintenance: [],
  passing: 80,
  training: [],
  scores: [],
  recent: [],
  favorites: [],
  tour: 0,
};
const tasks = [
  "Equipment inspection",
  "Cable check",
  "Battery charging",
  "Cleaning",
  "Software review",
];
const fields: any = {
  inventory:
    "Equipment|Manufacturer|Model|Serial number|Quantity|Location|Connected devices|Condition|Purchase date|Warranty expiration|Maintenance history|Notes",
  presets:
    "Preset name|Camera location|Preset number|Expected framing|Recommended usage|FoMaKo instructions",
  maintenance:
    "Task|Equipment|Interval|Custom days|Due date|Assigned volunteer|Condition|Maintenance notes",
  questions: "Question|Answer|Category|Level|Source|Section",
};
const options: any = {
  Task: tasks,
  Interval: ["Daily", "Weekly", "Monthly", "Custom"],
  Level: ["Beginner", "Intermediate", "Advanced"],
  Section: modes,
};
const clean = (r: any) =>
  JSON.stringify(r, (k, v) => (k === "image" && v ? "[local photo]" : v), 2);
const id = () => crypto.randomUUID();
function RecordForm({ record, section, commit, cancel }: any) {
  const [a, A] = use<any>({ ...record }),
    [loading, L] = use(false);
  const update = (k: string, v: any) => A((old: any) => ({ ...old, [k]: v }));
  return (
    <form
      className="record"
      onSubmit={(e) => {
        e.preventDefault();
        commit(a);
      }}
    >
      <h3>{record.id ? "Edit" : "Add"} record</h3>
      {fields[section].split("|").map((f: string, i: number) => {
        if (f === "Custom days" && a.Interval !== "Custom") return null;
        const attrs = {
          "aria-label": f,
          required:
            i === 0 ||
            [
              "Question",
              "Answer",
              "Level",
              "Category",
              "Source",
              "Task",
              "Interval",
              "Due date",
              "Custom days",
            ].includes(f),
          value: a[f] ?? "",
          onChange: (e: any) => update(f, e.target.value),
        };
        return (
          <label key={f}>
            {f}
            {options[f] ? (
              <select {...attrs}>
                <option value="">Choose…</option>
                {options[f].map((v: string, i: number) => (
                  <option key={v} value={f === "Section" ? i : v}>
                    {v}
                  </option>
                ))}
              </select>
            ) : [
                "Notes",
                "Answer",
                "Maintenance history",
                "Connected devices",
                "Maintenance notes",
                "FoMaKo instructions",
              ].includes(f) ? (
              <textarea {...attrs} />
            ) : (
              <input
                {...attrs}
                min={1}
                type={
                  ["Purchase date", "Due date", "Warranty expiration"].includes(
                    f,
                  )
                    ? "date"
                    : ["Quantity", "Custom days"].includes(f)
                      ? "number"
                      : "text"
                }
                list={f === "Equipment" ? "equipmentList" : undefined}
              />
            )}
          </label>
        );
      })}
      <datalist id="equipmentList">
        {(data.inventory || inventory).map((x: any) => (
          <option key={x.id}>{x.Equipment}</option>
        ))}
      </datalist>
      {section !== "maintenance" && (
        <>
          <label>
            Reference photograph · JPEG or PNG
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={(e) => {
                let file = e.target.files?.[0];
                if (!file) return;
                if (
                  file.size > 5000000 ||
                  !/^image\/(jpeg|png)$/.test(file.type)
                )
                  return alert("Choose a JPEG or PNG up to 5 MB.");
                L(true);
                const reader = new FileReader();
                reader.onload = () => {
                  update("image", reader.result);
                  L(false);
                };
                reader.onerror = () => L(false);
                reader.readAsDataURL(file);
              }}
            />
          </label>
          {(a.image || a.Photo) && (
            <button
              type="button"
              onClick={() => A({ ...a, image: "", Photo: 0 })}
            >
              Remove image
            </button>
          )}
        </>
      )}
      <button className="primary" disabled={loading}>
        Save record
      </button>
      <button type="button" onClick={cancel}>
        Cancel
      </button>
    </form>
  );
}
function Records({ section, save, jump, admin, help }: any) {
  const [draft, D] = use<any>(null),
    [q, Q] = use(""),
    [filter, F] = use(""),
    [level, V] = use(""),
    [cam, C] = use(1),
    [group, G] = use("All"),
    [open, O] = use(""),
    [limit, N] = use(16);
  const stored = data[section] ?? defaults[section];
  const all: any[] =
      section === "questions" && stored.some((x: any) => /^q\d+$/.test(x.id))
        ? [...stored.filter((x: any) => !/^q\d+$/.test(x.id)), ...questions]
        : section === "inventory"
          ? stored.map((x: any) => {
              const current = inventory.find((r) => r.id === x.id);
              if (!current || x.revision === 3) return x;
              return {
                ...x,
                revision: 3,
                Photo: current.Photo,
                "Connected devices": current["Connected devices"],
                "Previous connections (archived)": x["Connected devices"] || "",
              };
            })
          : stored,
    qa = section === "questions",
    maint = section === "maintenance",
    preset = section === "presets",
    inv = section === "inventory",
    key = qa ? "Category" : maint ? "Task" : "Condition";
  const active = all.filter((x) => !preset || x.cam === cam);
  function edit(x: any) {
    D(x);
    window.scrollTo(0, 0);
  }
  function commit(a: any) {
    save(
      section,
      a.id
        ? all.map((r) => (r.id === a.id ? a : r))
        : [{ ...a, id: id() }, ...all],
      a.id ? "Edit record" : "Add record",
    );
    D(null);
    Q("");
    F("");
    V("");
    G("All");
  }
  const favorites: string[] = data.favorites || [],
    recent: string[] = data.recent || [];
  const list = active.filter(
    (r) =>
      (!filter || r[key] === filter) &&
      (!level || r.Level === level) &&
      (!qa ||
        group === "All" ||
        (group === "Favorites"
          ? favorites
          : group === "Recent"
            ? recent
            : [
                "rev3q0",
                "rev3q6",
                "rev3q10",
                "rev3q11",
                "rev3q14",
                "rev3q22",
                "rev3q23",
                "rev3q24",
                "rev3q26",
                "rev3q29",
                "rev3q30",
                "rev3q31",
              ]
        ).includes(r.id)) &&
      q
        .toLowerCase()
        .split(/\s+/)
        .every((t) => clean(r).toLowerCase().includes(t)),
  );
  if (group === "Recent")
    list.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
  if (maint) list.sort((a, b) => a["Due date"].localeCompare(b["Due date"]));
  function show(x: any) {
    O(x.id);
    save(
      "recent",
      [x.id, ...recent.filter((v) => v !== x.id)].slice(0, 20),
      "Viewed question",
    );
  }
  function complete(x: any) {
    const note = prompt("Completion notes (optional)", "");
    if (note === null) return;
    const d = new Date(),
      stamp = d.toLocaleString();
    if (x.Interval === "Monthly") {
      const n = d.getDate();
      d.setDate(1);
      d.setMonth(d.getMonth() + 1);
      d.setDate(
        Math.min(n, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()),
      );
    } else
      d.setDate(
        d.getDate() +
          (x.Interval === "Daily"
            ? 1
            : x.Interval === "Weekly"
              ? 7
              : +x["Custom days"]),
      );
    if (!Number.isFinite(+d)) return alert("Choose a shorter interval.");
    commit({
      ...x,
      "Due date": day(d),
      History: [
        x.History,
        stamp +
          " · " +
          (editor || x["Assigned volunteer"] || "Volunteer") +
          " · " +
          (x.Condition || "Condition unknown") +
          " · " +
          note,
      ]
        .filter(Boolean)
        .join("\n"),
    });
  }
  if (draft)
    return (
      <article>
        <RecordForm
          record={draft}
          section={section}
          commit={commit}
          cancel={() => D(null)}
        />
      </article>
    );
  return (
    <>
      {preset && (
        <article>
          {[1, 2, 3].map((n) => (
            <button key={n} aria-pressed={cam === n} onClick={() => C(n)}>
              PTZ camera {n}
            </button>
          ))}
          <h2>Camera {cam} · FoMaKo</h2>
          <Photo n={11} />
          Verify another shot is live. Select the camera on FoMaKo, make a small
          adjustment, confirm the expected preview moves and let the shot
          settle. Use the joystick to pan or tilt and T/W for framing. Recall
          only verified presets. Never store over a shot during practice.
          Locations, numbers and switcher inputs are unconfigured until
          confirmed.
        </article>
      )}
      {maint && (
        <p>
          Local reminders only. Confirm intervals and assignments with the lead.
          Completion advances the due date from today. No hardware action
          occurs.
        </p>
      )}
      {qa && (
        <div>
          {["All", "FAQ", "Favorites", "Recent"].map((t) => (
            <button
              key={t}
              aria-pressed={group === t}
              onClick={() => {
                G(t);
                Q("");
                F("");
                V("");
              }}
            >
              {t}
            </button>
          ))}
          <select
            aria-label="Difficulty"
            value={level}
            onChange={(e) => V(e.target.value)}
          >
            <option value="">All levels</option>
            {options.Level.map((x: string) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
      )}
      <input
        aria-label="Search records"
        placeholder={"Search " + section}
        value={q}
        onChange={(e) => Q(e.target.value)}
      />
      {!preset && (
        <select
          aria-label={"Filter " + key}
          value={filter}
          onChange={(e) => F(e.target.value)}
        >
          <option value="">All · {key}</option>
          {Array.from(
            new Set((maint ? tasks : all.map((r) => r[key])).filter(Boolean)),
          ).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      )}
      {(!qa || admin) && (
        <button
          className="primary"
          onClick={() =>
            edit(
              preset
                ? { cam }
                : maint
                  ? {
                      Task: filter || tasks[0],
                      Interval: "",
                      "Due date": day(),
                    }
                  : qa
                    ? { Level: "Beginner", Source: "Local volunteer guidance" }
                    : {},
            )
          }
        >
          Add {qa ? "question" : maint ? "task" : inv ? "equipment" : "preset"}
        </button>
      )}
      {qa && !admin && <button onClick={() => jump(10)}>Admin access</button>}
      {inv && (
        <button onClick={() => download("Equipment", list)}>
          Export inventory
        </button>
      )}
      <small>
        {list.length} {section} · this device only
      </small>
      {list.slice(0, limit).map((x) => (
        <article key={x.id} className="entry">
          {qa ? (
            <button
              className="wide"
              aria-expanded={open === x.id}
              onClick={() => (open === x.id ? O("") : show(x))}
            >
              {open === x.id ? "−" : "+"} {x.Question}
            </button>
          ) : (
            <h3>{x.Task || x.Equipment || x["Preset name"]}</h3>
          )}
          {qa && (
            <small>
              {x.Category} · {x.Level}
            </small>
          )}
          {(!qa || open === x.id) && (
            <>
              {maint && (
                <>
                  <b className={x["Due date"] < day() ? "warn" : ""}>
                    {x["Due date"] < day()
                      ? "Overdue"
                      : x["Due date"] === day()
                        ? "Due today"
                        : "Upcoming"}{" "}
                    · {x["Due date"]}
                  </b>
                  <button onClick={() => complete(x)}>Mark completed</button>
                </>
              )}
              {qa && (
                <>
                  <ol>
                    {x.Answer.split("\n").map((l: string, i: number) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ol>
                  <small>{x.Source}</small>
                </>
              )}
              {x.image && /^data:image\/(png|jpeg);base64,/.test(x.image) ? (
                <img src={x.image} alt="Local reference" />
              ) : x.Photo ? (
                <Photo n={+x.Photo} alt={x.Equipment || x.Question} />
              ) : null}
              {qa ? (
                <>
                  <button
                    onClick={() =>
                      save(
                        "favorites",
                        favorites.includes(x.id)
                          ? favorites.filter((k) => k !== x.id)
                          : [x.id, ...favorites],
                        "Favorite changed",
                      )
                    }
                  >
                    {favorites.includes(x.id)
                      ? "Remove favorite"
                      : "Save favorite"}
                  </button>
                  {modes[x.Section] && (
                    <button onClick={() => jump(+x.Section)}>
                      {modes[x.Section]}
                    </button>
                  )}
                  {x.Category === "Troubleshooting" && (
                    <button
                      onClick={() =>
                        help(
                          faults.find((f) => x.Question.startsWith(f.name))
                            ?.id || "",
                        )
                      }
                    >
                      Guided checks
                    </button>
                  )}
                  <h3>Related questions</h3>
                  {all
                    .filter((r) => r.id !== x.id && r.Category === x.Category)
                    .slice(0, 2)
                    .map((r) => (
                      <button
                        key={r.id}
                        onClick={() => {
                          Q(r.Question);
                          G("All");
                          F("");
                          V("");
                          show(r);
                          window.scrollTo(0, 0);
                        }}
                      >
                        {r.Question}
                      </button>
                    ))}
                </>
              ) : (
                <details open={!inv}>
                  <summary>
                    {inv ? "Equipment details" : "Record details"}
                  </summary>
                  {[...fields[section].split("|"), "History"]
                    .filter((k) => k !== "History" || maint)
                    .map((k) => (
                      <div key={k}>
                        <b>{k}</b> · {x[k] || "Unconfigured"}
                      </div>
                    ))}
                </details>
              )}
              {(!qa || admin) && (
                <>
                  <button onClick={() => edit(x)}>Edit record</button>
                  <button
                    onClick={() =>
                      confirm("Remove this record?") &&
                      save(
                        section,
                        all.filter((r) => r.id !== x.id),
                        "Record removed",
                      )
                    }
                  >
                    Remove record
                  </button>
                </>
              )}
            </>
          )}
        </article>
      ))}
      {list.length > limit && (
        <button onClick={() => N(limit + 25)}>Show more</button>
      )}
    </>
  );
}
function Learn({ quiz, save, jump, select, help }: any) {
  const [index, I] = use(0),
    [answer, A] = use(""),
    [score, S] = use(0),
    [finish, E] = use(false),
    [threshold, P] = use(String(data.passing ?? 80));
  const quizOnly: Record<number, any> = {
    0: {
      name: "Identify the station",
      p: 201,
      q: "Which computer runs OBS or Zoom?",
      right: "Computer 1 · HP tower",
      b: "Computer 2",
      c: "Both",
      why: "Use the far-left monitor on Computer 1.",
      source: "Handbook 3",
    },
    1: {
      name: "Identify the interface",
      p: 203,
      q: "Which red device is below the splitter?",
      right: "Scarlett 2i2",
      b: "Switcher",
      c: "Camera controller",
      why: "It supplies service sound for OBS and Zoom.",
      source: "Handbook 4",
    },
    4: {
      name: "Camera controls",
      p: 204,
      q: "Which device selects the outgoing picture?",
      right: "Blackmagic switcher",
      b: "FoMaKo controller",
      c: "Scarlett",
      why: "FoMaKo moves cameras. Blackmagic selects the picture.",
      source: "Handbook 5",
    },
    5: {
      name: "Signal routing",
      p: 204,
      q: "Which switcher input receives the handheld shot?",
      right: "HDMI 5",
      b: "HDMI 1",
      c: "HDMI 8",
      why: "The receiver output enters HDMI 5. Verify motion before airing.",
      source: "Handbook 5",
    },
  };
  const l: (typeof lessons)[number] =
      (quiz && quizOnly[index]) || lessons[index],
    done: number[] = data.training || [],
    scores: any[] = data.scores || [];
  const choices = [l.right, l.b, l.c],
    offset = (index * 2 + 1) % 3;
  function next() {
    if (quiz && index === lessons.length - 1) {
      const percent = Math.round((score * 100) / lessons.length);
      save(
        "scores",
        [
          {
            percent,
            score,
            passing: data.passing ?? 80,
            at: new Date().toLocaleString(),
          },
          ...scores,
        ],
        "Quiz submitted",
      );
      E(true);
      return;
    }
    if (!quiz && !done.includes(index))
      save("training", [...done, index], "Completed " + l.name);
    I((index + 1) % lessons.length);
    A("");
  }
  return (
    <article>
      {quiz ? (
        <>
          <label>
            Passing score (%)
            <input
              type="number"
              min="1"
              max="100"
              value={threshold}
              onChange={(e) => P(e.target.value)}
            />
          </label>
          <button
            disabled={!(+threshold > 0 && +threshold <= 100)}
            onClick={() => save("passing", +threshold, "Passing score updated")}
          >
            Set passing score
          </button>
          <small>Current pass mark · {data.passing ?? 80}%</small>
        </>
      ) : (
        <>
          <b>
            {done.length} / {lessons.length} modules completed
          </b>
          <progress max={lessons.length} value={done.length} />
          <select
            aria-label="Training module"
            value={index}
            onChange={(e) => {
              I(+e.target.value);
              A("");
            }}
          >
            {lessons.map((m, i) => (
              <option key={i} value={i}>
                {done.includes(i) ? "✓ " : ""}
                {m.name}
              </option>
            ))}
          </select>
        </>
      )}
      {finish ? (
        <>
          <h2>
            {scores[0].percent}% ·{" "}
            {scores[0].percent >= scores[0].passing
              ? "Passed"
              : "Review and retry"}
          </h2>
          <button
            onClick={() => {
              I(0);
              A("");
              S(0);
              E(false);
            }}
          >
            Retake quiz
          </button>
        </>
      ) : (
        <>
          <h2>
            {index + 1} / {lessons.length} · {l.name}
          </h2>
          <Photo n={l.p} alt="Practice reference" />
          {!quiz && (
            <>
              <ol>
                <li>{l.why}</li>
                <li>
                  {l.right} · {l.source}
                </li>
                <li>Practice below without changing equipment.</li>
              </ol>
            </>
          )}
          <h3>{l.q}</h3>
          {[...choices.slice(offset), ...choices.slice(0, offset)].map((t) => (
            <button
              className="wide"
              key={t}
              disabled={!!answer}
              onClick={() => {
                A(t);
                if (t === l.right) S(score + 1);
              }}
            >
              {t}
            </button>
          ))}
          {answer && (
            <p>
              {answer === l.right ? "Correct" : "Review · " + l.right} — {l.why}{" "}
              {l.source}
            </p>
          )}
          {answer && (
            <button className="primary" onClick={next}>
              {quiz
                ? index === 12
                  ? "Finish quiz"
                  : "Next question"
                : "Complete module"}
            </button>
          )}
          {!quiz && (
            <>
              <button
                onClick={() => {
                  select([15, 10, 15, 13, 5, 6, 6, 6, 10, 6, 10, 6, 15][index]);
                  jump(2);
                }}
              >
                Open simulator
              </button>
              <button
                onClick={() =>
                  help(
                    [
                      "room",
                      "missing",
                      "stream",
                      "hand",
                      "tv",
                      "hand",
                      "black",
                      "slides",
                      "send",
                      "offline",
                      "receive",
                      "stopped",
                      "late",
                    ][index],
                  )
                }
              >
                Practice a fault
              </button>
            </>
          )}
        </>
      )}
      {quiz && (
        <>
          <h3>Attempt history</h3>
          {scores.map((s, i) => (
            <p key={i}>
              {s.at} · {s.score}/13 · {s.percent}% ·{" "}
              {s.percent >= s.passing ? "Passed" : "Below"} ({s.passing}%)
            </p>
          ))}
        </>
      )}
    </article>
  );
}
function History({ admin, unlock, save }: any) {
  const [, rerender] = use(0),
    [limit, N] = use(20),
    [q, Q] = use("");
  const [ready, R] = use(!!localStorage.boothManager);
  async function access(file?: File) {
    const token = file
      ? await file.text()
      : crypto.randomUUID() + crypto.randomUUID();
    const hash = Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)),
      ),
    ).join("-");
    if (!file) {
      if (
        localStorage.boothManager ||
        !confirm(
          "Media lead only. Create the local admin file and keep it private?",
        )
      )
        return;
      localStorage.boothManager = hash;
      const a = document.createElement("a");
      a.href = "data:text/plain," + token;
      a.download = "Booth-admin.txt";
      a.click();
      R(true);
    }
    if (hash === localStorage.boothManager) unlock(true);
    else alert("Wrong admin file.");
  }
  const entries = historyLog
    .slice()
    .reverse()
    .filter((e) =>
      [e.key, e.editor, e.reason]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
    );
  return (
    <>
      <article>
        <h2>Local records</h2>Only on this browser and device. Keep backups
        private. They include past values and images. Never enter credentials or
        stream keys.
        <label>
          Editor name (optional)
          <input
            value={editor}
            onChange={(e) => {
              identity(e.target.value, reason);
              rerender((n) => n + 1);
            }}
          />
        </label>
        <label>
          Reason for subsequent changes
          <input
            value={reason}
            onChange={(e) => {
              identity(editor, e.target.value);
              rerender((n) => n + 1);
            }}
          />
        </label>
        <button onClick={backup}>Export JSON backup</button>
        <h3>Media lead</h3>
        <small>
          Local access guard only. Keep the admin file separate from backups.
          Device owners can reset browser data. Lock after use.
        </small>
        {admin ? (
          <>
            <button onClick={() => unlock(false)}>Lock admin</button>
            <label>
              Import JSON backup
              <input
                type="file"
                accept=".json"
                onChange={(e) =>
                  e.target.files?.[0] && restore(e.target.files[0])
                }
              />
            </label>
          </>
        ) : ready ? (
          <label>
            Unlock with admin file
            <input
              type="file"
              accept=".txt"
              onChange={(e) => e.target.files?.[0] && access(e.target.files[0])}
            />
          </label>
        ) : (
          <button onClick={() => access()}>Create admin file</button>
        )}
      </article>
      {admin && (
        <>
          <input
            placeholder="Filter changes"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          {entries.slice(0, limit).map((e, i) => (
            <article key={e.at + i}>
              <b>{e.key}</b> · {new Date(e.at).toLocaleString()}
              <p>
                {e.editor || "Unnamed"} · {e.reason}
              </p>
              <details>
                <summary>Previous and new values</summary>
                <pre>
                  Previous · {clean(e.before ?? defaults[e.key])}
                  {"\n"}New · {clean(e.after)}
                </pre>
              </details>
              {!e.key.startsWith("_") && (
                <button
                  onClick={() =>
                    confirm(
                      "Restore this entire section to its earlier version?",
                    ) &&
                    save(
                      e.key,
                      e.before ?? defaults[e.key] ?? null,
                      "Restore " + e.at,
                    )
                  }
                >
                  Restore previous version
                </button>
              )}
            </article>
          ))}
          {entries.length > limit && (
            <button onClick={() => N(limit + 20)}>Older changes</button>
          )}
        </>
      )}
    </>
  );
}
export function Tools({ mode, jump, help, s, go }: any) {
  const [device, select] = use(15),
    [admin, unlock] = use(false),
    [, draw] = use(0);
  function save(k: string, v: any, r: string) {
    change(k, v, r);
    draw((x) => x + 1);
  }
  const props = { save, jump, mode, id: device, select, help, admin, unlock };
  return (
    <div className="tools">
      <select
        aria-label="Booth tools"
        value={mode}
        onChange={(e) => jump(+e.target.value)}
      >
        {modes.map((m, i) => (
          <option key={m} value={i}>
            {m}
          </option>
        ))}
      </select>
      {mode <= 2 && (
        <div>
          {modes.slice(0, 3).map((m, i) => (
            <button key={m} aria-pressed={mode === i} onClick={() => jump(i)}>
              {m}
            </button>
          ))}
        </div>
      )}
      {mode <= 2 ? (
        <Booth key={mode} {...props} />
      ) : mode === 10 ? (
        <History {...props} />
      ) : mode === 5 || mode === 6 ? (
        <Learn key={mode} quiz={mode === 6} {...props} />
      ) : mode === 8 ? (
        <article>
          <h2>{services[s]} · Suggested closeout</h2>
          <ol>
            {rows
              .filter(
                (r) => r.group === "Closeout" && (r.tag === s || r.tag === 2),
              )
              .map((r) => (
                <li key={r.id}>
                  {r.step} {r.result}
                </li>
              ))}
          </ol>
          <button onClick={() => go(3)}>Open closeout checks</button>
          <h3>Physical equipment · confirm with media lead</h3>
          {["Turn off", "Leave on", "Disconnect", "Recharge"].map((x) => (
            <p key={x}>{x} · No confirmed assignments</p>
          ))}
          {(data.inventory || inventory).map((r: any) => (
            <div key={r.id}>{r.Equipment} · Confirm with media lead</div>
          ))}
        </article>
      ) : (
        <Records
          key={mode}
          {...props}
          section={
            (
              {
                3: "presets",
                4: "inventory",
                7: "maintenance",
                9: "questions",
              } as any
            )[mode]
          }
        />
      )}
    </div>
  );
}
