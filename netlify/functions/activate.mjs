// POST /api/activate {code, device, label}: registers this device for the code, max 3 devices per code.
import { getStore } from "@netlify/blobs";
import { activate } from "../lib/devices.mjs";

export default async (req) => {
  if (req.method !== "POST") return Response.json({ ok: false }, { status: 405 });
  let input; try { input = await req.json(); } catch { return Response.json({ ok: false, reason: "bad_request" }, { status: 400 }); }
  const r = await activate(getStore({ name: "activations", consistency: "strong" }), input);
  return Response.json(r.body, { status: r.status, headers: { "Cache-Control": "no-store" } });
};
export const config = { path: "/api/activate" };
