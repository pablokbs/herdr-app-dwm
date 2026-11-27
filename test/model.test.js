import { test } from "node:test";
import assert from "node:assert/strict";
import { reconcile, workspace, findNode, updateWorkspace, shouldExitMonocleOnNavigation } from "../mods/dwm/model.js";

test("restores a pruned workspace while preserving personal layout nodes", () => {
  const sidebar = { id: "sidebar", size: { px: 310 } };
  const panel = { id: "personal-panel", type: "block" };
  const tree = { id: "dwm-modern-root", children: [sidebar,
    { id: "dwm-tabs" }, { id: "work-body", padding: 12, children: [panel] },
  ] };
  const work = workspace(["new"], "tile", "new", 0.55, true);
  const result = updateWorkspace(tree, work, true);
  assert.equal(findNode(result, "dwm-work"), work);
  assert.equal(findNode(result, "sidebar"), sidebar);
  assert.equal(findNode(result, "personal-panel"), panel);
  assert.equal(findNode(result, "work-body").padding, 12);
  assert.equal(findNode(result, "dwm-tabs").hidden, true);
  assert.equal(findNode(tree, "dwm-work"), null);
  assert.deepEqual(updateWorkspace(result, work, true), result);
});

test("restores the minimal layout after its only terminal block disappears", () => {
  const tree = { id: "dwm-root", children: [{ id: "dwm-bar" }, { id: "dwm-tabs" }] };
  const work = workspace([], "tile", null, 0.55);
  assert.equal(findNode(updateWorkspace(tree, work, true), "dwm-work"), work);
});

test("new terminals become master; closed terminals disappear; swaps persist", () => {
  assert.deepEqual(reconcile(["b", "a"], ["a", "b", "c"]), ["c", "b", "a"]);
  assert.deepEqual(reconcile(["c", "b", "a"], ["a", "c"]), ["c", "a"]);
});
test("tile preserves each terminal exactly once and shares stack height equally", () => {
  const tree = workspace(["a", "b", "c"], "tile", "b", 0.6);
  assert.equal(tree.children[0].content.terminal, "a");
  assert.equal(tree.children[0].size.weight, 0.6);
  assert.deepEqual(tree.children[1].children.map(n => n.content.terminal), ["b", "c"]);
});
test("monocle selects a live terminal and falls back after closure", () => {
  assert.equal(workspace(["a", "b"], "monocle", "b", 0.55).active, "dwm-terminal-b");
  assert.equal(workspace(["a"], "monocle", "gone", 0.55).active, "dwm-terminal-a");
});

test("monocle exits on navigation only when enabled by the layout", () => {
  assert.equal(shouldExitMonocleOnNavigation("monocle", true), true);
  assert.equal(shouldExitMonocleOnNavigation("monocle", false), false);
  assert.equal(shouldExitMonocleOnNavigation("monocle", undefined), false);
  assert.equal(shouldExitMonocleOnNavigation("tile", true), false);
});

test("modern updates nested workspace without losing sidebar or status", () => {
  const sidebar = { id: "sidebar", hidden: true, size: { px: 300 } };
  const status = { id: "status", content: { mod: "pelado-status" } };
  const tree = { id: "root", children: [sidebar, { id: "work", children: [
    { id: "dwm-tabs", hidden: false }, { id: "body", children: [{ id: "dwm-work" }] }, status,
  ] }] };
  const work = workspace(["a", "b"], "tile", "a", 0.55, true);
  const result = updateWorkspace(tree, work, true);
  assert.equal(findNode(result, "dwm-work"), work);
  assert.equal(findNode(result, "sidebar"), sidebar);
  assert.equal(findNode(result, "status"), status);
  assert.equal(findNode(result, "dwm-tabs").hidden, true);
  assert.equal(findNode(updateWorkspace(result, work, false), "dwm-tabs").hidden, false);
  assert.equal(findNode(tree, "dwm-tabs").hidden, false);
  assert.equal(work.children[0].radius, 10);
});
