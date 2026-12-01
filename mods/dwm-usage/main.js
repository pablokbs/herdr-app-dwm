import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { checking, exec, home, appHome, theme, spaces, agents, run, window } from "herdr";
import { quotas } from "./model.js";

export default class UsageStatus extends View {
  init(_props, cx) {
    this.rows = quotas(null);
    this.busy = false;
    this.error = "";
    if (checking()) return;
    this.refresh(cx);
    cx.timer.every(60000, cx => {
      if (window()?.visible) this.refresh(cx);
    });
  }

  refresh(cx) {
    if (this.busy) return;
    this.busy = true;
    cx.spawn(async cx => {
      try {
        const result = await exec("/usr/bin/env", [
          `HERDR_PLUGIN_CONFIG_DIR=${home()}/.config/agent-usage-dwm`,
          "USAGEBAR_DISABLE_BROWSER_COOKIES=1", "USAGEBAR_ENABLE_GROK_RPC=0",
          "python3", `${appHome()}/mods/dwm-usage/collect.py`,
        ], { timeout: 120000 });
        if (result.code !== 0) throw new Error("usagebar no pudo consultar las cuotas");
        this.rows = quotas(JSON.parse(result.stdout));
        this.error = "";
      } catch (error) {
        this.error = String(error);
        // Failed refreshes must not present old readings as current.
        this.rows = quotas(null);
      } finally {
        this.busy = false;
        cx.notify();
      }
    });
  }

  render() {
    const t = theme();
    const space = spaces().find(s => s.active);
    const rows = this.rows ?? quotas(null);
    const needs = agents().filter(a => a.status === "blocked").length;
    const meter = (w, id) => {
      const color = w.used === null ? t.dim : w.used >= 95 ? t.ansi1 : w.used >= 80 ? t.ansi3 : t.accent;
      return h_flex().id(id).gap(4).items_center()
        .tooltip(`Uso consumido · Reinicio: ${w.reset}`)
        .child(w.tag)
        .child(div().w(36).h(4).rounded(2).bg(t.border)
          .child(div().w(36 * (w.used ?? 0) / 100).h(4).rounded(2).bg(color)))
        .child(div().text_color(color).child(w.used === null ? "—" : `${Math.round(w.used)}%`));
    };
    return h_flex().size_full().px(12).gap(12).items_center().bg(t.chrome).text_size(11).text_color(t.muted)
      .child(div().child(`${space?.machine ?? "This computer"} · ${agents().length} agents`))
      .when(Boolean(space?.branch), el => el.child(div().child(space.branch)))
      .when(needs > 0, el => el.child(div().text_color(t.blocked).child(`${needs} needs you`)))
      .child(div().flex_1())
      .children(rows.map((row, i) => h_flex().id(`quota-${i}`).gap(6).items_center()
        .tooltip(this.error || [row.detail, `Estado: ${row.status}`,
          row.fetchedAtMs ? `Lectura: ${new Date(row.fetchedAtMs).toLocaleString()}` : "Sin lectura",
          "Cuotas de esta computadora · clic para actualizar"].filter(Boolean).join("\n"))
        .on_click((_e, cx) => this.refresh(cx))
        .child(div().text_color(t.foreground).child(row.label))
        .when(row.status === "stale", el => el.child("⚠"))
        .children(row.windows.length ? row.windows.map((w, j) => meter(w, `meter-${i}-${j}`)) : [div().child("—")])))
      .child(div().flex_1())
      .child(div().id("commands").on_click(() => run("app.palette")).child("Commands"));
  }
}
