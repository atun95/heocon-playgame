import { getStore } from "@netlify/blobs";

const HERE_MS = 8000;
const CHAT_MS = 2 * 60 * 60 * 1000;
const CHAT_KEEP = 40;
const DM_MS = 24 * 60 * 60 * 1000;
const DM_KEEP = 40;
const MAP_W = 22 * 48;
const MAP_H = 15 * 48;
const DIRS = new Set(["up", "down", "left", "right"]);

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

function keyName(name) {
  return String(name || "").trim().toLowerCase();
}

function pairKey(a, b) {
  const ka = keyName(a);
  const kb = keyName(b);
  return ka < kb ? `${ka}:${kb}` : `${kb}:${ka}`;
}

function clamp(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function cleanText(value) {
  return String(value || "").replace(/[\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
}

function cleanLong(value, maxLen = 200) {
  return String(value || "").replace(/[\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function sanitizeNpcMemory(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const prof = src.profile && typeof src.profile === "object" ? src.profile : {};
  const facts = Array.isArray(prof.facts)
    ? prof.facts.map((s) => cleanLong(s, 80)).filter(Boolean).slice(-8)
    : [];
  const bought = Array.isArray(prof.bought)
    ? prof.bought.map((s) => cleanLong(s, 20)).filter(Boolean).slice(-20)
    : [];
  const npcsOut = {};
  const npcsIn = src.npcs && typeof src.npcs === "object" ? src.npcs : {};
  for (const [id, entry] of Object.entries(npcsIn)) {
    if (!/^[a-z0-9_-]{1,20}$/i.test(id) || !entry || typeof entry !== "object") continue;
    const hist = Array.isArray(entry.history)
      ? entry.history
          .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
          .map((m) => ({ role: m.role, content: cleanLong(m.content, 200) }))
          .filter((m) => m.content)
          .slice(-16)
      : [];
    if (hist.length) npcsOut[id] = { history: hist };
  }
  return {
    profile: {
      facts,
      bought,
      updatedAt: Number(prof.updatedAt) || Date.now()
    },
    npcs: npcsOut
  };
}

async function readChat(store, now) {
  const listed = await store.list({ prefix: "chat:" });
  const rows = [];
  for (const blob of listed.blobs || []) {
    const row = await store.get(blob.key, { type: "json", consistency: "strong" });
    if (!row || !row.text || now - row.at > CHAT_MS) {
      await store.delete(blob.key);
      continue;
    }
    rows.push({
      id: blob.key,
      account: row.account ? keyName(row.account) : "",
      name: String(row.name || "").slice(0, 12),
      text: cleanText(row.text),
      at: row.at
    });
  }
  rows.sort((a, b) => a.at - b.at);
  const extra = rows.length > CHAT_KEEP ? rows.splice(0, rows.length - CHAT_KEEP) : [];
  for (const row of extra) await store.delete(row.id);
  return rows;
}

async function readDMs(store, myKey, now) {
  const listed = await store.list({ prefix: "dm:" });
  const byPeer = new Map();
  for (const blob of listed.blobs || []) {
    const parts = blob.key.split(":");
    if (parts.length < 4) continue;
    const u1 = parts[1];
    const u2 = parts[2];
    if (u1 !== myKey && u2 !== myKey) continue;
    const row = await store.get(blob.key, { type: "json", consistency: "strong" });
    if (!row || !row.text || now - row.at > DM_MS) {
      await store.delete(blob.key);
      continue;
    }
    const peer = u1 === myKey ? u2 : u1;
    if (!byPeer.has(peer)) byPeer.set(peer, []);
    byPeer.get(peer).push({
      id: blob.key,
      from: keyName(row.from),
      fromName: String(row.fromName || row.from || "").slice(0, 12),
      to: keyName(row.to),
      toName: String(row.toName || row.to || "").slice(0, 12),
      text: cleanText(row.text),
      at: row.at
    });
  }
  const rows = [];
  for (const list of byPeer.values()) {
    list.sort((a, b) => a.at - b.at);
    const extra = list.length > DM_KEEP ? list.splice(0, list.length - DM_KEEP) : [];
    for (const row of extra) await store.delete(row.id);
    rows.push(...list);
  }
  rows.sort((a, b) => a.at - b.at);
  return rows;
}

async function markDmRead(store, myKey, peerKey, at) {
  const readKey = `dmread:${myKey}`;
  const current = (await store.get(readKey, { type: "json", consistency: "strong" })) || {};
  const prev = Number(current[peerKey]) || 0;
  if (at > prev) {
    current[peerKey] = at;
    await store.setJSON(readKey, current);
  }
  return current;
}

async function who(store, token) {
  if (!/^[a-f0-9]{64}$/.test(String(token || ""))) return null;
  const session = await store.get(`session:${token}`, { type: "json", consistency: "strong" });
  if (!session || session.exp < Date.now()) return null;
  return { account: session.name, actor: session.actor || session.name };
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Không dùng được." });
  let body;
  try { body = await req.json(); }
  catch { return json(400, { error: "Dữ liệu không đúng." }); }

  const store = getStore({ name: "players", consistency: "strong" });
  const person = await who(store, body.token);
  if (!person) return json(401, { error: "Hết phiên." });
  const myKey = keyName(person.account);
  const mine = `here:${myKey}`;
  const myPlace = String(body.place || "market").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24) || "market";

  if (body.action === "leave") {
    await store.delete(mine);
    return json(200, { others: [] });
  }

  const now = Date.now();
  if (body.action === "say") {
    const text = cleanText(body.text);
    if (!text) return json(400, { error: "Hãy viết một câu." });
    const id = `chat:${now.toString(36)}${Math.random().toString(16).slice(2, 8)}`;
    const mineMsg = { id, account: myKey, name: person.actor, text, at: now };
    await store.setJSON(id, { account: myKey, name: mineMsg.name, text, at: now });
    return json(200, { mine: mineMsg });
  }

  if (body.action === "dm") {
    const toKey = keyName(body.to);
    if (!toKey || toKey === myKey || !/^[\p{L}\p{N}._-]{2,24}$/u.test(toKey)) {
      return json(400, { error: "Người nhận không hợp lệ." });
    }
    const targetUser = await store.get(`user:${toKey}`, { type: "json", consistency: "strong" });
    if (!targetUser) return json(404, { error: "Không tìm thấy người nhận." });
    const text = cleanText(body.text);
    if (!text) return json(400, { error: "Hãy viết một câu." });
    const id = `dm:${pairKey(myKey, toKey)}:${now.toString(36)}-${Math.random().toString(16).slice(2, 8)}`;
    const dm = {
      id,
      from: myKey,
      fromName: String(person.actor || person.account).slice(0, 12),
      to: toKey,
      toName: String(targetUser.actor || targetUser.name).slice(0, 12),
      text,
      at: now
    };
    await store.setJSON(id, {
      from: dm.from,
      fromName: dm.fromName,
      to: dm.to,
      toName: dm.toName,
      text: dm.text,
      at: dm.at
    });
    const dmRead = await markDmRead(store, myKey, toKey, now);
    return json(200, { dm, dmRead });
  }

  if (body.action === "read") {
    const peerKey = keyName(body.peer);
    if (!peerKey || !/^[\p{L}\p{N}._-]{2,24}$/u.test(peerKey)) {
      return json(400, { error: "Người nhận không hợp lệ." });
    }
    const readAt = Math.min(now, Math.max(0, Number(body.at) || now));
    const dmRead = await markDmRead(store, myKey, peerKey, readAt);
    return json(200, { dmRead });
  }

  if (body.action === "people") {
    const listed = await store.list({ prefix: "user:" });
    const people = [];
    for (const blob of listed.blobs || []) {
      const row = await store.get(blob.key, { type: "json", consistency: "strong" });
      if (!row || !row.name) continue;
      const account = keyName(row.name);
      if (account === myKey) continue;
      people.push({ account, name: String(row.actor || row.name).slice(0, 12) });
    }
    people.sort((a, b) => a.name.localeCompare(b.name, "vi"));
    return json(200, { people });
  }

  if (body.action === "npc_load") {
    const memory = await store.get(`npcmem:${myKey}`, { type: "json", consistency: "strong" });
    return json(200, { memory: memory ? sanitizeNpcMemory(memory) : null });
  }

  if (body.action === "npc_save") {
    const memory = sanitizeNpcMemory(body.memory);
    memory.profile.updatedAt = now;
    await store.setJSON(`npcmem:${myKey}`, memory);
    return json(200, { ok: true });
  }

  if (body.action === "npc_clear") {
    await store.delete(`npcmem:${myKey}`);
    return json(200, { ok: true });
  }

  if (body.action === "train_log") {
    const npc = String(body.npc || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24);
    const q = cleanLong(body.q, 200);
    const a = cleanLong(body.a, 300);
    if (npc && q && a) {
      const id = `train:${npc}:${now.toString(36)}${Math.random().toString(16).slice(2, 8)}`;
      await store.setJSON(id, { npc, q, a, at: now });
    }
    return json(200, { ok: true });
  }

  if (body.action === "train_examples") {
    const want = String(body.npc || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24);
    const cutoff = now - 30 * 24 * 60 * 60 * 1000;
    const listed = await store.list({ prefix: "train:" });
    const rows = [];
    for (const blob of listed.blobs || []) {
      const row = await store.get(blob.key, { type: "json", consistency: "strong" });
      if (!row || !row.q || !row.a || row.at < cutoff) {
        await store.delete(blob.key);
        continue;
      }
      if (want && row.npc !== want) continue;
      rows.push({ q: cleanLong(row.q, 200), a: cleanLong(row.a, 300) });
    }
    for (let i = rows.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rows[i], rows[j]] = [rows[j], rows[i]];
    }
    return json(200, { examples: rows.slice(0, 40) });
  }

  await store.setJSON(mine, {
    name: person.actor,
    x: clamp(body.x, 0, MAP_W, MAP_W / 2),
    y: clamp(body.y, 0, MAP_H, MAP_H - 48),
    dir: DIRS.has(body.dir) ? body.dir : "down",
    place: myPlace,
    at: now
  });

  const listed = await store.list({ prefix: "here:" });
  const others = [];
  for (const blob of listed.blobs || []) {
    if (blob.key === mine) continue;
    const row = await store.get(blob.key, { type: "json", consistency: "strong" });
    if (!row || now - row.at > HERE_MS) {
      await store.delete(blob.key);
      continue;
    }
    if ((row.place || "market") !== myPlace) continue;
    others.push({
      id: blob.key,
      account: blob.key.slice(5),
      name: row.name,
      x: row.x,
      y: row.y,
      dir: row.dir,
      place: row.place || "market"
    });
  }
  const [chat, dms, dmRead] = await Promise.all([
    readChat(store, now),
    readDMs(store, myKey, now),
    store.get(`dmread:${myKey}`, { type: "json", consistency: "strong" }).then((v) => v || {})
  ]);
  return json(200, { others, chat, dms, dmRead });
};
