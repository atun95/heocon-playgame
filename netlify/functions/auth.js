import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";

const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

function keyName(name) {
  return name.trim().toLowerCase();
}

function checkName(name) {
  if (!/^[\p{L}\p{N}._-]{2,24}$/u.test(name)) {
    return "Tài khoản từ 2 đến 24 ký tự, không có dấu cách.";
  }
  return "";
}

function cleanActor(raw) {
  return String(raw || "").trim().replace(/\s+/g, " ");
}

function hashPassword(password, salt) {
  return scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 });
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Không dùng được." });
  let body;
  try { body = await req.json(); }
  catch { return json(400, { error: "Dữ liệu không đúng." }); }

  const store = getStore({ name: "players", consistency: "strong" });
  const action = body.action;

  if (action === "session") {
    const token = String(body.token || "");
    if (!/^[a-f0-9]{64}$/.test(token)) return json(401, { error: "Hết phiên. Hãy đăng nhập lại." });
    const session = await store.get(`session:${token}`, { type: "json", consistency: "strong" });
    if (!session || session.exp < Date.now()) {
      if (session) await store.delete(`session:${token}`);
      return json(401, { error: "Hết phiên. Hãy đăng nhập lại." });
    }
    return json(200, { name: session.name, actor: session.actor || session.name, token });
  }

  const name = String(body.username || "").trim();
  const password = String(body.password || "");
  const nameError = checkName(name);
  if (nameError) return json(400, { error: nameError });
  if (password.length < 6 || password.length > 72) {
    return json(400, { error: "Mật khẩu ít nhất 6 ký tự." });
  }

  const userKey = `user:${keyName(name)}`;
  const existing = await store.get(userKey, { type: "json", consistency: "strong" });

  if (action === "register") {
    if (existing) return json(409, { error: "Tài khoản này đã có. Hãy đăng nhập." });
    const salt = randomBytes(16).toString("hex");
    const hash = hashPassword(password, salt).toString("hex");
    const actor = cleanActor(body.actor);
    if (actor.length < 1 || actor.length > 12) return json(400, { error: "Tên nhân vật từ 1 đến 12 ký tự." });
    const saved = await store.setJSON(userKey, { name, actor, salt, hash }, { onlyIfNew: true });
    if (!saved.modified) return json(409, { error: "Tài khoản này đã có. Hãy đăng nhập." });
    return json(200, await startSession(store, name, actor));
  }

  if (action === "login") {
    if (!existing) return json(401, { error: "Sai tài khoản hoặc mật khẩu." });
    const actual = Buffer.from(existing.hash, "hex");
    const expected = hashPassword(password, existing.salt);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      return json(401, { error: "Sai tài khoản hoặc mật khẩu." });
    }
    return json(200, await startSession(store, existing.name, existing.actor || existing.name));
  }

  return json(400, { error: "Không rõ yêu cầu." });
};

async function startSession(store, name, actor) {
  const token = randomBytes(32).toString("hex");
  const shown = actor || name;
  await store.setJSON(`session:${token}`, { name, actor: shown, exp: Date.now() + SESSION_MS });
  return { name, actor: shown, token };
}
