// (Same as mods/my-98/names.js.) Names from where things are: a pane's live folder, and an agent's task
// summary (the terminal title its program sets).

import { home } from "herdr";

/** The last part of a folder: "herdr-app"; your home folder is "home". */
export function folderName(cwd) {
  if (!cwd) return null;
  const h = home();
  if (h && cwd.replace(/[\\/]+$/, "") === h.replace(/[\\/]+$/, "")) return "home";
  return cwd.split(/[\\/]/).filter(Boolean).pop() ?? null;
}

/** What the agent says it's doing, from its terminal title; null when the title says nothing new. */
export function taskSummary(title, program) {
  // Drop a leading status glyph (spinners, ✳) and a "[ ! ] " marker.
  const t = String(title ?? "").replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}~/]+/u, "").replace(/^\[ [!.] \] /, "").trim();
  if (!t) return null;
  const low = t.toLowerCase();
  if (low === program?.name?.toLowerCase() || low === program?.key) return null;
  if (/^[~/]|^[A-Za-z]:\\/.test(t) || t.includes("@")) return null; // a path or user@host
  return t;
}
