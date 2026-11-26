import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { spaces, agents, focused, theme, run, shared, setShared, setAgentOrder, window } from "herdr";

export default class Navigation extends View {
  render() {
    const t = theme();
    const focus = focused();
    const all = agents();
    const saved = shared("pelado-agents.order") ?? [];
    const order = [...saved.filter(id => all.some(a => a.address === id)),
      ...all.filter(a => !saved.includes(a.address)).map(a => a.address)];
    setAgentOrder(order);
    if (JSON.stringify(saved) !== JSON.stringify(order)) setShared("pelado-agents.order", order);
    const stop = (_e, cx) => cx.stop_propagation();
    const chip = (id, label, active, status, action) => h_flex().id(id)
      .h(28).px(10).gap(6).flex_none().items_center().rounded(6)
      .bg(active ? t.selected : t.chrome).text_color(active ? t.foreground : t.muted)
      .hover(s => s.bg(t.hover)).on_mouse_down("left", stop).on_click(action)
      .when(Boolean(status), el => el.child(div().size(6).rounded(3).bg(t[status] ?? t.dim)))
      .child(div().max_w(220).truncate().child(label));
    const lane = id => h_flex().id(id).h(34).min_w(0).w_full().items_center().gap(4)
      .overflow_x_scrollbar();
    const lights = window()?.platform === "macos" && !window()?.fullscreen;
    return v_flex().size_full().min_w(0).bg(t.chrome).text_size(12)
      .child(lane("dwm-space-strip").pl(lights ? 80 : 10).pr(10)
        .children(spaces().map(s => chip(`space-${s.id}`, `${s.machine ? `${s.machine} / ` : ""}${s.name}`,
          s.active, s.status, () => run("space.select", { id: s.id })))))
      .child(lane("dwm-agent-strip").px(10)
        .child(div().flex_none().px(4).text_color(t.dim).child("Agents"))
        .children(order.map((id, i) => {
          const a = all.find(a => a.address === id);
          return chip(`agent-${id}`, `${i + 1} · ${a.pane_name || a.title || a.program.name}`,
            focus?.terminal === id, a.status, () => run("agent.focus", { terminal: id }));
        }))
        .when(!all.length, el => el.child(div().text_color(t.dim).child("No agents"))));
  }
}
