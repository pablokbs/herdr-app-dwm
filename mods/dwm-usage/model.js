const families = [["claude", "Claude"], ["codex", "Codex"], ["grok", "Grok"]];

export function quotas(report) {
  if (report && report.version !== 1) throw new Error("Unsupported usagebar report version");
  return families.flatMap(([family, label]) => {
    const providers = (report?.providers ?? []).filter(p =>
      (p.family ?? p.providerId) === family && !p.sameAccountAs);
    if (!providers.length) return [{ label, status: "no-data", windows: [] }];
    return providers.map(p => ({
      label: providers.length > 1 ? `${label} ${p.profileLabel || p.label}` : label,
      status: p.status,
      detail: [p.source, p.note, p.action].filter(Boolean).join(" · "),
      fetchedAtMs: p.fetchedAtMs,
      windows: (p.status && p.status !== "ok" ? [] : p.windows ?? []).filter(w => family === "grok" ||
        w.windowMinutes === 300 || w.windowMinutes === 10080).slice(0, 2).map(w => ({
        tag: w.tag,
        used: typeof w.usedPercentage === "number" && Number.isFinite(w.usedPercentage)
          ? Math.max(0, Math.min(100, w.usedPercentage)) : null,
        reset: w.resetsAt ? new Date(w.resetsAt * 1000).toLocaleString() : w.resetIn || "—",
      })),
    }));
  });
}
