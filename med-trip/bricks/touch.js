// Touch brick: no pinch zoom, no double-tap zoom, no text selection or callouts.
// Double-tap zoom is turned off with CSS (touch-action: manipulation) and the viewport tag,
// never by cancelling touchend, because that also cancels quick taps and taps after a swipe.
export function lockTouch() {
  for (const ev of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
  document.addEventListener("touchmove", e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener("dblclick", e => e.preventDefault());
  document.addEventListener("selectstart", e => e.preventDefault());
  document.addEventListener("contextmenu", e => { if (e.target.closest("button,a,.card")) e.preventDefault(); });
}
