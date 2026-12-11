// POST /api/admin {key, action: get|reset|remove, code, device?}: seller-only view/reset of a code's devices.
import { getStore } from "@netlify/blobs";
import { admin, adminOk } from "../lib/devices.mjs";

export default async (req) => {
  if (req.method !== "POST") return Response.json({ ok: false }, { status: 405 });
  let input; try { input = await req.json(); } catch { return Response.json({ ok: false, reason: "bad_request" }, { status: 400 }); }
  if (!adminOk(input.key, process.env.ADMIN_KEY)) {
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ ok: false, reason: "bad_key" }, { status: 401 });
  }
  const r = await admin(getStore({ name: "activations", consistency: "strong" }), input);
  return Response.json(r.body, { status: r.status, headers: { "Cache-Control": "no-store" } });
};
export const config = { path: "/api/admin" };
