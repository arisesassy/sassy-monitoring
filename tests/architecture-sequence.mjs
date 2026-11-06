import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../components/landing/electronics-flow.tsx", import.meta.url), "utf8");
const connections = new Function(`return ${source.match(/const connections = (\[[\s\S]*?\]);/)[1]}`)();
const sequence = new Function(`return ${source.match(/const sequence = (\[[\s\S]*?\]);/)[1]}`)();
let current = 1;
for (const { edge, reverse } of sequence) {
  const connection = connections[edge];
  assert.equal(reverse ? connection.to : connection.from, current, "Sequence must continue from previous endpoint");
  current = reverse ? connection.from : connection.to;
}
assert.equal(current, 1, "Cycle must return to ESP32");
assert.match(source, /onInteractOutside=/);
assert.match(source, /current === index \? null : current/);
assert.match(source, /node\?\.contains\(event.target as Node\)/);
console.log("Architecture cycle and popover switching guards: OK");
