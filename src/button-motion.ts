import "./button-motion.css";

const motion = matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)");
const events = new AbortController();
const options = { signal: events.signal, passive: true };

function buttonAt(event: Event) {
  return event.target instanceof Element
    ? event.target.closest<HTMLElement>(":is(.button, .header-download):not(:disabled, .is-unavailable)")
    : null;
}

// Keep the original bounds so the projected corners don't change the tilt.
let tilt: { button: HTMLElement; rect: DOMRect } | undefined;

function resetTilt() {
  if (!tilt) return;
  const { button } = tilt;
  button.classList.remove("tilting");
  for (const key of ["--tilt-x", "--tilt-y", "--yaw"]) button.style.removeProperty(key);
  tilt = undefined;
}

function axis(position: number, size: number) {
  return Math.max(-1, Math.min(1, 2 * position / size - 1));
}

document.addEventListener("pointermove", event => {
  if (!motion.matches || event.pointerType !== "mouse") return;
  const button = buttonAt(event);
  if (!button) return resetTilt();
  if (tilt?.button !== button) {
    resetTilt();
    tilt = { button, rect: button.getBoundingClientRect() };
    button.style.setProperty("--yaw", Math.min(11, 1700 / tilt.rect.width) + "deg");
    button.classList.add("tilting");
  }
  const { rect } = tilt;
  button.style.setProperty("--tilt-x", String(axis(event.clientX - rect.left, rect.width)));
  button.style.setProperty("--tilt-y", String(axis(event.clientY - rect.top, rect.height)));
}, options);

document.documentElement.addEventListener("pointerleave", resetTilt, options);
motion.addEventListener("change", resetTilt, options);
for (const name of ["scroll", "resize", "blur", "pointercancel"]) {
  window.addEventListener(name, resetTilt, options);
}

// Keep even a quick tap visible for one full press transition.
let pressed: { button: HTMLElement; start: number } | undefined;
const releases = new WeakMap<HTMLElement, number>();

function release() {
  if (!pressed) return;
  const { button, start } = pressed;
  pressed = undefined;
  releases.set(button, window.setTimeout(() => {
    button.classList.remove("pressed");
    releases.delete(button);
  }, Math.max(0, 90 - (performance.now() - start))));
}

function press(event: PointerEvent | KeyboardEvent) {
  const button = buttonAt(event);
  if (!button) return;
  if (event instanceof KeyboardEvent) {
    if (event.repeat || !(event.key === "Enter" || (event.key === " " && button.matches("button")))) return;
  } else if (event.button !== 0 || !event.isPrimary) return;
  release();
  window.clearTimeout(releases.get(button));
  pressed = { button, start: performance.now() };
  button.classList.add("pressed");
}

document.addEventListener("pointerdown", press, options);
document.addEventListener("keydown", press, options);
for (const name of ["pointerup", "pointercancel", "keyup", "blur"]) {
  window.addEventListener(name, release, options);
}

if (import.meta.hot) import.meta.hot.dispose(() => {
  events.abort();
  resetTilt();
  release();
});
