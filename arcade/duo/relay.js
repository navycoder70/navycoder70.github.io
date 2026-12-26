const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function token() {
  return Array.from(
    crypto.getRandomValues(new Uint8Array(16)),
    (x) => alphabet[x % 32],
  ).join("");
}
export function normalize(text) {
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
      if (data.length > 5000 || data.length < 28) throw Error("size");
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
  // The first symbol selects the relay, so both peers always reach the same one.
  const broker = urls[alphabet.indexOf(code[0]) % 2];
  const client = window.mqtt.connect(broker, {
    clean: true,
    keepalive: 25,
    reconnectPeriod: 3000,
    connectTimeout: 8000,
    resubscribe: false,
    queueQoSZero: false,
  });
  let ready = false;
  client.on("connect", () =>
    client.subscribe(secure.topic, { qos: 0 }, (err, granted) => {
      ready = !err && granted?.[0]?.qos === 0;
      onReady(ready);
    }),
  );
  client.on("close", () => {
    ready = false;
    onReady(false);
  });
  client.on("error", () => {
    ready = false;
    onReady(false);
  });
  client.on("message", async (name, data, packet) => {
    if (name !== secure.topic || packet.retain) return;
    try {
      const msg = await secure.open(data);
      if (!Number.isFinite(msg.ts) || Math.abs(Date.now() - msg.ts) > 120000)
        return;
      onMessage(msg);
    } catch {
      /* Ignore foreign or malformed packets. */
    }
  });
  return {
    async send(data) {
      if (!ready) return;
      const packet = await secure.seal({ ...data, ts: Date.now() });
      if (ready)
        client.publish(secure.topic, packet, { qos: 0, retain: false });
    },
    close() {
      ready = false;
      client.end(true);
    },
  };
}
export function makeCode(alt) {
  const s = token();
  return alphabet[(alphabet.indexOf(s[0]) & 30) + (alt ? 1 : 0)] + s.slice(1);
}
