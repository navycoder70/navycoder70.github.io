const fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto"),
  http = require("node:http");
const dir = path.join(require("node:os").homedir(), ".iki-bilet");
const db = path.join(dir, "journal.json"),
  accounts = path.join(dir, "users.json");
const origin = "http://127.0.0.1:4578";
const hash = (password, salt) =>
  crypto.scryptSync(password, salt, 64, {
    N: 65536,
    maxmem: 128 * 1024 * 1024,
  });
if (process.argv.includes("--init")) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const users = JSON.parse(fs.readFileSync(0, "utf8").replace(/^\uFEFF/, ""));
  if (users.length !== 2 || users[0][0] === users[1][0])
    throw Error("Two distinct users required");
  const rows = users.map(([name, key]) => {
    if (!name || key.length < 6) throw Error("Invalid account");
    const salt = crypto.randomBytes(16).toString("hex");
    return { name, salt, digest: hash(key, salt).toString("hex") };
  });
  fs.writeFileSync(accounts, JSON.stringify(rows), { flag: "wx", mode: 0o600 });
  process.exit(0);
}
const users = JSON.parse(fs.readFileSync(accounts)),
  people = users.map((x) => x.name);
let data = fs.existsSync(db)
  ? JSON.parse(fs.readFileSync(db))
  : { items: [], version: 0 };
const sessions = new Map(),
  fails = [];
const valid = (row) =>
  row &&
  Object.keys(row).length === 8 &&
  ["Film", "Dizi", "Kitap", "Sinema"].includes(row.kind) &&
  ["Tamamlandı", "Planlandı", "Devam ediyor"].includes(row.state) &&
  ["Birlikte", ...people].includes(row.who) &&
  Object.values(row).every((x) => typeof x === "string") &&
  /^[0-5]$/.test(row.score) &&
  /^\d{4}-\d\d-\d\d$/.test(row.date) &&
  !isNaN(Date.parse(row.date)) &&
  new Date(row.date).toISOString().startsWith(row.date) &&
  row.title?.trim() &&
  row.title.length <= 90 &&
  row.info?.length <= 100 &&
  row.note?.length <= 1200;
http
  .createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; img-src data:; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    const reply = (code, value = {}) => {
      res.writeHead(code, { "Content-Type": "application/json" });
      res.end(JSON.stringify(value));
    };
    try {
      if (req.headers.host !== "127.0.0.1:4578") return reply(403);
      if (
        req.method === "GET" &&
        ["/", "/style.css", "/app.js"].includes(req.url)
      ) {
        const file = req.url === "/" ? "index.html" : req.url.slice(1);
        res.setHeader(
          "Content-Type",
          {
            "index.html": "text/html",
            "style.css": "text/css",
            "app.js": "text/javascript",
          }[file] + "; charset=utf-8",
        );
        return res.end(fs.readFileSync(path.join(__dirname, file)));
      }
      if (
        req.url !== "/api" ||
        req.method !== "POST" ||
        req.headers.origin !== origin ||
        req.headers["content-type"] !== "application/json"
      )
        return reply(403);
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 10000) return reply(413);
      }
      const { action, user, password, row, id, version } = JSON.parse(raw);
      const sid = req.headers.cookie?.match(
        /(?:^|; )ticket=([a-f0-9]{64})/i,
      )?.[1];
      const now = Date.now();
      for (const [k, v] of sessions) if (now >= v.expires) sessions.delete(k);
      let name = sessions.get(sid)?.name;
      const cookie = (value, age) =>
        res.setHeader(
          "Set-Cookie",
          "ticket=" +
            value +
            "; HttpOnly; SameSite=Strict; Path=/api; Max-Age=" +
            age,
        );
      if (action === "login") {
        while (fails.length && fails[0] < now - 300000) fails.shift();
        if (fails.length >= 5) return reply(429);
        const account = users.find((x) => x.name === user);
        const digest = hash(
          typeof password === "string" ? password : "",
          account?.salt || users[0].salt,
        );
        if (
          !account ||
          !crypto.timingSafeEqual(digest, Buffer.from(account.digest, "hex"))
        ) {
          fails.push(now);
          return reply(401);
        }
        sessions.delete(sid);
        name = account.name;
        const key = crypto.randomBytes(32).toString("hex");
        sessions.set(key, { name, expires: now + 28800000 });
        cookie(key, 28800);
      } else if (action === "logout") {
        sessions.delete(sid);
        cookie("", 0);
        return reply(200);
      } else if (!name) return reply(action === "read" ? 200 : 401);
      else if (action === "save" || action === "delete") {
        if (version !== data.version) return reply(409);
        const items = data.items.slice(),
          idx = items.findIndex((x) => x.id === id);
        if (id !== undefined && idx < 0) return reply(404);
        if (action === "delete") {
          if (idx < 0) return reply(400);
          items.splice(idx, 1);
        } else {
          if (!valid(row)) return reply(400);
          const entry = { ...row, id: id ?? crypto.randomUUID() };
          if (idx < 0) items.unshift(entry);
          else items[idx] = entry;
        }
        const next = { items, version: version + 1 };
        fs.writeFileSync(db + ".tmp", JSON.stringify(next), {
          mode: 0o600,
          flush: true,
        });
        fs.renameSync(db + ".tmp", db);
        data = next;
      } else if (action !== "read") return reply(400);
      reply(200, { ...data, people, user: name });
    } catch {
      reply(400);
    }
  })
  .listen(4578, "127.0.0.1", () => console.log(origin));
