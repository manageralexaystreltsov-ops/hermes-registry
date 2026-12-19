import fs from "node:fs";

const token = process.env.TG_TOKEN;
const BASE = process.env.TG_API_BASE || "https://api.telegram.org";
const CONFIG = "assets/config.js";
const STATE = "data/tg-state.json";
const DRY = process.env.DRY_RUN === "1";

if (!token) {
  console.error("TG_TOKEN missing");
  process.exit(1);
}

async function api(method, params = {}) {
  const res = await fetch(`${BASE}/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params)
  });
  const json = await res.json();
  if (!json.ok) console.error(method, "->", json.description);
  return json;
}

function configText() {
  return fs.readFileSync(CONFIG, "utf8");
}

function destination() {
  const m = configText().match(/tgChat:\s*"([^"]*)"/);
  return m ? m[1] : "";
}

function ownerName() {
  const m = configText().match(/tgOwner:\s*"([^"]*)"/);
  return m ? m[1].replace(/^@/, "").toLowerCase() : "";
}

function setDestination(id) {
  const src = configText();
  if (!/tgChat:\s*"[^"]*"/.test(src)) return false;
  if (src.includes(`tgChat: "${id}"`)) return false;
  fs.writeFileSync(CONFIG, src.replace(/tgChat:\s*"[^"]*"/, `tgChat: "${id}"`));
  return true;
}

const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

let state = { map: {}, ack: {} };
try {
  const saved = JSON.parse(fs.readFileSync(STATE, "utf8"));
  state = { map: saved.map || {}, ack: saved.ack || {} };
} catch (e) {}
let dirty = false;

const res = await api("getUpdates", {
  timeout: 0,
  limit: 100,
  allowed_updates: JSON.stringify(["message", "my_chat_member"])
});
if (!res.ok) process.exit(1);

const updates = res.result || [];
if (!updates.length) {
  console.log("no updates");
  process.exit(0);
}

let dest = destination();
let discovered = false;
let destPrivate = false;

for (const u of updates) {
  const m = u.my_chat_member;
  if (!m) continue;
  const st = m.new_chat_member && m.new_chat_member.status;
  if ((st === "member" || st === "administrator") && (m.chat.type === "group" || m.chat.type === "supergroup")) {
    const id = String(m.chat.id);
    console.log("bot added to", id, m.chat.title || "");
    if (!/^-?\d+$/.test(dest) || dest !== id) {
      dest = id;
      destPrivate = false;
      discovered = true;
      if (setDestination(id)) {
        dirty = true;
        console.log("config tgChat ->", id);
      }
    }
  }
}

if (!/^-?\d+$/.test(dest)) {
  const owner = ownerName();
  const own = owner && updates.find((u) => {
    const msg = u.message;
    return msg && msg.chat.type === "private" && msg.from && String(msg.from.username || "").toLowerCase() === owner;
  });
  if (own) {
    const id = String(own.message.chat.id);
    console.log("operator chat", id);
    dest = id;
    destPrivate = true;
    discovered = true;
    if (setDestination(id)) {
      dirty = true;
      console.log("config tgChat ->", id);
    }
  }
}

const numeric = /^-?\d+$/.test(dest);
if (!numeric) {
  console.log("no numeric destination, updates left pending");
  process.exit(0);
}

if (discovered && !DRY) {
  await api("sendMessage", {
    chat_id: dest,
    text:
      (destPrivate ? "✅ <b>Чат оператора подключён к HERMES</b>" : "✅ <b>Группа подключена к HERMES</b>") + "\n" +
      "chat_id: <code>" + dest + "</code>\n\n" +
      "Сюда будут приходить заявки с сайта и сообщения клиентов боту.\n" +
      "Чтобы ответить клиенту — нажмите «Ответить» на его сообщении и отправьте текст: ответ уйдёт клиенту в Telegram.",
    parse_mode: "HTML"
  });
}

for (const u of updates) {
  const msg = u.message;
  if (!msg || msg.chat.type !== "private") continue;
  if (String(msg.chat.id) === dest) continue;
  const from = [msg.from && msg.from.first_name, msg.from && msg.from.last_name].filter(Boolean).join(" ") || "клиент";
  const uname = msg.from && msg.from.username ? " · @" + msg.from.username : "";
  const text = msg.text || msg.caption || "[вложение]";
  const body =
    "👤 <b>" + esc(from) + "</b>" + esc(uname) + " · <code>" + msg.chat.id + "</code>\n\n" +
    esc(text) + "\n\n" +
    "<i>ответьте на это сообщение — ответ уйдёт клиенту</i>";

  if (DRY) {
    console.log("DRY forward:", body);
    continue;
  }

  const sent = await api("sendMessage", {
    chat_id: dest,
    text: body,
    parse_mode: "HTML",
    disable_web_page_preview: "true"
  });
  if (!sent.ok) continue;

  state.map[String(sent.result.message_id)] = { chat: msg.chat.id, ts: Date.now() };
  dirty = true;

  const key = String(msg.chat.id);
  const lastAck = state.ack[key] || 0;
  if (Date.now() - lastAck > 24 * 3600 * 1000) {
    const ack = await api("sendMessage", {
      chat_id: msg.chat.id,
      text: "Здравствуйте! Сообщение передано оператору, ответ придёт сюда."
    });
    if (ack.ok) {
      state.ack[key] = Date.now();
      dirty = true;
    }
  }
}

for (const u of updates) {
  const msg = u.message;
  if (!msg || String(msg.chat.id) !== dest) continue;
  const replied = msg.reply_to_message && msg.reply_to_message.message_id;
  if (!replied) continue;
  const target = state.map[String(replied)];
  if (!target) continue;
  const text = msg.text || msg.caption;
  if (!text) continue;

  if (DRY) {
    console.log("DRY reply:", text, "->", target.chat);
    continue;
  }

  const sent = await api("sendMessage", { chat_id: target.chat, text });
  if (sent.ok) {
    await api("sendMessage", {
      chat_id: dest,
      text: "✅ отправлено клиенту",
      reply_to_message_id: msg.message_id
    });
  }
}

const cutoff = Date.now() - 14 * 24 * 3600 * 1000;
for (const id of Object.keys(state.map)) {
  if (state.map[id].ts < cutoff) {
    delete state.map[id];
    dirty = true;
  }
}

if (dirty) fs.writeFileSync(STATE, JSON.stringify(state, null, 2) + "\n");

const last = updates[updates.length - 1].update_id;
if (!DRY) await api("getUpdates", { offset: last + 1, timeout: 0, limit: 1 });
console.log("processed " + updates.length + " update(s)");
