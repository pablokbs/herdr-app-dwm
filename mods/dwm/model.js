export function reconcile(order, ids) {
  const live = new Set(ids);
  const kept = [...new Set(order)].filter(id => live.has(id));
  return [...ids.filter(id => !kept.includes(id)), ...kept];
}

export function shouldExitMonocleOnNavigation(mode, enabled) {
  return mode === "monocle" && enabled === true;
}

export function findNode(tree, id) {
  if (tree?.id === id) return tree;
  for (const child of tree?.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

export function updateWorkspace(tree, work, hideTabs) {
  // Herdr can remove terminal blocks when their terminals disappear. Restore
  // the workspace slot without replacing the surrounding personal layout.
  if (!findNode(tree, "dwm-work")) {
    const container = findNode(tree, "work-body") ?? (tree.id === "dwm-root" ? tree : null);
    if (container) {
      const restore = node => node === container
        ? { ...node, children: [...(node.children ?? []), work] }
        : node.children ? { ...node, children: node.children.map(restore) } : node;
      tree = restore(tree);
    }
  }
  if (tree.id === "dwm-work") return work;
  if (tree.id === "dwm-tabs") return { ...tree, hidden: hideTabs };
  return tree.children
    ? { ...tree, children: tree.children.map(child => updateWorkspace(child, work, hideTabs)) }
    : tree;
}

export function workspace(order, mode, selected, ratio, modern = false) {
  const leaf = id => ({
    id: `dwm-terminal-${id}`, type: "block", content: { terminal: id },
    border: { width: 1, color: "border" },
    focus: { border: { width: 2, color: "accent" } },
    ...(modern ? { radius: 10, background: "background" } : {}),
  });
  if (!order.length) return { id: "dwm-work", type: "block", content: { tab: "active" } };
  if (mode === "monocle") return {
    id: "dwm-work", type: "stack",
    active: `dwm-terminal-${order.includes(selected) ? selected : order[0]}`,
    children: order.map(leaf),
  };
  if (order.length === 1) return { ...leaf(order[0]), id: "dwm-work" };
  return {
    id: "dwm-work", type: "row", gap: modern ? 8 : 4,
    children: [
      { ...leaf(order[0]), size: { weight: ratio } },
      { id: "dwm-stack", type: "column", size: { weight: 1 - ratio }, gap: modern ? 8 : 4,
        children: order.slice(1).map(leaf) },
    ],
  };
}
