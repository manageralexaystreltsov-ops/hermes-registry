import fs from "node:fs";

const token = process.env.TG_TOKEN || process.argv[2];
if (!token) {
  console.error("usage: TG_TOKEN=... node tools/tg-poll.mjs [seconds]");
  process.exit(1);
}
const limit = Number(process.argv[3] || 600) * 1000;
const started = Date.now();
let offset = 0;
const stateFile = "/tmp/tg-chats.json";
const found = new Map();

try {
  for (const chat of JSON.parse(fs.readFileSync(stateFile, "utf8"))) {
    found.set(String(chat.id), chat);
  }
} catch (e) {}

async function api(method, params) {
  const url = `https://api.telegram.org/bot${token}/${method}`;
  let lastErr;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(params || {})
      });
      return await r.json();
    } catch (e) {
      lastErr = e;
      await new Promise((res) => setTimeout(res, 2000));
    }
  }
  throw lastErr;
}

function remember(chat) {
  if (!chat) return;
  const key = String(chat.id);
  if (found.has(key)) {
    const old = found.get(key);
    if (old.title === (chat.title || "")) return;
  }
  const rec = {
    id: chat.id,
    type: chat.type,
    title: chat.title || "",
    username: chat.username || "",
    first: chat.first_name || ""
  };
  found.set(key, rec);
  console.log("CHAT " + JSON.stringify(rec));
  fs.writeFileSync(stateFile, JSON.stringify(Array.from(found.values()), null, 2));
}

process.on("unhandledRejection", (e) => console.error("unhandled:", e?.message || e));

console.log("polling started");
while (Date.now() - started < limit) {
  let res;
  try {
    res = await api("getUpdates", {
      offset,
      timeout: 25,
      allowed_updates: JSON.stringify(["message", "my_chat_member", "chat_member"])
    });
  } catch (e) {
    console.error("network error:", e?.message || e);
    await new Promise((r) => setTimeout(r, 3000));
    continue;
  }
  if (!res.ok) {
    console.error("api error:", res.description);
    await new Promise((r) => setTimeout(r, 3000));
    continue;
  }
  for (const u of res.result) {
    offset = u.update_id + 1;
    remember(u.message?.chat || u.my_chat_member?.chat || u.chat_member?.chat);
    const text = u.message?.text || "";
    if (text) console.log("MSG " + JSON.stringify({ chat: u.message.chat.id, from: u.message.from?.username || u.message.from?.first_name, text }));
  }
}
console.log("polling finished; " + found.size + " chat(s)");
