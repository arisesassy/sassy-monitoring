import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const reply = (status: number, body: object) => Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
  const secret = process.env.KEEPALIVE_SECRET;
  if (!secret) return reply(503, { error: "Keepalive is not configured" });

  const supplied = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return reply(401, { error: "Unauthorized" });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return reply(503, { error: "Supabase is not configured" });

  try {
    const target = new URL("/rest/v1/pid_parameters?select=id&limit=1", url);
    const response = await fetch(target, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    await response.body?.cancel();
    if (!response.ok) return reply(502, { error: "Supabase request failed", upstreamStatus: response.status });
    return reply(200, { ok: true });
  } catch {
    return reply(502, { error: "Supabase could not be reached" });
  }
}
