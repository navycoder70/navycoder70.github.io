const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function token() {
  return Array.from(
    crypto.getRandomValues(new Uint8Array(16)),
    (x) => alphabet[x % 32],
  ).join("");
}
export function normalize(text) {
  const pasted = text.trim().match(/#(?:join|play)=([a-z0-9-]+)$/i);
  if (pasted) text = pasted[1];
  return text.toUpperCase().replace(/[\s-]/g, "");
}
export function isCode(code) {
  return code.length === 16 && [...code].every((x) => alphabet.includes(x));
}
const enc = new TextEncoder(),
  dec = new TextDecoder();
const digest = (text) => crypto.subtle.digest("SHA-256", enc.encode(text));
export async function channel(code) {
  if (!isCode(code)) throw Error("code");
  const topic =
    "mozlu/duo/v1/" +
    Array.from(new Uint8Array(await digest("topic:" + code)), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join("");
  const key = await crypto.subtle.importKey(
    "raw",
    await digest("room:" + code),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
  return {
    topic,
    async seal(data) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const payload = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        enc.encode(JSON.stringify(data)),
      );
      return new Uint8Array([...iv, ...new Uint8Array(payload)]);
    },
    async open(data) {
      if (data.length > 131072 || data.length < 28) throw Error("size");
      return JSON.parse(
        dec.decode(
          await crypto.subtle.decrypt(
            { name: "AES-GCM", iv: data.slice(0, 12) },
            key,
            data.slice(12),
          ),
        ),
      );
    },
  };
}
export async function connect(code, onMessage, onReady) {
  const secure = await channel(code);
  const urls = [
    "wss://broker.emqx.io:8084/mqtt",
    "wss://broker.hivemq.com:8884/mqtt",
  ];
  // Preserve the invite's preferred relay on reconnect. If no peer is heard
  // for six seconds, subscribe to the other relay without changing the code.
  const preferred = alphabet.indexOf(code[0]) % 2;
  const clients = [],
    ready = new Set(),
    received = new Set();
  let closed = false,
    lastPeer = Date.now(),
    online = false,
    ownId = "";
  const update = (client, up) => {
    if (closed) return;
    if (up) ready.add(client);
    else ready.delete(client);
    if (online !== Boolean(ready.size)) {
      online = Boolean(ready.size);
      onReady(online);
    }
  };
  function start(index) {
    const client = window.mqtt.connect(urls[index], {
      clean: true,
      keepalive: 25,
      reconnectPeriod: 3000,
      connectTimeout: 8000,
      resubscribe: false,
      queueQoSZero: false,
    });
    clients.push(client);
    client.on("connect", () =>
      client.subscribe(secure.topic, { qos: 0 }, (err, granted) =>
        update(client, !err && granted?.[0]?.qos === 0),
      ),
    );
    client.on("close", () => update(client, false));
    client.on("error", () => update(client, false));
    client.on("message", async (name, data, packet) => {
      if (closed || name !== secure.topic || packet.retain) return;
      let msg;
      try {
        msg = await secure.open(data);
      } catch {
        return;
      }
      if (
        closed ||
        !msg ||
        !Number.isFinite(msg.ts) ||
        Math.abs(Date.now() - msg.ts) > 120000 ||
        msg.from === ownId
      )
        return;
      if (msg.mid) {
        if (received.has(msg.mid)) return;
        received.add(msg.mid);
        if (received.size > 128)
          received.delete(received.values().next().value);
      }
      lastPeer = Date.now();
      onMessage(msg);
    });
  }
  start(preferred);
  const fallback = setInterval(() => {
    if (!closed && Date.now() - lastPeer >= 6000) {
      clearInterval(fallback);
      start(1 - preferred);
    }
  }, 1000);
  return {
    async send(data) {
      if (!online || closed) return;
      ownId = data.from;
      const bytes = await secure.seal({
        ...data,
        ts: Date.now(),
        mid: token(),
      });
      if (!closed)
        for (const client of ready)
          client.publish(secure.topic, bytes, { qos: 0, retain: false });
    },
    close() {
      closed = true;
      clearInterval(fallback);
      ready.clear();
      for (const client of clients) client.end(true);
    },
  };
}
export function makeCode(alt) {
  const s = token();
  return alphabet[(alphabet.indexOf(s[0]) & 30) + (alt ? 1 : 0)] + s.slice(1);
}
