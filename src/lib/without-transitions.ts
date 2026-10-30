// A theme or accent flip repaints every colour at once. Without this, the
// controls with a colour transition fade into the new set while the rest
// snaps, and the switch smears. The new colours commit while transitions are
// off; they come back after that frame is painted.
export function withoutTransitions(change: () => void) {
  const style = document.createElement("style");
  style.append(document.createTextNode("*,*::before,*::after{transition:none !important}"));
  document.head.append(style);

  change();

  void document.body.offsetHeight;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => style.remove());
  });
}
