import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../app/api/keepalive/route.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { GET } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
const originalFetch = globalThis.fetch;
const keys = ["KEEPALIVE_SECRET", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"];
const saved = keys.map((key) => process.env[key]);
let calls = 0;
const request = (token = "test-secret") => new Request("https://example.com/api/keepalive", { headers: { Authorization: `Bearer ${token}` } });
try {
  delete process.env.KEEPALIVE_SECRET;
  assert.equal((await GET(request())).status, 503);
  process.env.KEEPALIVE_SECRET = "test-secret";
  globalThis.fetch = async (url, options) => {
    calls++;
    assert.equal(url.pathname, "/rest/v1/pid_parameters");
    assert.equal(options.cache, "no-store");
    assert.equal(options.headers.apikey, "test-key");
    return new Response("[]", { status: 200 });
  };
  assert.equal((await GET(request("wrong"))).status, 401);
  assert.equal(calls, 0);
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-key";
  const success = await GET(request());
  assert.equal(success.status, 200);
  assert.equal(success.headers.get("cache-control"), "no-store");
  assert.deepEqual(await success.json(), { ok: true });
  globalThis.fetch = async () => new Response(null, { status: 403 });
  assert.equal((await GET(request())).status, 502);
  globalThis.fetch = async () => { throw new Error("DNS failure"); };
  assert.equal((await GET(request())).status, 502);
  console.log("Keepalive auth, uncached query, and upstream failures: OK");
} finally {
  globalThis.fetch = originalFetch;
  keys.forEach((key, index) => { if (saved[index] === undefined) delete process.env[key]; else process.env[key] = saved[index]; });
}
