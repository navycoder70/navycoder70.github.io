import { $, t, tr } from "./common.js";
const names = tr
  ? [
      "Dalga",
      "Spektrum",
      "Parçacık",
      "Halka",
      "Yıldız",
      "Geometri",
      "Yağmur",
      "Osiloskop",
      "Toplar",
      "Tünel",
    ]
  : [
      "Wave",
      "Spectrum",
      "Particles",
      "Radial EQ",
      "Stars",
      "Geometry",
      "Rain",
      "Scope",
      "Bounce",
      "Tunnel",
    ];
const config = JSON.parse(
    localStorage.pulse || '{"gain":1,"speed":1,"light":1,"mode":0}',
  ),
  save = () => (localStorage.pulse = JSON.stringify(config));
names.forEach((n, i) => $("#mode").add(new Option(i + 1 + " / " + n, i)));
$("#mode").value = config.mode;
$("#mode").onchange = () => {
  config.mode = +$("#mode").value;
  save();
};
for (const [k, label, max] of [
  ["gain", t("Sensitivity", "Hassasiyet"), 3],
  ["speed", t("Speed", "Hız"), 3],
  ["light", t("Brightness", "Parlaklık"), 1],
]) {
  const l = document.createElement("label");
  l.textContent = label;
  const input = document.createElement("input");
  Object.assign(input, {
    type: "range",
    min: 0.1,
    max,
    step: 0.1,
    value: config[k],
  });
  input.oninput = () => {
    config[k] = +input.value;
    save();
    $("canvas").style.opacity = config.light;
  };
  l.append(input);
  $("#knobs").append(l);
  input.oninput();
}
let stream,
  an,
  ctx,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
  auto = false,
  phase = 0,
  last = 0,
  switchAt = 0;
const g = $("canvas").getContext("2d"),
  samples = new Uint8Array(128),
  freq = new Uint8Array(64);
$("#next").onclick = () => {
  $("#mode").value = (config.mode + 1) % 10;
  $("#mode").onchange();
  draw();
};
function update() {
  $("#play").textContent = paused ? "▶" : "Ⅱ";
  $("#auto").classList.toggle("active", auto);
  $("#mic").classList.toggle("active", !!stream);
  $("#status").textContent = stream
    ? t("Live input", "Canlı giriş")
    : t("Sample signal", "Örnek sinyal");
}
$("#play").onclick = () => {
  paused = !paused;
  update();
};
$("#auto").onclick = () => {
  auto = !auto;
  switchAt = performance.now();
  update();
};
function stop() {
  stream?.getTracks().forEach((x) => x.stop());
  stream = null;
  ctx?.close();
  ctx = null;
  update();
}
$("#mic").onclick = async () => {
  if (stream) return stop();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    ctx = new AudioContext();
    an = ctx.createAnalyser();
    an.fftSize = 128;
    ctx.createMediaStreamSource(stream).connect(an);
    update();
  } catch {
    stop();
    $("#status").textContent = t(
      "Microphone unavailable",
      "Mikrofon kullanılamıyor",
    );
  }
};
window.addEventListener("pagehide", stop);
function draw() {
  const { sin, cos, PI } = Math,
    u = phase,
    gain = config.gain;
  if (stream) {
    an.getByteTimeDomainData(samples);
    an.getByteFrequencyData(freq);
  }
  const amp = (i) =>
    stream
      ? (samples[i % 128] - 128) / 4
      : sin(u * 3 + i * 0.13) * 10 + cos(i * 0.27 + u) * 4;
  const bin = (i) =>
    Math.min(
      54,
      gain * (stream ? freq[i] / 5 : 9 + Math.abs(26 * sin(i * 0.8 + u))),
    );
  g.fillStyle = "#000";
  g.fillRect(0, 0, 128, 64);
  g.fillStyle = "#b2fff4";
  g.strokeStyle = g.fillStyle;
  for (let i = 0; i < 128; i++) {
    const a = (i * PI) / 12,
      x = (i * 71) % 128,
      y = (i * 37) % 64,
      v = amp(i) * gain,
      p = bin(i % 32);
    switch (config.mode) {
      case 0:
        g.fillRect(i, 32 + Math.round(v), 1, 2);
        break;
      case 1:
        if (i < 32) g.fillRect(4 * i, 64 - p, 3, p);
        break;
      case 2:
        g.fillRect((x + u * 20) % 128, 32 + (sin(a + u) * p) / 2, 2, 2);
        break;
      case 3:
        if (i < 24) {
          g.beginPath();
          g.moveTo(64 + 8 * cos(a), 32 + 8 * sin(a));
          g.lineTo(64 + (9 + p * 0.42) * cos(a), 32 + (9 + p * 0.42) * sin(a));
          g.stroke();
        }
        break;
      case 4: {
        const z = (i * 0.17 + u * 0.25) % 1;
        g.fillRect(64 + (x - 64) * z, 32 + (y - 32) * z, 1, 1);
        break;
      }
      case 5:
        if (i < 12) {
          g.beginPath();
          g.arc(
            64 + 26 * sin(a + u),
            32 + 12 * cos(a + u),
            6 + p / 4,
            0,
            2 * PI,
          );
          g.stroke();
        }
        break;
      case 6:
        g.fillRect(x, (y + u * (10 + (i % 16))) % 64, 1, 1 + p / 7);
        break;
      case 7:
        g.fillRect(64 + v * 2, 32 + amp(i + 14) * gain, 1, 1);
        break;
      case 8:
        if (i < 5) {
          g.beginPath();
          g.arc(
            64 + 42 * sin(u + i),
            32 + 19 * cos(u * 2 + i),
            3 + p / 5,
            0,
            2 * PI,
          );
          g.fill();
        }
        break;
      case 9:
        if (i < 8) {
          const r = (i * 8 + u * 9) % 64;
          g.strokeRect(64 - r, 32 - r / 2, r * 2, r);
        }
        break;
    }
  }
}
function frame(now) {
  if (!paused && !document.hidden && now - last >= 33) {
    phase += (Math.min(80, now - last) * config.speed) / 1000;
    last = now;
    if (auto && now - switchAt >= 8000) {
      switchAt = now;
      $("#next").click();
    }
    draw();
  }
  requestAnimationFrame(frame);
}
update();
draw();
requestAnimationFrame(frame);
