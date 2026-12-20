import React, { useState as use, useRef } from "react";
import {
  devices,
  paths,
  routes,
  stock,
  controls,
  manuals,
  pic,
  diagnostics,
} from "./library";
import { data, change } from "./store";
import { faults } from "./data";
export const modes = [
  "Actual Booth View",
  "Equipment Map",
  "Training Simulation",
  "Camera presets",
  "Inventory",
  "Training",
  "Quizzes",
  "Maintenance",
  "Shutdown",
  "Questions",
  "History & backup",
];
const scenes = [
  "Facing the stage",
  "From the entrance",
  "Workstation side",
  "Left station",
  "Switching station",
  "Workstation screens",
  "Computer 1",
  "Computer 2",
  "Splitter and audio interface",
  "Mixer",
  "PTZ station",
  "Video switcher",
  "Receiver and rear connections",
];
const spots: number[][][] = [
  [
    [15, 25, 78],
    [18, 49, 51],
    [6, 60, 59],
    [1, 60, 38],
    [2, 74, 50],
    [4, 88, 36],
  ],
  [
    [15, 42, 54],
    [18, 52, 50],
    [2, 65, 64],
    [4, 81, 46],
  ],
  [
    [15, 43, 54],
    [18, 52, 50],
    [2, 66, 64],
    [4, 81, 46],
  ],
  [
    [21, 30, 51],
    [15, 82, 68],
  ],
  [
    [15, 23, 65],
    [18, 54, 50],
    [5, 51, 69],
    [6, 66, 69],
    [1, 81, 37],
  ],
  [
    [1, 36, 42],
    [3, 57, 42],
    [4, 85, 51],
    [18, 23, 55],
    [2, 54, 70],
  ],
  [[0, 50, 49]],
  [[2, 62, 52]],
  [
    [11, 24, 42],
    [10, 58, 55],
  ],
  [[15, 49, 47]],
  [[5, 73, 59]],
  [
    [6, 48, 60],
    [13, 70, 17],
  ],
  [
    [13, 65, 29],
    [6, 32, 57],
  ],
];
export function Photo({
  n,
  alt = "Booth reference",
}: {
  n: number;
  alt?: string;
}) {
  return n ? (
    <figure>
      <img src={pic(n)} alt={alt} />
      <figcaption>
        {n >= 14 && n <= 17
          ? "Product reference · " +
            (
              {
                14: "FoMaKo · different model",
                15: "Store DJ",
                16: "Moog Audio",
                17: "Sweetwater",
              } as any
            )[n]
          : n <= 13
            ? "Parish photograph · " + scenes[n - 1]
            : "Handbook illustration"}{" "}
        {n < 18 ? "· p. " + n : ""}
      </figcaption>
    </figure>
  ) : (
    <small>No verified photograph</small>
  );
}
export function Diagnostic({ id }: { id: string }) {
  const [answer, set] = use(""),
    [attempt, tried] = use(false);
  const f = faults.find((x) => x.id === id)!;
  const [cause, question, p] = diagnostics[id].split("|");
  const yes: Record<string, string> = {
    room: "Confirm the original listener can now hear. Avoid raising the main level further.",
    stream:
      "Check the public feed on headphones. If it is silent, ask the sound lead to trace the next connection.",
    send: "Ask a remote participant to confirm speech.",
    receive: "Ask a second participant to speak to isolate the fault.",
    tv: "If just the handheld shot is missing, check the receiver feed on HDMI 5.",
    slides: "Confirm the result in person on both screens.",
    camera: "Check the camera feed. If only handheld is missing check HDMI 5.",
    black: f.next,
    stopped:
      "Check only the failed Restream entry. Protect working destinations.",
    early: f.next,
    feedback: "Retest at speaking volume before considering a level change.",
    pc: "Coordinate a normal restart only if simpler checks fail.",
    title: f.next,
    text: "Retest the same slide before considering font sizes.",
    offline: "Check that entry first.",
  };
  const no: Record<string, string> = {
    room: "Ask the sound operator to verify mixer main level and test one microphone from the seating area.",
    black:
      "Follow the dark camera TV checks first. Verify power, cables and matching TV input.",
    title:
      "Alert the lead before switching. Do not just rename an incorrect event.",
    early:
      "Keep unwanted media off air and wait for the lead. Do not delete the recording.",
    pc: "Only if completely unresponsive, coordinate a forced shutdown. Unsaved work may be lost.",
    receive: "Recheck LG output before asking another participant.",
    late: "Write down the start and end before editing.",
    hand: "Check camera power, TX output path, wireless link and RX connection first.",
    missing: "Ask the booth lead to check the supply.",
    stream: "Check MIC 1, MIC 2 and the red cable with the sound operator.",
    camera: "Enable video, select Blackmagic Design and verify switcher power.",
    send: "Join computer audio, unmute and retest with Scarlett selected.",
    slides: "Correct the assignments with the presentation operator.",
    tv: "Match the TV input to the connected cable and recheck power.",
  };
  return (
    <>
      <small>Possible cause · {cause}</small>
      <details>
        <summary>Reference image</summary>
        <Photo n={+p} alt={cause} />
      </details>
      <p>1 · {f.first}</p>
      <b>{question}</b>
      <div>
        {["Yes", "No"].map((x) => (
          <button
            key={x}
            aria-pressed={answer === x}
            onClick={() => {
              set(x);
              tried(false);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      {answer && (
        <>
          <p className={f.warn ? "warn" : ""}>
            2 · {f.warn ? "Caution · " : ""}
            {(answer === "Yes" ? yes : no)[id] || f.next}
          </p>
          <p>3 · Verify · {f.verify}</p>
          <button onClick={() => tried(true)}>Still Not Working</button>
          {attempt && (
            <article>
              Stop disruptive changes. Record what passed and failed, then
              contact the {f.page === "8" ? "sound" : "media"} lead. Use Log
              issue below.
            </article>
          )}
        </>
      )}
    </>
  );
}
export function Booth({ mode, id, select, jump, help, save }: any) {
  const [wide, W] = use(false),
    [scene, S] = use(1),
    [scale, Z] = use(1),
    [trace, T] = use(-1),
    [tour, U] = use(false),
    [guess, G] = use(""),
    [actual, A] = use(false),
    [rear, R] = use(false),
    [idx, I] = use(0);
  const d = devices[id],
    sim = mode === 2,
    virtual = sim && !actual && id !== 10,
    unit = sim ? (stock[id] ? id : 6) : id;
  React.useEffect(() => {
    if (mode === 0) select(15);
  }, [mode]);
  const panel = sim
    ? rear
      ? 13
      : virtual
        ? stock[unit]
        : devices[unit].p
    : scene;
  const buttons = controls.filter(
    (c) =>
      c.id === unit &&
      (virtual ? c.stock : c.real) &&
      c.name.startsWith("Rear") === rear,
  );
  const choose = (n: number) => {
    select(n);
    T(-1);
    R(false);
    I(0);
    A(false);
  };
  const selected = trace >= 0 ? [paths[trace]] : routes(id);
  const highlights = new Set(selected.flatMap((p) => p[2]));
  const drag = useRef<any>(null);
  function move(n: number) {
    S(n);
    choose(spots[n - 1][0][0]);
    G("");
    Z(1);
  }
  const image = (n: number, points: number[][]) => (
    <>
      <div className="line">
        <button onClick={() => Z(Math.max(1, scale - 0.5))}>− Zoom</button>
        <b>{scale * 100}%</b>
        <button onClick={() => Z(Math.min(4, scale + 0.5))}>+ Zoom</button>
      </div>
      <div
        key={n}
        className="pan"
        onPointerDown={(e) => {
          if (
            e.pointerType === "mouse" &&
            !(e.target as HTMLElement).closest("button")
          ) {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = [
              e.clientX,
              e.clientY,
              e.currentTarget.scrollLeft,
              e.currentTarget.scrollTop,
            ];
          }
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onPointerMove={(e) => {
          if (drag.current && e.buttons) {
            const [x, y, l, t] = drag.current;
            e.currentTarget.scrollTo(l + x - e.clientX, t + y - e.clientY);
          }
        }}
      >
        <div style={{ width: scale * 100 + "%", position: "relative" }}>
          <img
            draggable={false}
            src={pic(n)}
            alt={scenes[n - 1] || "Supplied product reference"}
          />
          {points.map(([i, x, y], k) => (
            <button
              key={k}
              aria-pressed={sim ? idx === i : !guess && id === i}
              className="point"
              style={{ left: x + "%", top: y + "%" }}
              title={
                sim
                  ? buttons[i].name
                  : guess
                    ? "Identify marker " + (k + 1)
                    : devices[i].name
              }
              onClick={() => {
                if (sim) I(i);
                else if (guess) G(i === points[0][0] ? "Correct" : "Try again");
                else choose(i);
              }}
            >
              {k + 1}
            </button>
          ))}
        </div>
      </div>
      <small>
        Zoom and drag or scroll to pan ·{" "}
        {n > 13
          ? "Product reference · " +
            (n === 14
              ? "alternate model, not installed"
              : "Media Photos p. " + n)
          : "Actual parish photo · p. " + n}
      </small>
    </>
  );
  return (
    <>
      {mode === 0 && (
        <article>
          <button
            aria-pressed={wide}
            onClick={() => {
              W(!wide);
              G("");
            }}
          >
            Panorama strip
          </button>
          {wide && (
            <>
              <small>
                Swipe or scroll across adjacent photo angles. Select a view to
                explore it.
              </small>
              <div className="strip">
                {[4, 1, 5, 6, 3, 2].map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      move(n);
                      W(false);
                    }}
                  >
                    <img src={pic(n)} alt={scenes[n - 1]} />
                    {scenes[n - 1]}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="line">
            <button onClick={() => move(scene === 1 ? 13 : scene - 1)}>
              ← Previous
            </button>
            <button onClick={() => move((scene % 13) + 1)}>Next view →</button>
          </div>
          <select
            aria-label="Photo angle"
            value={scene}
            onChange={(e) => move(+e.target.value)}
          >
            {scenes.map((s, i) => (
              <option key={s} value={i + 1}>
                {i + 1} · {s}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              U(!tour);
              move(((data.tour || 0) % 13) + 1);
            }}
          >
            {tour ? "Exit tour" : "Guided tour"}
          </button>
          <button onClick={() => G(guess ? "" : "Find")}>
            {guess ? "Show labels" : "Identify equipment"}
          </button>
          {tour && (
            <p>
              Stop {scene} / 13 · {devices[spots[scene - 1][0][0]].info}{" "}
              <button
                onClick={() => {
                  save("tour", scene, "Tour stop");
                  if (scene === 13) U(false);
                  else move(scene + 1);
                }}
              >
                Complete stop
              </button>
            </p>
          )}
          {guess && (
            <p>
              {guess} · Tap {devices[spots[scene - 1][0][0]].name}
            </p>
          )}
          {image(scene, spots[scene - 1])}
          {!guess &&
            spots[scene - 1].map(([i], k) => (
              <button key={i} aria-pressed={id === i} onClick={() => choose(i)}>
                {k + 1} · {devices[i].name}
              </button>
            ))}
        </article>
      )}
      {mode === 1 && (
        <>
          <article>
            <h2>Trace a signal</h2>
            <div className="tags">
              {["Video", "Audio", "Control", "Power", "Network"].map((t) => (
                <b key={t} className={t}>
                  {t}
                </b>
              ))}
            </div>
            <small>
              Functional paths only. Network wiring and PTZ input numbers are
              unconfirmed. Control denotes camera control.
            </small>
            <select
              aria-label="Trace route"
              value={trace}
              onChange={(e) => {
                const i = +e.target.value;
                T(i);
                if (i >= 0) select(paths[i][2][0]);
              }}
            >
              <option value="-1">All routes for selected device</option>
              {paths.map(([t, l, a], i) => (
                <option key={i} value={i}>
                  {t} · {l} · {devices[a[a.length - 1]].name}
                </option>
              ))}
            </select>
          </article>
          <div className="selectedpath" aria-live="polite">
            {selected.map(([t, l, a], i) => (
              <section className={"path " + t} key={i}>
                <small>{l}</small>
                {a.map((n) => devices[n].name).join(" → ")}
              </section>
            ))}
          </div>
          <div className="nodes">
            {devices.map((x, i) => (
              <button
                key={i}
                className={highlights.has(i) ? "linked" : ""}
                aria-pressed={id === i}
                onClick={() => choose(i)}
              >
                {x.p ? <img src={pic(x.p)} alt="" /> : <span>◇</span>}
                {x.name}
              </button>
            ))}
          </div>
        </>
      )}
      {sim ? (
        <article>
          <h2>Practice only</h2>
          <p>
            No device connection. Controls and sample values stay in this
            exercise.
          </p>
          <select
            aria-label="Simulator device"
            value={unit}
            onChange={(e) => choose(+e.target.value)}
          >
            {Object.keys(stock).map((n) => (
              <option value={n} key={n}>
                {devices[+n].name}
              </option>
            ))}
          </select>
          {unit !== 10 && (
            <button
              aria-pressed={virtual}
              onClick={() => {
                A(false);
                R(false);
                I(0);
              }}
            >
              Virtual Equipment View
            </button>
          )}
          {unit !== 12 && (
            <button
              aria-pressed={!virtual && !rear}
              onClick={() => {
                A(true);
                R(false);
                I(0);
              }}
            >
              Actual Church Equipment View
            </button>
          )}
          {unit === 6 && (
            <button
              onClick={() => {
                R(true);
                A(true);
                I(0);
              }}
            >
              Rear connections
            </button>
          )}
          {unit === 12 && (
            <p>
              Transmitter shown in the supplied reference only. The booth
              photograph shows RX.
            </p>
          )}
          {unit === 10 && (
            <p>
              Practice on the installed front panel below the splitter. No
              separate stock view supplied.
            </p>
          )}
          {rear && (
            <p className="warn">
              Rear input bank · numbered markers describe routes, not exact
              socket positions. Cables obscure the labels. Confirm the printed
              port numbers first.
            </p>
          )}
          {image(
            panel,
            buttons.map((c, i) => [
              i,
              ...(virtual ? c.stock : c.real).split(",").map(Number),
            ]),
          )}
          {buttons.map((c, i) => (
            <button key={c.name} aria-pressed={i === idx} onClick={() => I(i)}>
              {i + 1} · {c.name}
            </button>
          ))}
          <h3>{buttons[idx]?.name}</h3>
          {buttons[idx]?.info}
          <small>{manuals[unit]}</small>
          <Practice key={unit} unit={unit} control={buttons[idx]?.name || ""} />
          <button onClick={() => help(devices[unit].fault)}>
            Practice troubleshooting
          </button>
        </article>
      ) : (
        !guess && (
          <article>
            <h2>{d.name}</h2>
            {d.info}
            <p>{d.location || "Location unverified"}</p>
            {selected.map(([t, l, a], i) => (
              <section key={i} className={"path " + t}>
                <b>
                  {t} · {l}
                </b>
                <div>
                  {a.map((n, j) => (
                    <React.Fragment key={n}>
                      {j > 0 ? " → " : ""}
                      <button aria-pressed={n === id} onClick={() => choose(n)}>
                        {devices[n].name}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              </section>
            ))}
            {!selected.length && <p>No verified cable route.</p>}
            <button onClick={() => jump(1)}>Trace cables</button>
            {stock[id] && (
              <button onClick={() => jump(2)}>Simulate controls</button>
            )}
            <button onClick={() => help(d.fault)}>
              Related troubleshooting
            </button>
            <Photo n={d.p} alt={d.name} />
          </article>
        )
      )}
    </>
  );
}
function Practice({ unit, control }: any) {
  const [preview, Preview] = use("Handheld"),
    [transition, Transition] = use("Cut"),
    [x, X] = use(50),
    [y, Y] = use(50),
    [z, Z] = use(1),
    [input, B] = use("Slides"),
    [mute, M] = use(false),
    [link, L] = use(true),
    [cam, C] = use(1),
    [levels, V] = use<Record<string, number>>({});
  const levelKey = /Gain|fader/.test(control) ? control : "sample",
    level = levels[levelKey] ?? 40;
  return (
    <section className="lab">
      <h3>Sandbox</h3>
      {unit === 5 ? (
        <>
          {[1, 2, 3].map((i) => (
            <button
              key={i}
              aria-pressed={cam === i}
              onClick={() => {
                C(i);
                X(50);
                Y(50);
                Z(1);
              }}
            >
              CAM {i}
            </button>
          ))}
          <div
            className="frame"
            style={{
              backgroundImage: "url(" + pic(1) + ")",
              backgroundSize: 150 * z + "%",
              backgroundPosition: x + "% " + y + "%",
            }}
          />
          Illustrative crop only · no assigned shot
          <br />
          {["Left", "Right", "Up", "Down", "Wide", "Tight"].map((l, i) => (
            <button
              key={l}
              onClick={() => {
                const clamp = (v: number) => Math.min(100, Math.max(0, v));
                if (i < 2) X(clamp(x + (i ? 10 : -10)));
                else if (i < 4) Y(clamp(y + (i === 2 ? -10 : 10)));
                else Z(Math.max(1, Math.min(3, z + (i === 4 ? -0.25 : 0.25))));
              }}
            >
              {l}
            </button>
          ))}
        </>
      ) : unit === 6 ? (
        <>
          <div
            className="frame"
            style={{
              backgroundImage: "url(" + pic(input === "Slides" ? 6 : 1) + ")",
            }}
          >
            Sample program · {input}
          </div>
          <p>
            Practice preview · {preview} · Last transition · {transition}
          </p>
          {["Slides", "Handheld"].map((l, i) => (
            <button key={l} onClick={() => Preview(l)}>
              Preview {i + 4} · {l}
            </button>
          ))}
          {["CUT", "AUTO"].map((t) => (
            <button
              key={t}
              onClick={() => {
                Transition(t);
                B(preview);
                Preview(input);
              }}
            >
              {t} to program
            </button>
          ))}
          {["Slides", "Handheld"].map((l, i) => (
            <button
              key={l}
              onClick={() => {
                B(l);
                Transition("Direct");
              }}
            >
              Take {i + 4} · {l}
            </button>
          ))}
          <p>
            Illustrative views only. Preview input 5 before taking the handheld
            shot.
          </p>
        </>
      ) : unit === 12 || unit === 13 ? (
        <>
          <p>
            {link
              ? "Practice link available"
              : "No picture · check camera power, TX, wireless link and receiver HDMI 5."}
          </p>
          <button onClick={() => L(!link)}>
            {link ? "Simulate lost link" : "Simulate restored link"}
          </button>
        </>
      ) : (
        <>
          <label>
            {unit === 15 ? "Sample channel fader" : "Sample input gain"} ·{" "}
            {control.includes("Gain") || control.includes("fader")
              ? control
              : "practice strip"}
            <input
              type="range"
              value={level}
              onChange={(e) => V({ ...levels, [levelKey]: +e.target.value })}
            />
          </label>
          <progress max="100" value={mute ? 0 : level} />
          {mute
            ? "Muted"
            : level > 90
              ? "High sample level"
              : level + "% · simulated only"}
          <button onClick={() => M(!mute)}>
            {mute ? "Unmute sample" : "Mute sample"}
          </button>
        </>
      )}
    </section>
  );
}
