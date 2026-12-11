// Device-limit logic, kept separate from Netlify so it can be tested with a fake store.
import { createHash, timingSafeEqual } from "node:crypto";

export const MAX_DEVICES = 3;
export const norm = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
// Only a hash of the code is stored, never the code itself.
export const codeKey = (code) => createHash("sha256").update("capm-dev:" + norm(code)).digest("hex");
const okId = (d) => typeof d === "string" && /^[a-f0-9]{32}$/.test(d);
const clean = (s) => String(s || "").replace(/[^\w .()/-]/g, "").slice(0, 60);

export async function activate(store, { code, device, label }) {
  if (norm(code).length < 8 || !okId(device)) return { status: 400, body: { ok: false, reason: "bad_request" } };
  const key = codeKey(code);
  const rec = (await store.get(key, { type: "json" })) || { devices: [] };
  const found = rec.devices.find((d) => d.id === device);
  if (found) {
    found.last = new Date().toISOString();
    await store.setJSON(key, rec);
    return { status: 200, body: { ok: true, used: rec.devices.length, max: MAX_DEVICES } };
  }
  if (rec.devices.length >= MAX_DEVICES) return { status: 409, body: { ok: false, reason: "limit", used: rec.devices.length, max: MAX_DEVICES } };
  const now = new Date().toISOString();
  rec.devices.push({ id: device, label: clean(label), first: now, last: now });
  await store.setJSON(key, rec);
  return { status: 200, body: { ok: true, used: rec.devices.length, max: MAX_DEVICES } };
}

export function adminOk(given, real) {
  if (!real || typeof given !== "string") return false;
  const a = createHash("sha256").update(given).digest(), b = createHash("sha256").update(real).digest();
  return timingSafeEqual(a, b);
}

export async function admin(store, { action, code, device }) {
  if (norm(code).length < 8) return { status: 400, body: { ok: false, reason: "bad_code" } };
  const key = codeKey(code);
  const rec = (await store.get(key, { type: "json" })) || { devices: [] };
  if (action === "get") return { status: 200, body: { ok: true, max: MAX_DEVICES, devices: rec.devices } };
  if (action === "reset") { await store.delete(key); return { status: 200, body: { ok: true, max: MAX_DEVICES, devices: [] } }; }
  if (action === "remove") {
    rec.devices = rec.devices.filter((d) => d.id !== device);
    await store.setJSON(key, rec);
    return { status: 200, body: { ok: true, max: MAX_DEVICES, devices: rec.devices } };
  }
  return { status: 400, body: { ok: false, reason: "bad_action" } };
}
