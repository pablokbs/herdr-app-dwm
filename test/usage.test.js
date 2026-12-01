import { test } from "node:test";
import assert from "node:assert/strict";
import { quotas } from "../mods/dwm-usage/model.js";

test("missing readings are not zero usage", () => {
  assert.deepEqual(quotas(null).map(p => p.windows), [[], [], []]);
  assert.throws(() => quotas({ version: 2 }));
});
test("expired quota readings are not presented as current zero usage", () => {
  const rows = quotas({ version: 1, providers: [{
    family: "codex", status: "stale",
    windows: [{ windowMinutes: 300, tag: "5h", usedPercentage: 0 }],
  }] });
  assert.equal(rows[1].status, "stale");
  assert.deepEqual(rows[1].windows, []);
});
test("uses consumed percentages, filters Claude windows and retains Grok's own periods", () => {
  const rows = quotas({ version: 1, providers: [
    { family: "claude", windows: [
      { tag: "5h", windowMinutes: 300, usedPercentage: 29, remainingPercent: 71 },
      { tag: "7d", windowMinutes: 10080, usedPercentage: 69 },
      { tag: "30d", windowMinutes: 43200, usedPercentage: 50 },
    ] },
    { family: "grok", windows: [{ tag: "24h", windowMinutes: 1440, usedPercentage: 0 }] },
  ] });
  assert.deepEqual(rows[0].windows.map(w => w.used), [29, 69]);
  assert.equal(rows[2].windows[0].tag, "24h");
  assert.equal(rows[2].windows[0].used, 0);
});
