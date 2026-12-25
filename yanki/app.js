import { $, t, tr, download } from "./common.js";
import { classify } from "./infer.js";
const [model, retail, docs] = await Promise.all(
  ["intent.json", "retail.json", "knowledge.json"].map(async file => {
    const response = await fetch(file);
    if (!response.ok) throw new Error(file);
    return response.json();
  })
).catch(error => {
  $("[role=status]").textContent = t("Could not load data. Refresh to retry.", "Veriler y?klenemedi. Sayfay? yenileyin.");
  throw error;
});
const local =
    new URLSearchParams(location.search).has("server") &&
    ["localhost", "127.0.0.1"].includes(location.hostname);
const extra = document.createElement("div");
extra.innerHTML =
  "<label>" +
  t("Mic · waveform and Whisper", "Mikrofon · dalga ve Whisper") +
  '<select id="device"><option value="">Default</option></select></label><label>' +
  t("Hands-free until Stop", "Durdurana kadar eller serbest") +
  '<input type="checkbox" id="hands"></label>';
$("#server").before(extra);
const lang = t("en-US", "tr-TR"),
  speech = window.speechSynthesis,
  Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
let history = JSON.parse(localStorage.yankiHistory || "[]"),
  socket,
  rec,
  stream,
  ctx,
  audio,
  serial = 0,
  start,
  stats = {},
  out,
  recorder;
const state = (s) => ($("[role=status]").textContent = s),
  idle = () => state(t("Ready", "Hazır"));
function metric(k, v) {
  stats[k] = v;
  $("#stats").textContent = Object.entries(stats)
    .map(([k, v]) => k + "  " + v)
    .join("\n");
}
const now = () => performance.now(),
  ms = (x) => Math.round(now() - x) + " ms";
const read = (k) => JSON.parse(localStorage[k] || "[]");
function line(text) {
  let p = document.createElement("p");
  p.textContent = text;
  $("#log").append(p);
  p.scrollIntoView({ block: "nearest" });
  return p;
}
function persist() {
  if ($("#remember").checked)
    localStorage.yankiHistory = JSON.stringify(history.slice(-40));
}
$("#remember").checked = !!localStorage.yankiHistory;
$("#remember").onchange = () => {
  if (!$("#remember").checked) localStorage.removeItem("yankiHistory");
  else persist();
};
history.forEach(line);
$("#mode").textContent = local
  ? "FastAPI / WebSocket"
  : t(
      "On-device intent model · sample data · no LLM",
      "Yerel niyet modeli · örnek veri · LLM yok",
    );
if (local)
  $("#server").innerHTML =
    '<label>ElevenLabs<input id="eleven" type="checkbox"></label><label>Whisper<input id="whisper" type="checkbox"></label>';
function cleanup() {
  stream?.getTracks().forEach((x) => x.stop());
  stream = null;
  ctx?.close();
  ctx = null;
}
function stop() {
  serial++;
  rec?.abort();
  rec = null;
  if (recorder?.state === "recording") recorder.stop();
  cleanup();
  speech?.cancel();
  audio?.pause();
  socket?.close();
  socket = null;
  idle();
}
$("#stop").onclick = () => {
  $("#hands").checked = false;
  stop();
};
window.addEventListener("pagehide", stop);
function ready(n) {
  if (n !== serial) return;
  idle();
  if ($("#hands").checked)
    setTimeout(() => {
      if (serial === n && $("#hands").checked) $("#mic").click();
    }, 500);
}
$("#pause").onclick = () =>
  audio && !audio.ended
    ? audio.paused
      ? audio.play()
      : audio.pause()
    : speech?.paused
      ? speech.resume()
      : speech?.pause();
$("#new").onclick = () => {
  stop();
  history = [];
  $("#log").replaceChildren();
  persist();
};
$("#clear").onclick = () => {
  if (
    confirm(
      t(
        "Delete local messages, notes and tasks?",
        "Mesajlar, notlar ve görevler silinsin mi?",
      ),
    )
  ) {
    $("#new").click();
    for (const k of ["yankiHistory", "yankiNotes", "yankiTasks"])
      localStorage.removeItem(k);
  }
};
$("#save").onclick = () => download("Yanki.txt", history.join("\n"));
$("#summary").onclick = () =>
  line(
    t("Recent topics · ", "Son konular · ") +
      history
        .filter((_, i) => i % 2 === 0)
        .slice(-4)
        .map((x) => x.slice(0, 65))
        .join(" / "),
  );
function voices() {
  const el = $("#speaker");
  el.replaceChildren(new Option(t("Default", "Varsayılan"), ""));
  speech?.getVoices().forEach((v) => el.add(new Option(v.name, v.voiceURI)));
}
voices();
if (speech) speech.onvoiceschanged = voices;
async function speak(text, n) {
  if (!$("#read").checked) return ready(n);
  const at = now();
  state(t("Speaking", "Konuşuyor"));
  if ($("#eleven")?.checked) {
    const r = await fetch("/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!r.ok) throw Error("ElevenLabs");
    const url = URL.createObjectURL(await r.blob());
    if (n !== serial) {
      URL.revokeObjectURL(url);
      return;
    }
    audio = new Audio(url);
    audio.playbackRate = +$("#rate").value;
    audio.onended = () => {
      URL.revokeObjectURL(url);
      idle();
    };
    await audio.play();
    metric("TTS", ms(at));
    return;
  }
  if (!speech)
    return state(t("Speech unavailable", "Seslendirme kullanılamıyor"));
  audio = null;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = +$("#rate").value;
  u.voice =
    speech.getVoices().find((v) => v.voiceURI === $("#speaker").value) || null;
  u.onstart = () => metric("TTS", ms(at));
  u.onend = () => {
    ready(n);
  };
  u.onerror = () => {
    if (n === serial) state(t("Speech error", "Ses hatası"));
  };
  speech.speak(u);
}
function tool(text) {
  let q = text.toLocaleLowerCase(lang),
    m = q.match(/^(?:calc )?(-?[\d.]{1,12})\s*([+*/-])\s*(-?[\d.]{1,12})$/);
  if (m) {
    let a = +m[1],
      b = +m[3],
      v = { "+": a + b, "-": a - b, "/": a / b, "*": a * b }[m[2]];
    return Number.isFinite(v)
      ? String(v)
      : t("Invalid calculation", "Geçersiz işlem");
  }
  if (/^(not|görev|note|task):/.test(q)) {
    const k = /^(not|note):/.test(q) ? "yankiNotes" : "yankiTasks";
    if (!confirm(t("Save locally? ", "Yerelde kaydet? ") + text))
      return t("Cancelled", "İptal edildi");
    localStorage[k] = JSON.stringify([...read(k), text].slice(-100));
    return t("Saved", "Kaydedildi");
  }
  if (/^(notes|tasks|notlar|görevler)$/.test(q))
    return read(/not/.test(q) ? "yankiNotes" : "yankiTasks").join(" · ") || "—";
  if (/saat|time|date|tarih/.test(q)) return new Date().toLocaleString(lang);
  const label = classify(text, model);
  if (label) {
    metric(t("Intent", "Niyet"), label);
    if (label === "sales")
      return (
        t(
          "Mercek sample · weeks 41–52. ",
          "Mercek örneği · 41–52. haftalar. ",
        ) +
        retail.sales
          .map(
            ([city, cap, change]) =>
              city +
              t(" capacity ", " kapasite ") +
              cap +
              t(" sales ", " satış ") +
              change,
          )
          .join(". ")
      );
    if (label === "forecast")
      return (
        t(
          "Pusula sample · Ankara Denim July estimate ",
          "Pusula örneği · Ankara Denim temmuz tahmini ",
        ) + retail.forecast
      );
    return t("Sample · ", "Örnek · ") + docs[label === "returns" ? 0 : 1];
  }
  return null;
}
function send(text) {
  if (!text.trim()) return;
  if (socket?.busy || stream) stop();
  speech?.cancel();
  audio?.pause();
  const n = ++serial;
  start = now();
  stats = {};
  state(t("Processing", "İşleniyor"));
  line(text);
  out = line("…");
  const answer = tool(text);
  function finish(str) {
    if (n !== serial) return;
    out.textContent = str;
    history.push(text, str);
    persist();
    metric(t("Response", "Yanıt"), ms(start));
    speak(str, n).catch(() =>
      state(t("Voice unavailable", "Ses servisi kullanılamıyor")),
    );
  }
  if (/^weather$|^hava durumu$/i.test(text.trim())) {
    if (
      !confirm(
        t(
          "Request current Ankara temperature from Open-Meteo?",
          "Open-Meteo’dan Ankara sıcaklığı alınsın mı?",
        ),
      )
    )
      return finish(t("Cancelled", "İptal edildi"));
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=39.93&longitude=32.86&current=temperature_2m",
      { signal: AbortSignal.timeout(8000) },
    )
      .then((r) => r.json())
      .then((d) =>
        finish("Open-Meteo · Ankara " + d.current.temperature_2m + " °C"),
      )
      .catch(() => finish(t("Weather unavailable", "Hava durumu alınamadı")));
    return;
  }
  if (answer !== null || !local) {
    metric(t("Local tool", "Yerel araç"), ms(start));
    finish(
      answer ??
        t(
          "Try sales, delivery, time, 12 * 5 or note: …",
          "Satış, kargo, saat, 12 * 5 veya not: … dene.",
        ),
    );
    return;
  }
  if (!socket || socket.readyState > 1)
    socket = new WebSocket(
      (location.protocol === "https:" ? "wss://" : "ws://") +
        location.host +
        "/chat",
    );
  const ws = socket;
  ws.busy = true;
  let str = "";
  ws.onmessage = (e) => {
    if (n !== serial) return;
    const r = JSON.parse(e.data);
    if (r.delta) {
      if (!str) metric("TTFT", ms(start));
      str += r.delta;
      out.textContent = str;
    }
    if (r.error || r.done) {
      ws.busy = false;
      if (r.ms) metric("Server", r.ms + " ms");
      if (r.estimate_usd != null) metric("LLM USD", r.estimate_usd);
      if (r.usage?.prompt_tokens)
        metric(
          "Tokens",
          r.usage.prompt_tokens + " / " + r.usage.completion_tokens,
        );
      finish(r.error || str);
    }
  };
  ws.onclose = () => {
    if (ws.busy && n === serial) {
      out.textContent = t(
        "Connection failed. Retry.",
        "Bağlantı kurulamadı. Tekrar dene.",
      );
      idle();
    }
  };
  const run = () => ws.send(JSON.stringify({ text }));
  if (ws.readyState === 1) run();
  else ws.onopen = run;
}
$("#prompt").placeholder = t("Type a message…", "Mesaj yaz…");
$("form").onsubmit = (e) => {
  e.preventDefault();
  send($("#prompt").value);
  $("#prompt").value = "";
};
for (const q of [
  t("Sales", "Satışlar"),
  t("Delivery", "Kargo"),
  t("July forecast", "Temmuz tahmini"),
  t("Time", "Saat"),
  "24 * 8",
  t("Notes", "Notlar"),
  t("Tasks", "Görevler"),
  t("Weather", "Hava durumu"),
]) {
  let b = document.createElement("button");
  b.textContent = q;
  b.onclick = () => send(q);
  $("#examples").append(b);
}
function wave() {
  const c = $("canvas"),
    g = c.getContext("2d"),
    an = ctx.createAnalyser();
  an.fftSize = 512;
  ctx.createMediaStreamSource(stream).connect(an);
  const values = new Uint8Array(an.fftSize),
    source = stream;
  function frame() {
    if (stream !== source) return;
    an.getByteTimeDomainData(values);
    g.clearRect(0, 0, c.width, c.height);
    g.beginPath();
    values.forEach((v, i) => g.lineTo((i * 650) / 512, 57 + (v - 128) * 1.4));
    g.strokeStyle = "#53bbec";
    g.lineWidth = 4;
    g.stroke();
    requestAnimationFrame(frame);
  }
  frame();
}
$("#mic").onclick = async () => {
  if (rec) {
    rec.stop();
    return;
  }
  if (recorder?.state === "recording") {
    recorder.stop();
    return;
  }
  stop();
  const n = serial;
  try {
    if (!Speech && !$("#whisper")?.checked) throw Error();
    state(t("Allow microphone access", "Mikrofon izni bekleniyor"));
    const s = await navigator.mediaDevices.getUserMedia({
      audio: $("#device").value
        ? { deviceId: { exact: $("#device").value } }
        : true,
    });
    if (n !== serial) {
      s.getTracks().forEach((x) => x.stop());
      return;
    }
    stream = s;
    navigator.mediaDevices
      .enumerateDevices()
      .then((devices) => {
        const el = $("#device"),
          old = el.value;
        el.replaceChildren(new Option("Default", ""));
        devices
          .filter((d) => d.kind === "audioinput")
          .forEach((d) => el.add(new Option(d.label || "Mic", d.deviceId)));
        el.value = old;
      })
      .catch(() => {});
    ctx = new AudioContext();
    wave();
    state(t("Listening · tap to finish", "Dinleniyor · bitirmek için dokun"));
    const at = now();
    if ($("#whisper")?.checked) {
      recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      recorder.ondataavailable = async (e) => {
        cleanup();
        if (n !== serial) return;
        state("Whisper…");
        try {
          const r = await fetch("/transcribe", {
            method: "POST",
            body: e.data,
          });
          if (!r.ok) throw Error();
          const d = await r.json();
          if (n === serial) send(d.text);
        } catch {
          state("Whisper unavailable");
        }
      };
      recorder.start();
      return;
    }
    rec = new Speech();
    rec.lang = lang;
    rec.interimResults = true;
    rec.onresult = (e) => {
      if (n !== serial) return;
      $("#prompt").value = e.results[0][0].transcript;
      if (e.results[0].isFinal) {
        const text = $("#prompt").value;
        $("#prompt").value = "";
        cleanup();
        send(text);
        metric("STT + speech", ms(at));
      }
    };
    const instance = rec;
    rec.onend = () => {
      if (n === serial) {
        cleanup();
        idle();
      }
      if (rec === instance) rec = null;
    };
    rec.onerror = () => {
      if (n !== serial) return;
      serial++;
      cleanup();
      state(t("Speech failed", "Ses tanıma hatası"));
    };
    rec.start();
  } catch {
    cleanup();
    state(
      t(
        "Use text or allow microphone in a supported browser.",
        "Metin kullan veya desteklenen tarayıcıda mikrofon izni ver.",
      ),
    );
  }
};
idle();
$("#prompt").disabled = false;
$("form button").disabled = false;
