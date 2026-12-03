// App chrome toggles: hide / show the DBML editor, and browser fullscreen.

import { scheduleMinimap } from "./minimap";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const EDITOR_KEY = "schematic:editorHidden";

export function setEditorHidden(hidden: boolean): void {
  $("app").classList.toggle("no-editor", hidden);
  $("btnEditorLbl").textContent = hidden ? "Show editor" : "Hide editor";
  $("btnEditor").classList.toggle("btn-primary", hidden);
  try {
    localStorage.setItem(EDITOR_KEY, hidden ? "1" : "0");
  } catch {
    /* storage unavailable — the toggle still works for this visit */
  }
  scheduleMinimap();
}

export const toggleEditor = () => setEditorHidden(!$("app").classList.contains("no-editor"));

export function toggleFullscreen(): void {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen?.().catch(() => {});
}

function syncFullscreen(): void {
  const on = !!document.fullscreenElement;
  $("btnFullLbl").textContent = on ? "Exit fullscreen" : "Fullscreen";
  $("fullIcon").setAttribute("d", on ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5");
}

export function initChrome(): void {
  $("btnEditor").onclick = toggleEditor;
  $("btnFull").onclick = toggleFullscreen;
  if (!document.fullscreenEnabled) $("btnFull").style.display = "none";
  document.addEventListener("fullscreenchange", syncFullscreen);
  let hidden = false;
  try {
    hidden = localStorage.getItem(EDITOR_KEY) === "1";
  } catch {
    /* ignore */
  }
  setEditorHidden(hidden);
}
