export const library = [
  ["Fade", "Mist", 0, 0, 0, 1, 0.1],
  ["Fade", "Ember", 0, -8, 4, 0.8, 0.2],
  ["Fade", "Dawn", 0, 22, 0, 0.9, 0],
  ["Slide", "East", 70, 0, 0, 1, 1],
  ["Slide", "Rise", 0, -70, 0, 1, 1],
  ["Slide", "Diagonal", -52, 42, 0, 1, 0.8],
  ["Bounce", "Hop", 0, -65, -8, 1, 1],
  ["Bounce", "Rubber", 0, 25, 0, 0.7, 1],
  ["Bounce", "Leap", 50, -50, 25, 1.1, 1],
  ["Rotate", "Pinwheel", 0, 0, 360, 1, 1],
  ["Rotate", "Swing", -10, 0, -28, 1, 1],
  ["Rotate", "Orbit", 24, 24, 180, 0.9, 1],
  ["Scale", "Bloom", 0, 0, 0, 1.5, 1],
  ["Scale", "Seed", 0, 0, 0, 0.35, 1],
  ["Scale", "Magnify", -22, 18, -8, 1.2, 1],
  ["Flip", "Coin", 0, 0, 0, 1, 1, 180],
  ["Flip", "Card", 30, 0, 5, 1, 1, 120],
  ["Flip", "Glint", 0, -15, 0, 1, 0.7, 75],
  ["Shake", "Alarm", 10, 0, 7, 1, 1],
  ["Shake", "Jitter", -7, 4, 2, 1.1, 1],
  ["Shake", "Tremor", 0, 7, -6, 0.97, 1],
  ["Pulse", "Heart", 0, 0, 0, 1.16, 1],
  ["Pulse", "Beacon", 0, 0, 0, 1.3, 0.27],
  ["Pulse", "Echo", 0, 0, 0, 0.86, 0.62],
  ["Hover", "Lift", 0, -15, 0, 1.08, 1],
  ["Hover", "Tilt", 0, -8, 10, 1.12, 1],
  ["Loading", "Spinner", 0, 0, 270, 0.7, 0.6],
  ["Loading", "Tick", -24, 0, 90, 0.95, 0.5],
  ["Text", "Headline", 0, -12, -4, 1.14, 0.88],
  ["Text", "Whisper", 12, 0, 0, 0.96, 0.35],
  ["Button", "Tap", 0, 6, 0, 0.88, 1],
  ["Button", "Confirm", 4, -9, 6, 1.1, 1],
  ["Card", "Stack", 14, -18, 12, 1, 0.82],
  ["Card", "Deal", -42, -12, -12, 0.94, 1],
  ["Scroll", "Reveal", 0, 45, 0, 0.9, 0],
  ["Scroll", "Parallax", 0, -55, 0, 1.14, 0.8],
  ["Character", "Walk", 30, -7, 8, 1, 1],
  ["Character", "Jump", 0, -80, 12, 1.1, 1],
  ["Character", "Sleep", 0, 6, -12, 0.95, 0.65],
  ["Character", "Wave", 6, -4, 21, 1, 1],
  ["Character", "Blink", 0, 0, 0, 1, 1],
  ["Character", "Float", 4, -28, -6, 1, 1],
];
export const base = {
  duration: 1600,
  delay: 0,
  iterations: 0,
  direction: "normal",
  origin: "center",
  curve: [0.42, 0, 0.58, 1],
  speed: 1,
};
export function preset(i) {
  const [category, name, x, y, rotation, scale, opacity, flip = 0] = library[i];
  return {
    ...base,
    category,
    name,
    x,
    y,
    rotation,
    scale,
    opacity,
    flip,
    at: 50,
  };
}
export function frames(s) {
  const value = (factor, offset) => ({
    offset,
    transform:
      "perspective(600px) translate(" +
      s.x * factor +
      "px," +
      s.y * factor +
      "px) rotate(" +
      s.rotation * factor +
      "deg) rotateY(" +
      s.flip * factor +
      "deg) scale(" +
      (1 + (s.scale - 1) * Math.abs(factor)) +
      ")",
    opacity: 1 - (1 - s.opacity) * Math.abs(factor),
  });
  const at = s.at / 100;
  if (s.category === "Shake")
    return [
      value(0, 0),
      value(-1, at / 2),
      value(1, at),
      value(-0.7, (1 + at) / 2),
      value(0, 1),
    ];
  if (s.category === "Bounce" || s.name === "Walk")
    return [
      value(0, 0),
      value(1, at),
      value(0, at + 0.45 * (1 - at)),
      value(0.3, at + 0.7 * (1 - at)),
      value(0, 1),
    ];
  return [value(0, 0), value(1, at), value(0, 1)];
}
export const timing = (s) => "cubic-bezier(" + s.curve.join(", ") + ")";
export function css(s) {
  const k = frames(s)
    .map(
      (f) =>
        "  " +
        Number((100 * f.offset).toFixed(3)) +
        "% { transform: " +
        f.transform +
        "; opacity: " +
        f.opacity +
        "; }",
    )
    .join("\n");
  const anim =
    s.duration +
    "ms " +
    timing(s) +
    " " +
    s.delay +
    "ms " +
    (s.iterations || "infinite") +
    " " +
    s.direction +
    " both";
  return (
    "@keyframes motion {\n" +
    k +
    "\n}\n.actor {display:inline-block;transform-origin:" +
    s.origin +
    ";animation:motion " +
    anim +
    ";}" +
    (s.name === "Blink"
      ? "\n@keyframes wink {0%,40%,60%,100%{transform:scaleY(1)}50%{transform:scaleY(.08)}}\n.eyes{transform-box:fill-box;transform-origin:center;animation:wink " +
        anim +
        ";}"
      : "") +
    "\n@media(prefers-reduced-motion:reduce){.actor,.eyes{animation:none!important}}"
  );
}
