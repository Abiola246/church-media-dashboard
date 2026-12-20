export type RecordData = Record<string, any>;
export let data: RecordData = Object.create(null),
  historyLog: any[] = [];
let db: IDBDatabase,
  rev = 0;
export let editor = "",
  reason = "";
export function identity(n: string, r: string) {
  editor = n;
  reason = r;
}
const request = (r: IDBRequest) =>
  new Promise<any>((ok, err) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => err(r.error);
  });
const finished = (t: IDBTransaction) =>
  new Promise<void>((ok, err) => {
    t.oncomplete = () => ok();
    t.onabort = () => err(t.error);
  });
export async function openStore() {
  const r = indexedDB.open("LivingWordBooth", 1);
  r.onupgradeneeded = () => {
    r.result.createObjectStore("records");
    r.result.createObjectStore("changes", { autoIncrement: true });
  };
  db = await request(r);
  const t = db.transaction(["records", "changes"]);
  const s = t.objectStore("records");
  const [keys, values, h] = await Promise.all([
    request(s.getAllKeys()),
    request(s.getAll()),
    request(t.objectStore("changes").getAll()),
  ]);
  keys.forEach((k: string, i: number) => (data[k] = values[i]));
  historyLog = h;
  rev = data._rev || 0;
  if (!data._migrated) {
    for (const k of Object.keys(localStorage))
      if (/^booth:[01]:\d{4}-\d\d-\d\d$/.test(k) && !data[k])
        data[k] = JSON.parse(localStorage[k]);
    data._migrated = true;
    await replace(data, historyLog);
  }
  // A reload can interrupt an IndexedDB commit after the checkbox has repainted.
  const pending = Object.keys(sessionStorage)
    .filter((k) => k.startsWith("boothPending:"))
    .sort((a, b) => +a.split(":")[1] - +b.split(":")[1]);
  for (const k of pending) {
    const { base, entry } = JSON.parse(sessionStorage[k]);
    sessionStorage.removeItem(k);
    if (
      base === rev &&
      entry.key.startsWith("booth:") &&
      JSON.stringify(data[entry.key] ?? null) === JSON.stringify(entry.before)
    ) {
      const tx = db.transaction(["records", "changes"], "readwrite");
      guard(tx);
      tx.objectStore("records").put(entry.after, entry.key);
      tx.objectStore("changes").add(entry);
      await finished(tx);
      data[entry.key] = entry.after;
      historyLog.push(entry);
    }
  }
}
function guard(t: IDBTransaction) {
  const s = t.objectStore("records"),
    last = rev++,
    r = s.get("_rev");
  r.onsuccess = () => {
    if ((r.result || 0) !== last) t.abort();
  };
  s.put(rev, "_rev");
}
export function change(key: string, value: any, why = "Record updated") {
  const entry = {
    key,
    at: new Date().toISOString(),
    editor,
    reason: reason || why,
    before: data[key] ?? null,
    after: value,
  };
  const journal = "boothPending:" + rev;
  if (key.startsWith("booth:")) {
    try {
      sessionStorage.setItem(journal, JSON.stringify({ base: rev, entry }));
    } catch {
      /* IndexedDB remains the durable store. */
    }
  }
  const t = db.transaction(["records", "changes"], "readwrite");
  guard(t);
  t.objectStore("records").put(value, key);
  t.objectStore("changes").add(entry);
  data[key] = value;
  historyLog.push(entry);
  finished(t)
    .then(() => sessionStorage.removeItem(journal))
    .catch(() => {
      sessionStorage.removeItem(journal);
      alert(
        "Save failed. Check storage or changes in another tab. Reloading the last saved version.",
      );
      location.reload();
    });
}
async function replace(d: RecordData, h: any[]) {
  const t = db.transaction(["records", "changes"], "readwrite");
  const s = t.objectStore("records"),
    a = t.objectStore("changes");
  guard(t);
  s.clear();
  a.clear();
  for (const [k, v] of Object.entries(d)) if (k !== "_rev") s.put(v, k);
  s.put(rev, "_rev");
  h.forEach((e) => a.add(e));
  await finished(t);
}
export function download(name: string, object: any) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(object, null, 2)], { type: "application/json" }),
  );
  link.download = name + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export function backup() {
  download("Living-Word-backup", { version: 2, data, historyLog });
}
export async function restore(file: File) {
  try {
    const b = JSON.parse(await file.text());
    if (
      b.version !== 2 ||
      b.data?._migrated !== true ||
      !Array.isArray(b.historyLog)
    )
      throw Error();
    const valid = (k: string, v: any) => {
      if (
        !/^(booth:[01]:\d{4}-\d\d-\d\d|inventory|presets|maintenance|questions|training|scores|passing|favorites|recent|tour|_rev|_migrated)$/.test(
          k,
        )
      )
        throw Error();
      if (v == null) return;
      if (
        ["passing", "tour"].includes(k) &&
        (!Number.isFinite(v) || v < 0 || v > (k === "tour" ? 13 : 100))
      )
        throw Error();
      if (
        ["maintenance", "questions", "inventory", "presets", "scores"].includes(
          k,
        )
      ) {
        if (
          !Array.isArray(v) ||
          v.some(
            (r: any) =>
              !r ||
              typeof r !== "object" ||
              Array.isArray(r) ||
              (k !== "scores" && typeof r.id !== "string") ||
              (k === "questions" &&
                ["Question", "Answer", "Category"].some(
                  (f) => typeof r[f] !== "string",
                )) ||
              (k === "maintenance" && typeof r["Due date"] !== "string"),
          )
        )
          throw Error();
      }
      if (
        k.startsWith("booth:") &&
        (!Array.isArray(v.logs) ||
          v.logs.some(
            (r: any) =>
              !Array.isArray(r) || r.some((x) => typeof x !== "string"),
          ) ||
          typeof v.notes !== "string" ||
          (v.draft && !Array.isArray(v.draft)))
      )
        throw Error();
      if (k.startsWith("booth:")) {
        if (
          !v.checks ||
          !Array.isArray(v.logs) ||
          !v.logs.every(Array.isArray) ||
          typeof v.special !== "string"
        )
          throw Error();
      } else if (
        !k.startsWith("_") &&
        !["passing", "tour"].includes(k) &&
        !Array.isArray(v)
      )
        throw Error();
      if (
        Array.isArray(v) &&
        v.some(
          (x) =>
            x == null ||
            (typeof x === "object" &&
              Object.values(x).some((y) => typeof y === "object")),
        )
      )
        throw Error();
    };
    Object.entries(b.data).forEach(([k, v]) => valid(k, v));
    for (const e of b.historyLog) {
      valid(e.key, e.before);
      valid(e.key, e.after);
      if (
        typeof e.at !== "string" ||
        typeof e.reason !== "string" ||
        typeof e.editor !== "string"
      )
        throw Error();
    }
    if (
      !confirm(
        "Replace this browser’s records and history with this backup? A copy of current records will download first.",
      )
    )
      return;
    backup();
    await replace(b.data, [
      ...b.historyLog,
      {
        key: "_migrated",
        at: new Date().toISOString(),
        editor,
        reason: "JSON backup restored",
        before: true,
        after: true,
      },
    ]);
    location.reload();
  } catch {
    alert(
      "Cannot restore this backup. Check format, storage and other open tabs.",
    );
  }
}
