// Touch brick: no pinch zoom, no double-tap zoom, no text selection or callouts.
export function lockTouch() {
  for (const ev of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
  document.addEventListener("touchmove", e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  let last = 0;
  document.addEventListener("touchend", e => { const n = Date.now(); if (n - last < 300) e.preventDefault(); last = n; }, { passive: false });
  document.addEventListener("dblclick", e => e.preventDefault());
  document.addEventListener("selectstart", e => e.preventDefault());
  document.addEventListener("contextmenu", e => { if (e.target.closest("button,a,.card")) e.preventDefault(); });
}
