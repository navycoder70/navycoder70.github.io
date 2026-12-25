import { $, all, t, download } from "./common.js";
import { preset, library, css, frames, timing } from "./motion.js";
let index = 37,
  s = preset(index),
  anim = [],
  playing = !matchMedia("(prefers-reduced-motion: reduce)").matches,
  only = false,
  favorites = JSON.parse(localStorage.motionFav || "[]"),
  visible = true;
const fields = {
  duration: [100, 12000, 10],
  delay: [0, 5000, 10],
  iterations: [0, 50, 1],
  at: [5, 95, 1],
  x: [-180, 180, 1],
  y: [-130, 130, 1],
  rotation: [-720, 720, 1],
  scale: [0.1, 2, 0.01],
  opacity: [0, 1, 0.01],
  flip: [-360, 360, 1],
  direction: ["normal", "reverse", "alternate", "alternate-reverse"],
  origin: ["center", "left", "right", "top", "bottom"],
};
const labels = [
  "ms",
  "Delay",
  "Loop (0=∞)",
  "Frame %",
  "X",
  "Y",
  "Rotate",
  "Scale",
  "Opacity",
  "Flip",
  "Direction",
  "Origin",
];
const subjects = [
  "Penguin",
  "Robot",
  "Cat",
  "Astronaut",
  "Bird",
  "Text",
  "Button",
  "Card",
];
subjects.forEach((name, i) => $("#character").add(new Option(name, i)));
const art = [
  '<ellipse cx="60" cy="62" rx="40" ry="51" fill="#293653"/><ellipse cx="60" cy="73" rx="29" ry="36" fill="#faf8ef"/><path d="M48 51h24L60 64Z" fill="#ff914c"/>',
  '<path d="M60 30V9" stroke="#ffaf62" stroke-width="4"/><circle cx="60" cy="10" r="6" fill="#ffaf62"/><rect x="15" y="23" width="90" height="70" rx="18" fill="#91e3d5"/><path d="M40 68h40" stroke="#283456" stroke-width="5"/>',
  '<path d="M18 10L42 27H78L102 10V70Q100 102 60 102Q18 100 18 70Z" fill="#ef965a"/><path d="M52 62h16l-8 8Z" fill="#502942"/>',
  '<rect x="30" y="57" width="60" height="55" rx="20" fill="#fff"/><circle cx="60" cy="43" r="41" fill="#c3c9fd"/><rect x="26" y="21" width="68" height="45" rx="21" fill="#7de1fd"/><rect x="46" y="89" width="28" height="10" fill="#fa8444"/>',
  '<path d="M10 87Q18 8 60 15Q101 15 110 87Q65 116 10 87" fill="#d7e77d"/><path d="M45 53h30l-15 15Z" fill="#fc7245"/>',
];
function markup() {
  const i = +$("#character").value;
  const shape =
    i < 5
      ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="124">' +
        art[i] +
        '<g class="eyes" fill="#162442"><circle cx="44" cy="45" r="5"/><circle cx="76" cy="45" r="5"/></g></svg>'
      : [
          "MotionLab",
          "<button>Launch</button>",
          '<div style="padding:22px;background:#6b57d9;color:white;border-radius:12px">Studio</div>',
        ][i - 5];
  return '<div class="actor">' + shape + "</div>";
}
function draw() {
  $("#stage").innerHTML = markup();
  $(".actor").style.transformOrigin = s.origin;
  const options = {
    duration: s.duration,
    delay: s.delay,
    iterations: s.iterations || Infinity,
    direction: s.direction,
    easing: timing(s),
    fill: "both",
  };
  anim = [$(".actor").animate(frames(s), options)];
  if (s.name === "Blink" && $(".eyes")) {
    const eye = $(".eyes");
    eye.style.cssText = "transform-box:fill-box;transform-origin:center";
    anim.push(
      eye.animate(
        [
          { transform: "scaleY(1)" },
          { offset: 0.4, transform: "scaleY(1)" },
          { offset: 0.5, transform: "scaleY(.08)" },
          { offset: 0.6, transform: "scaleY(1)" },
          { transform: "scaleY(1)" },
        ],
        options,
      ),
    );
  }
  anim.forEach((a) => {
    a.playbackRate = +$("#speed").value;
    if (!playing || !visible) a.pause();
  });
  $("pre").textContent = css(s);
  $("#name").textContent = s.name;
  const [a, b, c, d] = s.curve;
  $("#path").setAttribute(
    "d",
    "M0 200 C" +
      a * 200 +
      " " +
      (200 - b * 200) +
      " " +
      c * 200 +
      " " +
      (200 - d * 200) +
      " 200 0",
  );
  all("#curve circle").forEach((e, i) => {
    e.setAttribute("cx", s.curve[2 * i] * 200);
    e.setAttribute("cy", 200 - s.curve[2 * i + 1] * 200);
  });
}
function menu() {
  $("#library").replaceChildren();
  let group;
  library.forEach(([cat, name], i) => {
    if (only && !favorites.includes(i)) return;
    if (group !== cat) {
      const g = document.createElement("small");
      g.textContent = cat;
      $("#library").append(g);
      group = cat;
    }
    const b = document.createElement("button");
    b.textContent = name;
    b.className = i === index ? "active" : "";
    b.onclick = () => {
      index = i;
      s = preset(i);
      if (["Text", "Button", "Card"].includes(cat))
        $("#character").value = subjects.indexOf(cat);
      else if (cat === "Character" && +$("#character").value >= 5)
        $("#character").value = 0;
      load();
    };
    $("#library").append(b);
  });
  $("#fav").textContent = favorites.includes(index) ? "★" : "☆";
  $("#saved").classList.toggle("active", only);
  if (!$("#library").children.length)
    $("#library").textContent = t("Star a preset first", "Önce bir favori seç");
}
function load() {
  $("#fields").replaceChildren();
  Object.entries(fields).forEach(([k, values], i) => {
    const select = typeof values[0] === "string",
      el = document.createElement(select ? "select" : "input"),
      l = document.createElement("label");
    l.textContent = labels[i];
    if (select) values.forEach((x) => el.add(new Option(x, x)));
    else
      Object.assign(el, {
        type: "number",
        min: values[0],
        max: values[1],
        step: values[2],
        required: true,
      });
    el.value = s[k];
    el.oninput = () => {
      if (el.checkValidity()) {
        s[k] = select ? el.value : +el.value;
        draw();
      }
    };
    l.append(el);
    $("#fields").append(l);
  });
  menu();
  draw();
}
$("#fav").onclick = () => {
  favorites = favorites.includes(index)
    ? favorites.filter((i) => i !== index)
    : [...favorites, index];
  localStorage.motionFav = JSON.stringify(favorites);
  menu();
};
$("#saved").onclick = () => {
  only = !only;
  menu();
};
$("#ease").onchange = () => {
  s.curve = [
    [0.42, 0, 0.58, 1],
    [0, 0, 1, 1],
    [0.42, 0, 1, 1],
    [0, 0, 0.58, 1],
    [0.2, -0.2, 0.8, 1.2],
  ][$("#ease").selectedIndex];
  draw();
};
all("#curve circle").forEach((el, i) => {
  el.onpointerdown = (e) => el.setPointerCapture(e.pointerId);
  el.onpointermove = (e) => {
    if (!el.hasPointerCapture(e.pointerId)) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      $("#curve").getScreenCTM().inverse(),
    );
    s.curve = [...s.curve];
    s.curve[i * 2] =
      Math.round(Math.max(0, Math.min(1, p.x / 200)) * 100) / 100;
    s.curve[i * 2 + 1] =
      Math.round(Math.max(-0.2, Math.min(1.2, 1 - p.y / 200)) * 100) / 100;
    draw();
  };
});
function pause() {
  anim.forEach((a) => (playing && visible ? a.play() : a.pause()));
}
$("#play").onclick = () => {
  playing = !playing;
  pause();
};
$("#restart").onclick = () => {
  playing = true;
  draw();
};
$("#reverse").onclick = () => {
  playing = true;
  anim.forEach((a) => a.reverse());
};
$("#speed").onchange = () =>
  anim.forEach((a) => a.updatePlaybackRate(+$("#speed").value));
$("#character").onchange = draw;
function seek(ms) {
  playing = false;
  pause();
  anim.forEach((a) => (a.currentTime = Math.max(0, ms)));
}
$("#time").oninput = () =>
  seek(s.delay + (s.duration * $("#time").value) / 1000);
$("#next").onclick = () => seek(anim[0].currentTime + 1000 / 60);
$("#prev").onclick = () => seek(anim[0].currentTime - 1000 / 60);
document.onkeydown = (e) => {
  if (e.target !== document.body) return;
  const cmd = { " ": "play", ArrowRight: "next", ArrowLeft: "prev" }[e.key];
  if (cmd) {
    e.preventDefault();
    $("#" + cmd).click();
  }
};
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    $("[role=status]").textContent = t("Copied", "Kopyalandı");
  } catch {
    $("[role=status]").textContent = text;
  }
}
$("#copy").onclick = () => copy(css(s));
$("#markup").onclick = () => copy(markup());
$("#export").onclick = () =>
  download(
    "motion.html",
    '<!doctype html><meta charset="utf-8"><style>body{display:grid;min-height:100vh;place-items:center}' +
      css(s) +
      "</style>" +
      markup(),
  );
$("#keyframes").onclick = () =>
  download("frames.css", css(s).split(".actor")[0]);
$("#share").onclick = () => {
  location.hash = encodeURIComponent(
    JSON.stringify([index, s, $("#character").value]),
  );
  copy(location.href);
};
try {
  const [i, c, h] = JSON.parse(decodeURIComponent(location.hash.slice(1)));
  if (
    Number.isInteger(i) &&
    library[i] &&
    subjects[h] &&
    Object.entries(fields).every(([k, v]) =>
      typeof v[0] === "string"
        ? v.includes(c[k])
        : Number.isFinite(c[k]) && c[k] >= v[0] && c[k] <= v[1],
    ) &&
    Array.isArray(c.curve) &&
    c.curve.length === 4 &&
    c.curve.every(
      (v, j) =>
        Number.isFinite(v) && v >= (j % 2 ? -0.2 : 0) && v <= (j % 2 ? 1.2 : 1),
    )
  ) {
    index = i;
    s = preset(i);
    for (const key of Object.keys(fields)) s[key] = c[key];
    s.curve = c.curve;
    $("#character").value = h;
  }
} catch {}
load();
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  pause();
}).observe($("#stage"));
setInterval(() => {
  if (visible && playing && !document.hidden)
    $("#time").value =
      1000 * (anim[0].effect.getComputedTiming().progress || 0);
}, 60);
