// Explicit table marks: ✓ done, ⚠ review, — ignore, ★ core app, clear.
// Reachable from the right-click menu on a table and from the mark buttons on
// the focus chip; the d / r / s / c / u keys call the same functions.

import { openNoteEditor } from "./notes";
import { applyFocus, hooks, setAuditMark, toggleCore } from "./render";
import { state } from "./state";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export type MarkAction = "done" | "warn" | "skip" | "core" | "clear" | "note";

/** Table the menu is open for, or null when closed. */
let menuFor: string | null = null;

export const isMarkMenuOpen = () => menuFor !== null;

/** Apply one mark action to `name`. Marking an already-set mark again clears it. */
export function applyMark(name: string, act: MarkAction): void {
  switch (act) {
    case "core":
      return toggleCore(name);
    case "clear":
      return setAuditMark(name, undefined);
    case "note":
      if (state.focusTable !== name) {
        state.focusTable = name;
        state.pathTo = null;
        applyFocus();
      }
      return openNoteEditor();
    default:
      return setAuditMark(name, state.audit[name] === act ? undefined : act);
  }
}

export function closeMarkMenu(): void {
  menuFor = null;
  const m = $("markMenu");
  m.classList.add("hidden");
  m.classList.remove("flex");
}

function openMarkMenu(name: string, clientX: number, clientY: number): void {
  menuFor = name;
  const m = $("markMenu");
  $("markMenuTitle").textContent = name;
  $("mmCoreLbl").textContent = state.core.has(name) ? "Unmark core app" : "Mark as core app";
  const cur = state.audit[name];
  m.querySelectorAll<HTMLButtonElement>("button[data-act]").forEach((b) => {
    const a = b.dataset.act;
    const on = a === "core" ? state.core.has(name) : a === cur;
    b.classList.toggle("font-semibold", on);
    b.classList.toggle("bg-[#eef1fb]", on);
  });
  m.classList.remove("hidden");
  m.classList.add("flex");
  // Position inside the canvas pane, flipped so it never spills off-screen.
  const pane = $("canvasPane").getBoundingClientRect();
  const w = m.offsetWidth,
    h = m.offsetHeight;
  let x = clientX - pane.left,
    y = clientY - pane.top;
  if (x + w > pane.width - 6) x = Math.max(6, x - w);
  if (y + h > pane.height - 6) y = Math.max(6, pane.height - h - 6);
  m.style.left = x + "px";
  m.style.top = y + "px";
}

export function initMarks(): void {
  hooks.contextMenu = openMarkMenu;

  $("markMenu").addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("button[data-act]");
    if (!b || !menuFor) return;
    const name = menuFor;
    closeMarkMenu();
    applyMark(name, b.dataset.act as MarkAction);
  });
  $("markMenu").addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (menuFor && !$("markMenu").contains(e.target as Node)) closeMarkMenu();
    },
    true
  );
  $("svg").addEventListener("wheel", () => menuFor && closeMarkMenu(), { passive: true });

  $("markSeg").addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("button[data-mark]");
    if (!b || !state.focusTable) return;
    applyMark(state.focusTable, b.dataset.mark as MarkAction);
  });
}
