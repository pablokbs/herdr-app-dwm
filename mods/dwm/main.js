import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { checking, focused, panes, spaces, layout, shared, setShared, run, nextCommand, theme, home, props } from "herdr";
import { reconcile, workspace, findNode, updateWorkspace, shouldExitMonocleOnNavigation } from "./model.js";

const isDwm = name => name === "dwm" || name === "dwm-modern";

export default class Dwm extends View {
  init(_props, cx) {
    this.signature = "";
    this.queued = false;
    if (checking()) return;
    cx.spawn(async cx => {
      for (;;) {
        const command = await nextCommand();
        this.act(command);
        cx.notify();
      }
    });
  }

  context() {
    const focus = focused();
    const list = panes().filter(p => p.tab === focus?.tab);
    const saved = shared(`dwm.tab.${focus?.tab}`) ?? {};
    const order = reconcile(saved.order ?? [], list.filter(p => p.terminal).map(p => p.terminal));
    return { focus, list, state: { mode: "tile", ratio: 0.55, ...saved, order } };
  }

  act(command) {
    const agent = /^focus-agent:(\d+)$/.exec(command);
    if (agent) {
      const address = shared("pelado-agents.order")?.[Number(agent[1]) - 1];
      if (address) run("agent.focus", { terminal: address });
      else run("agent.select", { index: Number(agent[1]) });
      return;
    }
    const { focus, list, state } = this.context();
    if (!focus?.tab) return;
    const selected = state.order.includes(focus.terminal) ? focus.terminal : state.order[0];
    const index = state.order.indexOf(selected);
    if (command === "next" || command === "prev") {
      if (!state.order.length) return;
      if (shouldExitMonocleOnNavigation(state.mode, props()?.exit_monocle_on_navigation)) {
        state.mode = "tile";
      }
      const delta = command === "next" ? 1 : -1;
      state.selected = state.order[(index + delta + state.order.length) % state.order.length];
      run("pane.focus", { terminal: state.selected });
    } else if (command === "master") {
      const target = index > 0 ? index : 1;
      if (target < state.order.length) {
        [state.order[0], state.order[target]] = [state.order[target], state.order[0]];
        state.selected = state.order[0];
        run("pane.focus", { terminal: state.selected });
      }
    } else if (command === "tile" || command === "monocle" || command === "zoom") {
      state.mode = command === "zoom" ? (state.mode === "monocle" ? "tile" : "monocle") : command;
      state.selected = selected;
    } else if (command === "grow" || command === "shrink") {
      state.ratio = Math.max(0.2, Math.min(0.8, state.ratio + (command === "grow" ? 0.05 : -0.05)));
    } else if (command === "new" || command === "new-opencode" || command === "new-claude") {
      const args = command === "new-opencode"
        ? { argv: [`${home()}/.opencode/bin/opencode`] }
        : command === "new-claude" ? { argv: [`${home()}/.local/bin/claude`] }
        // pane.split has no folder argument. Resolve HOME on the target machine.
        : { argv: ["/bin/sh", "-c", 'cd "$HOME" && exec "${SHELL:-/bin/sh}" -l'] };
      const pane = list.find(p => p.terminal === selected) ?? list[0];
      if (pane) run("pane.split", { pane: pane.pane, direction: "right", ...args });
      else run("tab.new", args);
    } else if (command === "close") {
      const pane = list.find(p => p.terminal === selected);
      if (pane) run("pane.close", { pane: pane.pane });
    }
    setShared(`dwm.tab.${focus.tab}`, state);
  }

  sync(cx) {
    const name = shared("layout");
    if (checking() || !isDwm(name)) return;
    const { focus, list, state } = this.context();
    // Mod panes retain their native tab view rather than disappearing.
    const mixed = list.some(p => !p.terminal);
    const selected = state.order.includes(focus?.terminal) ? focus.terminal : state.selected;
    const hideTabs = (spaces().find(s => s.id === focus?.space)?.tabs.length ?? 0) <= 1;
    const signature = JSON.stringify([name, focus?.tab, state, mixed, hideTabs, state.mode === "monocle" ? selected : null]);
    if (signature === this.signature || this.queued) return;
    this.queued = true;
    cx.spawn(async cx => {
      this.queued = false;
      if (shared("layout") !== name) return;
      const tree = layout();
      if (!findNode(tree, "dwm-work") && !findNode(tree, "work-body") && tree?.id !== "dwm-root") return;
      this.signature = signature;
      const work = mixed
        ? { id: "dwm-work", type: "block", content: { tab: "active" } }
        : workspace(state.order, state.mode, selected, state.ratio, name === "dwm-modern");
      run("layout.set", { layout: updateWorkspace(tree, work, hideTabs) });
      if (!mixed && state.order.length) {
        run("pane.focus", { terminal: state.order.includes(selected) ? selected : state.order[0] });
      }
      if (focus?.tab) setShared(`dwm.tab.${focus.tab}`, state);
      cx.notify();
    });
  }

  render(cx) {
    this.sync(cx);
    const t = theme();
    const { list, state } = this.context();
    const button = (label, command) => div().id(`dwm-${command}`).px(8).py(4)
      .hover(s => s.bg(t.hover)).on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click(() => this.act(command)).child(label);
    if (shared("layout") === "dwm-modern") {
      return h_flex().size_full().items_center().gap(4).px(6).bg(t.chrome).text_color(t.foreground).text_size(12)
        .child(button("[]=", "tile")).child(button("[M]", "monocle"));
    }
    return h_flex().size_full().items_center().gap(6).px(shared("layout") === "dwm-modern" ? 12 : 80).bg(t.chrome).text_color(t.foreground).text_size(12)
      .child(button("[]=", "tile")).child(button("[M]", "monocle"))
      .child(button("+ terminal", "new")).child(button("↑ master", "master"))
      .child(button("‹", "prev")).child(button("›", "next"))
      .child(button("− master", "shrink")).child(button("+ master", "grow"))
      .child(`${state.order.length} terminals · ${Math.round(state.ratio * 100)}%`)
      .child(list.some(p => !p.terminal) ? "Native view (mod panes)" : "⌘J/K focus · ⌘⇧Return new");
  }
}
