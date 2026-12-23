    let sceneId = "market";
    let sceneDef = SCENES.market;
    let npcs = marketNpcs;
    let stallLook = SCENES.market.stallLook;

    const canvas = document.getElementById("view");
    const ctx = canvas.getContext("2d");
    let viewCam = { zoom: 1, x: 0, y: 0, ox: 0, oy: 0 };
    let zoomChoice = null;
    const ZOOM_MAX = 3;
    const keys = {};
    const player = { x: (sceneDef.spawn.c + 0.5) * T, y: (sceneDef.spawn.r + 0.5) * T, dir: "up", walk: 0, shirt: "#3b82f6", hair: "#3a2a22" };
    const others = [];
    const SHIRTS = ["#e85d4c", "#3cb371", "#f2b84b", "#7b4bb5", "#4aa3d8", "#f2a2c0", "#d97706", "#0f766e"];
    const basket = [];
    let account = null;
    let talking = null;
    let said = null;
    let current = null;
    let busy = false;
    let note = "";
    let nearId = null;
    let last = performance.now();
    const settings = loadSettings();

    function loadSettings() {
      try {
        const s = JSON.parse(localStorage.getItem("cho-llm-v1") || "{}");
        const hsk = Math.min(4, Math.max(1, Number(s.hsk) || 2));
        return { showVi: !!s.showVi, hsk, levelSet: !!s.levelSet };
      } catch (e) {
        return { showVi: false, hsk: 2, levelSet: false };
      }
    }
    function persistSettings() {
      localStorage.setItem("cho-llm-v1", JSON.stringify({
        showVi: !!settings.showVi,
        hsk: hskLevel(),
        levelSet: !!settings.levelSet
      }));
    }
    function saveSettings() {
      settings.showVi = document.getElementById("showVi").checked;
      settings.hsk = Math.min(4, Math.max(1, Number(document.getElementById("hskLevel").value) || 2));
      settings.levelSet = true;
      persistSettings();
      document.getElementById("menu").hidden = true;
      srsVocab = null;
      questData = null;
      ensureDayMissions(true);
      refreshQuests();
      toast("已保存 · HSK" + settings.hsk);
    }
    function setHskLevel(level, opts) {
      opts = opts || {};
      settings.hsk = Math.min(4, Math.max(1, Number(level) || 1));
      settings.levelSet = true;
      persistSettings();
      const sel = document.getElementById("hskLevel");
      if (sel) sel.value = String(settings.hsk);
      srsVocab = null;
      questData = null;
      ensureDayMissions(true);
      refreshQuests();
      if (!opts.silent) toast("已选择 HSK" + settings.hsk + " · 今天有新任务");
    }
    function closeOverlays(keep) {
      if (keep !== "talk") {
        stopVoice();
        talking = null;
        pendingSrs = [];
        vocabMode = null;
        const talk = document.getElementById("talk");
        if (talk) { talk.hidden = true; talk.classList.remove("talk-compose"); }
      }
      if (keep !== "quest") {
        const q = document.getElementById("questPanel");
        if (q) q.hidden = true;
      }
      if (keep !== "chat") {
        const c = document.getElementById("chat");
        if (c) c.hidden = true;
      }
      if (keep !== "menu") {
        const m = document.getElementById("menu");
        if (m) m.hidden = true;
      }
    }

    function solidAt(x, y) {
      const c = Math.floor(x / T), r = Math.floor(y / T);
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return true;
      return "T#BWRHNV".includes(MAP[r][c]);
    }
    function blocked(x, y) {
      const w = 11, h = 7;
      return solidAt(x - w, y - h) || solidAt(x + w, y - h) || solidAt(x - w, y + h) || solidAt(x + w, y + h);
    }
    function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
    function nearest() {
      let best = null, bestD = 74;
      npcs.forEach((n) => {
        const d = dist(player, n);
        if (d < bestD) { best = { kind: "npc", target: n }; bestD = d; }
      });
      others.forEach((p) => {
        if (!p.account) return;
        const d = dist(player, p);
        if (d < bestD) { best = { kind: "user", target: p }; bestD = d; }
      });
      return best;
    }
    function interactNear(hit) {
      if (!hit) return;
      if (hit.kind === "user") openChatWith(hit.target.account, hit.target.name);
      else openTalk(hit.target);
    }

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
    function paint(color) { ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 3; ctx.stroke(); }

    function drawFloor() {
      const station = sceneId === "station";
      const paved = !!sceneDef.paved;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const t = MAP[r][c];
          const x = c * T, y = r * T;
          if (t === "W") {
            ctx.fillStyle = "#7ec8e3";
            ctx.fillRect(x, y, T, T);
            ctx.fillStyle = "rgba(255,255,255,.35)";
            ctx.beginPath();
            ctx.ellipse(x + 16, y + 20, 8, 3, 0, 0, 7);
            ctx.fill();
          } else if (t === "P" || t === "B" || t === "E" || t === "N") {
            ctx.fillStyle = ((c + r) % 2) ? (paved ? "#d3c9b4" : "#f0d7a2") : (paved ? "#c9bfa6" : "#e7c78a");
            ctx.fillRect(x, y, T, T);
          } else if (t === "R") {
            ctx.fillStyle = "#5d6470";
            ctx.fillRect(x, y, T, T);
            ctx.fillStyle = "#8b93a1";
            for (let i = 0; i < 4; i++) ctx.fillRect(x + 4 + i * 12, y + 6, 5, T - 12);
            ctx.fillStyle = "#dfe5ee";
            ctx.fillRect(x, y + 12, T, 4);
            ctx.fillRect(x, y + 32, T, 4);
          } else if (t === "V") {
            ctx.fillStyle = "#4a4f5a";
            ctx.fillRect(x, y, T, T);
          } else if (t === "H") {
            ctx.fillStyle = ((c + r) % 2) ? "#b9b0a0" : "#aea58f";
            ctx.fillRect(x, y, T, T);
          } else {
            ctx.fillStyle = ((c + r) % 2) ? (station ? "#b3aa97" : "#74c466") : (station ? "#a89e89" : "#67b85a");
            ctx.fillRect(x, y, T, T);
            if (!station && t === "G" && (c * 3 + r) % 5 === 0) {
              ctx.fillStyle = "rgba(255,255,255,.28)";
              ctx.fillRect(x + 14, y + 18, 3, 8);
              ctx.fillRect(x + 20, y + 16, 3, 8);
            }
          }
        }
      }
    }
    function drawStall(c, r, look) {
      const x = c * T + 4, y = r * T + 6, w = T * 2 - 8, h = T * 2 - 10;
      roundRect(x, y + 16, w, h - 16, 8);
      ctx.fillStyle = "#e2b56a";
      ctx.fill();
      ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 3; ctx.stroke();
      roundRect(x, y, w, 22, 6);
      ctx.fillStyle = look.a;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = look.b;
      for (let i = 0; i < 4; i++) ctx.fillRect(x + 8 + i * 20, y + 4, 8, 14);
      look.dots.forEach((col, i) => {
        ctx.beginPath();
        ctx.arc(x + 18 + i * 22, y + h - 22, 7, 0, 7);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.stroke();
      });
      roundRect(x + w / 2 - 16, y + 24, 32, 22, 6);
      ctx.fillStyle = "#fff8ee";
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#3d2914";
      ctx.font = "800 16px Microsoft YaHei, Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText(look.sign, x + w / 2, y + 40);
    }
    function drawCart(c, r) {
      const x = c * T + 6, y = r * T + 10;
      roundRect(x, y + 8, T - 12, T - 22, 8);
      ctx.fillStyle = "#f2a2c0"; ctx.fill(); ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#fff8ee";
      ctx.font = "800 14px Microsoft YaHei, Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("包", x + (T - 12) / 2, y + 28);
    }
    function drawTree(c, r) {
      const x = c * T + T / 2, y = r * T + T / 2;
      ctx.fillStyle = "#8a5a32";
      ctx.fillRect(x - 4, y, 8, 16);
      ctx.beginPath();
      ctx.arc(x, y - 2, 16, 0, 7);
      ctx.fillStyle = "#3e9a45";
      ctx.fill();
      ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - 6, y - 6, 6, 0, 7);
      ctx.fillStyle = "#57b85a";
      ctx.fill();
    }
    function drawPerson(p, bob) {
      const x = p.x, y = p.y + bob;
      ctx.fillStyle = "rgba(0,0,0,.18)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 4, 12, 5, 0, 0, 7);
      ctx.fill();
      roundRect(x - 11, y - 22, 22, 18, 7);
      ctx.fillStyle = p.shirt || "#3b82f6";
      ctx.fill(); ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 3; ctx.stroke();
      if (p.apron) {
        roundRect(x - 7, y - 20, 14, 16, 4);
        ctx.fillStyle = p.apron; ctx.fill(); ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y - 32, 11, 0, 7);
      ctx.fillStyle = "#ffd3b0"; ctx.fill(); ctx.stroke();
      if (p.bun) {
        ctx.beginPath();
        ctx.arc(x, y - 44, 5, 0, 7);
        ctx.fillStyle = p.hair; ctx.fill(); ctx.stroke();
      } else if (p.hat) {
        roundRect(x - 14, y - 40, 28, 6, 2);
        ctx.fillStyle = "#fff"; ctx.fill(); ctx.stroke();
      } else {
        roundRect(x - 11, y - 42, 22, 10, 6);
        ctx.fillStyle = p.hair || "#3a2a22"; ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = "#3d2914";
      const eye = p.dir === "left" ? -2 : p.dir === "right" ? 2 : 0;
      ctx.beginPath(); ctx.arc(x - 4 + eye, y - 33, 1.6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 4 + eye, y - 33, 1.6, 0, 7); ctx.fill();
    }
    function drawName(n) {
      ctx.font = "800 13px Microsoft YaHei, Segoe UI";
      ctx.textAlign = "center";
      const w = ctx.measureText(n.name).width + 12;
      roundRect(n.x - w / 2, n.y - 62, w, 18, 8);
      ctx.fillStyle = "#fff8ee"; ctx.fill(); ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#3d2914";
      ctx.fillText(n.name, n.x, n.y - 49);
    }

    function drawSign() {
      const s = sceneDef.sign;
      const x = s.x, y = s.y;
      ctx.fillStyle = "#8a5a32";
      ctx.fillRect(x + 16, y, 6, 28);
      roundRect(x, y - 18, 40, 22, 6);
      ctx.fillStyle = "#fff8ee"; ctx.fill(); ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#3d2914";
      ctx.font = "800 14px Microsoft YaHei, Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText(s.text, x + 20, y - 2);
    }
    function drawHall(c, r) {
      let w = 0;
      while (MAP[r][c + w] === "H") w++;
      let h = 0;
      while (r + h < ROWS && MAP[r + h][c] === "H") h++;
      const x = c * T, y = r * T, W = w * T, H = h * T;
      roundRect(x + 6, y + 14, W - 12, H - 18, 10);
      ctx.fillStyle = "#e8ddc8"; ctx.fill(); ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 3; ctx.stroke();
      roundRect(x, y, W, 30, 8);
      ctx.fillStyle = "#8a4b3a"; ctx.fill(); ctx.stroke();
      roundRect(x + W / 2 - 44, y + 5, 88, 22, 6);
      ctx.fillStyle = "#fff8ee"; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3d2914";
      ctx.font = "800 15px Microsoft YaHei, Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText(sceneDef.hallSign || "火车站", x + W / 2, y + 21);
      for (let wx = x + 30; wx < x + W - 40; wx += 72) {
        roundRect(wx, y + 52, 34, 26, 4);
        ctx.fillStyle = "#bcd7ea"; ctx.fill(); ctx.stroke();
      }
      roundRect(x + W / 2 - 22, y + H - 42, 44, 36, 6);
      ctx.fillStyle = "#7a5a3a"; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff8ee";
      ctx.font = "800 12px Microsoft YaHei, Segoe UI";
      ctx.fillText(sceneDef.hallDoor || "进站", x + W / 2, y + H - 20);
    }
    function drawBench(c, r) {
      const x = c * T, y = r * T;
      roundRect(x + 6, y + 10, T - 12, 12, 5);
      ctx.fillStyle = "#a5713f"; ctx.fill(); ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 3; ctx.stroke();
      roundRect(x + 6, y + 26, T - 12, 10, 5);
      ctx.fillStyle = "#8a5a32"; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#5d3a1e";
      ctx.fillRect(x + 10, y + 36, 5, 8);
      ctx.fillRect(x + T - 15, y + 36, 5, 8);
    }
    function drawDoor(c, r) {
      const d = sceneDef.doors[c + "," + r];
      const x = c * T, y = r * T;
      ctx.fillStyle = "rgba(126,200,234,.30)";
      ctx.beginPath();
      ctx.ellipse(x + T / 2, y + T - 7, T * 0.36, 7, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#8a5a32";
      ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 3;
      ctx.fillRect(x + 3, y + 6, 10, T - 10); ctx.strokeRect(x + 3, y + 6, 10, T - 10);
      ctx.fillRect(x + T - 13, y + 6, 10, T - 10); ctx.strokeRect(x + T - 13, y + 6, 10, T - 10);
      roundRect(x - 4, y - 2, T + 8, 16, 5);
      ctx.fillStyle = "#a5713f"; ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + T / 2 - 12, y + 14); ctx.lineTo(x + T / 2 - 12, y + 18);
      ctx.moveTo(x + T / 2 + 12, y + 14); ctx.lineTo(x + T / 2 + 12, y + 18);
      ctx.stroke();
      roundRect(x + 5, y + 18, T - 10, 26, 5);
      ctx.fillStyle = "#fff8ee"; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3d2914";
      ctx.font = "800 12.5px Microsoft YaHei, Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText((d && d.label) || "出", x + T / 2, y + 31);
      if (d && d.labelVi) {
        ctx.font = "700 10px Segoe UI, sans-serif";
        ctx.fillStyle = "#6b5344";
        ctx.fillText(d.labelVi, x + T / 2, y + 40);
      }
    }
    function drawTrain() {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (MAP[r][c] !== "V" || (r > 0 && MAP[r - 1][c] === "V")) continue;
          let w = 0;
          while (c + w < COLS && MAP[r][c + w] === "V") w++;
          const x = c * T - 8, y = r * T - 12, W = w * T + 16, H = 2 * T + 24;
          roundRect(x, y, W, H, 14);
          ctx.fillStyle = "#f2b84b"; ctx.fill(); ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 4; ctx.stroke();
          ctx.fillStyle = "#3b82f6";
          ctx.fillRect(x + 4, y + H * 0.55, W - 8, 12);
          ctx.fillStyle = "#fff8ee";
          for (let wx = x + 22; wx < x + W - 30; wx += 64) {
            roundRect(wx, y + 16, 30, 22, 4);
            ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = "#3d2914";
          for (let dx = x + 60; dx < x + W - 50; dx += 160) {
            roundRect(dx, y + 16, 16, H - 44, 4);
            ctx.fillStyle = "#e8ddc8"; ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#3d2914";
          }
          ctx.fillStyle = "#2f3542";
          ctx.fillRect(x + 6, y + H - 12, W - 12, 8);
        }
      }
    }
    function drawCurb(c, r) {
      const x = c * T + 3, y = r * T + 3;
      ctx.fillStyle = "#9a917f";
      ctx.fillRect(x, y, T - 6, T - 6);
      ctx.strokeStyle = "#3d2914"; ctx.lineWidth = 3;
      ctx.strokeRect(x, y, T - 6, T - 6);
    }

    function layoutView() {
      const narrow = window.matchMedia("(max-width: 700px)").matches;
      if (zoomChoice == null) zoomChoice = narrow ? 2 : 0;
      let w, h;
      if (!narrow) {
        w = COLS * T;
        h = ROWS * T;
      } else {
        const rect = document.getElementById("screen").getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = Math.max(2, Math.round(rect.width * dpr));
        h = Math.max(2, Math.round(rect.height * dpr));
      }
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const fit = Math.min(w / (COLS * T), h / (ROWS * T));
      const close = Math.max(w / (6.2 * T), h / (ROWS * T));
      const zoom = fit * Math.pow(close / fit, zoomChoice / ZOOM_MAX);
      const vw = w / zoom;
      const vh = h / zoom;
      const worldW = COLS * T;
      const worldH = ROWS * T;
      let x = 0, y = 0, ox = 0, oy = 0;
      if (vw >= worldW) ox = (w - worldW * zoom) / 2;
      else x = Math.max(0, Math.min(worldW - vw, player.x - vw * 0.5));
      if (vh >= worldH) oy = (h - worldH * zoom) / 2;
      else y = Math.max(0, Math.min(worldH - vh, player.y - vh * 0.58));
      viewCam = { zoom, x, y, ox, oy };
      const zin = document.getElementById("zoomIn");
      const zout = document.getElementById("zoomOut");
      if (zin) zin.disabled = zoomChoice >= ZOOM_MAX;
      if (zout) zout.disabled = zoomChoice <= 0;
    }
    function worldToScreen(wx, wy) {
      const box = canvas.getBoundingClientRect();
      const screen = document.getElementById("screen").getBoundingClientRect();
      const cx = (wx - viewCam.x) * viewCam.zoom + viewCam.ox;
      const cy = (wy - viewCam.y) * viewCam.zoom + viewCam.oy;
      return {
        left: (cx / canvas.width) * box.width + (box.left - screen.left),
        top: (cy / canvas.height) * box.height + (box.top - screen.top)
      };
    }
    function draw() {
      layoutView();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(viewCam.zoom, 0, 0, viewCam.zoom, -viewCam.x * viewCam.zoom + viewCam.ox, -viewCam.y * viewCam.zoom + viewCam.oy);
      drawFloor();
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (MAP[r][c] === "#" && MAP[r][c - 1] !== "#" && MAP[r - 1]?.[c] !== "#") {
            drawStall(c, r, stallLook[c + "," + r]);
          }
          if (MAP[r][c] === "B") drawCart(c, r);
          if (MAP[r][c] === "H" && MAP[r][c - 1] !== "H" && MAP[r - 1]?.[c] !== "H") drawHall(c, r);
          if (MAP[r][c] === "N") drawBench(c, r);
          if (MAP[r][c] === "E") drawDoor(c, r);
        }
      }
      drawTrain();
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (MAP[r][c] !== "T") continue;
        if (sceneDef.trees) drawTree(c, r); else drawCurb(c, r);
      }
      drawSign();
      const folks = npcs.map((n) => ({ y: n.y, draw: () => drawPerson(n, 0) }));
      const bob = player.walk ? Math.sin(performance.now() / 90) * 2 : 0;
      folks.push({ y: player.y, draw: () => drawPerson(player, bob) });
      others.forEach((p) => folks.push({ y: p.y, draw: () => drawPerson(p, 0) }));
      folks.sort((a, b) => a.y - b.y).forEach((f) => f.draw());
      npcs.forEach((n) => { if (dist(player, n) < 78) drawName(n); });
      others.forEach((p) => drawName(p));
      if (account && account.actor) drawName({ x: player.x, y: player.y, name: account.actor });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    function moveWalkers(dt) {
      npcs.forEach((n) => {
        if (!n.walker || !n.route || talking === n.id) return;
        if (dist(player, n) < 26) return;
        const goal = n.route[n.wi];
        const dx = goal.x - n.x;
        const dy = goal.y - n.y;
        const d = Math.hypot(dx, dy);
        if (d < 6) { n.wi = (n.wi + 1) % n.route.length; return; }
        const step = Math.min(d, 46 * dt);
        const vx = dx / d * step;
        const vy = dy / d * step;
        n.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? "left" : "right") : (vy < 0 ? "up" : "down");
        if (!blocked(n.x + vx, n.y)) n.x += vx;
        if (!blocked(n.x, n.y + vy)) n.y += vy;
      });
    }
    let doorCooldown = 0;
    function goScene(door) {
      closeTalk();
      sceneId = door.to;
      sceneDef = SCENES[sceneId];
      MAP = sceneDef.map;
      npcs = sceneDef.npcs;
      stallLook = sceneDef.stallLook;
      player.x = (door.spawn.c + 0.5) * T;
      player.y = (door.spawn.r + 0.5) * T;
      player.dir = door.spawn.dir || "up";
      player.walk = 0;
      for (let i = others.length - 1; i >= 0; i--) {
        if (others[i].place && others[i].place !== sceneId) others.splice(i, 1);
      }
      toast("到" + sceneDef.sign.text);
      questEvent("visit", { scene: sceneId });
      if (isChatOpen()) renderChatHeader();
    }
    function checkDoor(dt) {
      if (doorCooldown > 0) { doorCooldown -= dt; return; }
      const c = Math.floor(player.x / T), r = Math.floor(player.y / T);
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return;
      const door = sceneDef.doors[c + "," + r];
      if (door) {
        doorCooldown = 1.2;
        goScene(door);
      }
    }
    function isLevelGateOpen() {
      const g = document.getElementById("levelGate");
      return !!(g && !g.hidden);
    }
    function placeNear() {
      const btn = document.getElementById("btnNear");
      const hit = account && !talking && !isChatOpen() && !isLevelGateOpen() ? nearest() : null;
      if (!hit) { btn.hidden = true; return; }
      const n = hit.target;
      const p = worldToScreen(n.x, n.y - 8);
      const screenW = document.getElementById("screen").clientWidth;
      const right = p.left < screenW * 0.62;
      btn.style.left = (right ? p.left + 18 : p.left - 18) + "px";
      btn.style.top = Math.max(28, p.top - 22) + "px";
      btn.style.transform = right ? "translate(0, -50%)" : "translate(-100%, -50%)";
      btn.hidden = false;
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (account && !talking && !isLevelGateOpen()) {
        let vx = 0, vy = 0;
        if (keys.ArrowLeft) vx -= 1;
        if (keys.ArrowRight) vx += 1;
        if (keys.ArrowUp) vy -= 1;
        if (keys.ArrowDown) vy += 1;
        const len = Math.hypot(vx, vy);
        if (len) {
          vx = vx / len * 165 * dt;
          vy = vy / len * 165 * dt;
          if (Math.abs(vx) > Math.abs(vy)) player.dir = vx < 0 ? "left" : "right";
          else player.dir = vy < 0 ? "up" : "down";
          if (!blocked(player.x + vx, player.y)) player.x += vx;
          if (!blocked(player.x, player.y + vy)) player.y += vy;
          player.walk += dt;
        } else player.walk = 0;
      }
      moveWalkers(dt);
      if (account && !talking && !isLevelGateOpen()) checkDoor(dt);
      others.forEach((p) => {
        p.x += (p.tx - p.x) * Math.min(1, dt * 8);
        p.y += (p.ty - p.y) * Math.min(1, dt * 8);
      });
      sharePlace(dt);
      const hit = nearest();
      nearId = hit ? hit.target.id : null;
      const narrow = window.matchMedia("(max-width: 700px)").matches;
      document.getElementById("controls").hidden = !!(talking || isLevelGateOpen() || (narrow && isChatOpen()));
      const hud = document.getElementById("missionHud");
      if (hud && !hud.dataset.forceHide) {
        if (talking || isLevelGateOpen() || isChatOpen()) hud.style.visibility = "hidden";
        else hud.style.visibility = "";
      }
      draw();
      placeNear();
      requestAnimationFrame(loop);
    }

    function toast(msg) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.hidden = false;
      clearTimeout(toast._t);
      toast._t = setTimeout(() => { el.hidden = true; }, 1600);
    }
    function renderBasket() {
      document.getElementById("basket").innerHTML = basket.map((item) => `<span>${item}</span>`).join("");
    }
    function addItem(item) {
      if (!item) return;
      basket.push(item);
      questEvent("buy", { scene: sceneId, item });
      questEvent("buy_scene", { scene: sceneId, item });
      if (account) {
        if (!npcMemory.profile.bought.includes(item)) {
          npcMemory.profile.bought.push(item);
          if (npcMemory.profile.bought.length > 20) npcMemory.profile.bought.shift();
        }
        saveNpcMemory();
      }
      renderBasket();
    }

    function has(text, words) {
      const s = text.toLowerCase();
      return words.some((w) => w && s.includes(String(w).toLowerCase()));
    }
    function localReply(npc, text) {
      let item = null;
      let line;
      if (has(text, ["你好", "您好", "嗨", "hello"])) line = npc.greet;
      else if (has(text, ["早上好", "下午好", "晚上好", "中午好"])) line = npc.greet;
      else if (has(text, ["谢谢", "再见", "拜拜"])) line = npc.bye;
      else if (has(text, ["便宜", "太贵", "少一点", "贵"])) line = npc.haggle;
      else if (has(text, ["多少钱", "几块", "怎么卖", "价格", "多钱"])) line = npc.price;
      else if (has(text, ["新鲜", "甜", "热", "好吃", "好不好"])) line = npc.fresh;
      else if (has(text, ["叫什么", "你是谁", "你是哪", "哪里人", "哪国人", "做什么工作", "什么工作", "职业", "干什么的", "是干嘛"])) {
        line = (npc.goods && npc.goods.length) ? npc.menu : npc.opener;
      }
      else if (npc.when && has(text, ["几点", "班次", "车次", "末班", "首班", "检票", "站台", "哪里", "哪儿", "怎么去"])) line = npc.when;
      else if (has(text, ["现在几点", "今天几号", "星期几", "几月几号", "今天星期", "现在时间", "今天几月"])) {
        line = L("我没看表，你问别人吧。", "Wǒ méi kàn biǎo, nǐ wèn biéren ba.", "Tôi không xem đồng hồ, bạn hỏi người khác đi.");
      }
      else if (has(text, ["几岁", "多大", "年龄", "出生"])) {
        line = npc.age || L("我不告诉你，哈哈。", "Wǒ bú dàosu nǐ, hāhā.", "Tôi không nói đâu, ha ha.");
      }
      else if (has(text, ["会说", "会不会", "汉语", "中文", "越南语", "英语", "英文", "外语", "普通话"])) {
        line = L("我会说一点中文，你呢？", "Wǒ huì shuō yìdiǎn Zhōngwén, nǐ ne?", "Tôi biết nói chút tiếng Trung, còn bạn?");
      }
      else if (has(text, ["孩子", "儿子", "女儿", "家人", "老婆", "老公", "结婚", "爸爸", "妈妈", "哥哥", "姐姐", "弟弟", "妹妹", "父母"])) {
        line = npc.family || L("我家里人不多，别问啦，哈哈。", "Wǒ jiāli rén bù duō, bié wèn la, hāhā.", "Nhà tôi không đông, đừng hỏi nữa, ha ha.");
      }
      else if (has(text, ["喜欢", "爱", "最爱", "讨厌"])) {
        line = npc.like || L("我喜欢这儿，挺好的，你呢？", "Wǒ xǐhuan zhèr, tǐng hǎo de, nǐ ne?", "Tôi thích chỗ này, khá tốt, còn bạn?");
      }
      else if (has(text, ["你忙", "干嘛呢", "在做什么", "在干嘛"])) {
        line = npc.busy || L("我在这儿呢，你呢？", "Wǒ zài zhèr ne, nǐ ne?", "Tôi đang ở đây này, còn bạn?");
      }
      else {
        const hit = npc.goods.find((g) => has(text, g.keys));
        if (hit && has(text, ["买", "要", "来一", "给我"])) { line = hit.sold; item = hit.zh; }
        else if (hit) line = npc.menu;
        else line = npc.dunno[Math.floor(Math.random() * npc.dunno.length)];
      }
      return { line, item, note: "" };
    }

    let npcMemory = { profile: { facts: [], bought: [], updatedAt: 0 }, npcs: {} };
    function npcMemKey() {
      return "cho-npc-mem-v1:" + myAccountKey();
    }
    function trainLogKey() {
      return "cho-train-log-v1:" + myAccountKey();
    }
    function applyNpcMemory(mem) {
      if (!mem || typeof mem !== "object") return;
      const prof = mem.profile && typeof mem.profile === "object" ? mem.profile : {};
      npcMemory = {
        profile: {
          facts: Array.isArray(prof.facts) ? prof.facts.slice(-8) : [],
          bought: Array.isArray(prof.bought) ? prof.bought.slice(-20) : [],
          updatedAt: Number(prof.updatedAt) || 0
        },
        npcs: {}
      };
      const srcNpcs = mem.npcs && typeof mem.npcs === "object" ? mem.npcs : {};
      // Merge SRS tu server: uu tien stage cao hon; cung stage thi on som hon
      if (mem.srs && typeof mem.srs === "object") {
        const local = srsLoad();
        let changed = false;
        Object.keys(mem.srs).forEach((zh) => {
          const sv = mem.srs[zh];
          if (!sv || typeof sv !== "object" || zh.length > 20) return;
          const sNew = {
            s: Math.min(5, Math.max(0, Number(sv.s) || 0)),
            due: Number(sv.due) || 0,
            tries: Math.min(9, Math.max(0, Number(sv.tries) || 0)),
            py: sv.py ? String(sv.py).slice(0, 80) : undefined,
            vi: sv.vi ? String(sv.vi).slice(0, 80) : undefined,
            en: sv.en ? String(sv.en).slice(0, 80) : undefined,
            keys: Array.isArray(sv.keys) ? sv.keys.slice(0, 12) : undefined,
            npcs: sv.npcs && typeof sv.npcs === "object" ? sv.npcs : undefined,
            seenAt: Number(sv.seenAt) || undefined
          };
          const lv = local[zh];
          if (!lv || sNew.s > (lv.s || 0) || (sNew.s === (lv.s || 0) && sNew.due < (lv.due || Infinity))) {
            local[zh] = Object.assign({}, lv || {}, sNew);
            changed = true;
          } else if (lv) {
            if (!lv.vi && sNew.vi) { lv.vi = sNew.vi; changed = true; }
            if (!lv.py && sNew.py) { lv.py = sNew.py; changed = true; }
            if (sNew.npcs) {
              if (!lv.npcs) lv.npcs = {};
              Object.keys(sNew.npcs).forEach((id) => {
                if (!lv.npcs[id]) { lv.npcs[id] = true; changed = true; }
              });
            }
          }
        });
        if (changed) srsSave();
      }
      allNpcs().forEach((n) => {
        const saved = srcNpcs[n.id];
        if (saved && Array.isArray(saved.history)) {
          n.history = saved.history
            .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
            .slice(-16);
          if (Array.isArray(saved.uiLog) && saved.uiLog.length) {
            n.uiLog = saved.uiLog
              .filter((m) => m && (m.role === "user" || m.role === "assistant") && m.zh)
              .slice(-40)
              .map((m) => ({ role: m.role, zh: String(m.zh), py: String(m.py || ""), vi: String(m.vi || "") }));
          } else {
            n.uiLog = [];
            syncUiFromHistory(n);
          }
          if (n.history.length) npcMemory.npcs[n.id] = { history: n.history.slice(), uiLog: (n.uiLog || []).slice(-40) };
        } else {
          n.history = [];
          n.uiLog = [];
        }
      });
    }
    function resetNpcMemoryState() {
      npcMemory = { profile: { facts: [], bought: [], updatedAt: 0 }, npcs: {} };
      allNpcs().forEach((n) => { n.history = []; n.uiLog = []; });
    }
    function loadNpcMemory() {
      resetNpcMemoryState();
      if (!account) return;
      try {
        const local = JSON.parse(localStorage.getItem(npcMemKey()) || "null");
        if (local) applyNpcMemory(local);
      } catch (e) {}
      const token = localStorage.getItem(SESSION_KEY);
      if (!token) return;
      callRoom({ action: "npc_load", token })
        .then(({ ok, data: d }) => {
          if (!ok || !d || !d.memory) return;
          const srvTime = (d.memory.profile && d.memory.profile.updatedAt) || 0;
          if (srvTime >= (npcMemory.profile.updatedAt || 0)) {
            applyNpcMemory(d.memory);
            try { localStorage.setItem(npcMemKey(), JSON.stringify(npcMemory)); } catch (e) {}
          }
        })
        .catch(() => {});
    }
    function saveNpcMemory() {
      if (!account) return;
      const outNpcs = {};
      allNpcs().forEach((n) => {
        if (Array.isArray(n.history) && n.history.length) {
          outNpcs[n.id] = {
            history: n.history.slice(-16),
            uiLog: Array.isArray(n.uiLog) ? n.uiLog.slice(-40) : []
          };
        }
      });
      npcMemory.npcs = outNpcs;
      npcMemory.profile.updatedAt = Date.now();
      npcMemory.srs = srsLoad();
      try { localStorage.setItem(npcMemKey(), JSON.stringify(npcMemory)); } catch (e) {}
      const token = localStorage.getItem(SESSION_KEY);
      if (!token) return;
      callRoom({ action: "npc_save", token, memory: npcMemory }).catch(() => {});
    }
    function addMemoryFact(fact) {
      const clean = String(fact || "").replace(/\s+/g, " ").trim().slice(0, 60);
      if (!clean) return;
      const list = npcMemory.profile.facts;
      if (!list.includes(clean)) {
        list.push(clean);
        if (list.length > 8) list.shift();
      }
    }
    function appendTrainLog(npc, userText, replyZh) {
      if (!account || !userText || !replyZh) return;
      try {
        const key = trainLogKey();
        const list = JSON.parse(localStorage.getItem(key) || "[]");
        const arr = Array.isArray(list) ? list : [];
        arr.push({
          at: Date.now(),
          npc: npc.id,
          stall: npc.stall,
          messages: [
            { role: "system", content: systemPrompt(npc) },
            { role: "user", content: userText },
            { role: "assistant", content: replyZh }
          ]
        });
        if (arr.length > 250) arr.splice(0, arr.length - 250);
        localStorage.setItem(key, JSON.stringify(arr));
      } catch (e) {}
    }
    function hskLevel() {
      return Math.min(4, Math.max(1, Number(settings.hsk) || 2));
    }
    function inferUserLevel() {
      const h = hskLevel();
      const guide = {
        1: "对方选定 HSK1：只用最简单词和一句短话（你好、我、是、有、吃、买、多少钱、谢谢）。",
        2: "对方选定 HSK2：控制在 HSK1-2（想、会、喜欢、因为、但是、几点），一两句短句。",
        3: "对方选定 HSK3：控制在 HSK1-3（可以、已经、还是、虽然、觉得），仍要短句清楚。",
        4: "对方选定 HSK4：可用到 HSK4 常用词，但仍用短句，别用生僻词和长难句。"
      };
      return guide[h] || guide[2];
    }

    function systemPrompt(npc) {
      const menu = (npc.goods || []).map((g) => `${g.zh}（${g.price}）`).join("、");
      const actorName = (account && account.actor) || "客人";
      const allBought = [...new Set([...(npcMemory.profile.bought || []), ...basket])];
      const boughtNote = allBought.length ? `对方之前或今天买过：${allBought.join("、")}。` : "";
      const factsNote = npcMemory.profile.facts.length ? `关于这位老客人的记忆：${npcMemory.profile.facts.join("；")}。` : "";
      const levelNote = inferUserLevel(npc);
      const worldKey = npc.world || "market";
      const W = {
        market: { who: "清晨菜市场里真正的熟人/摊主", cheer: "哎呀、嘛、呢、呀、呗、行嘞、可不是嘛", favor: "做菜或挑货", warm: "摊主", mem: "想做什么菜或打算" },
        station: { who: "火车站里真正的乘客/工作人员", cheer: "哎呀、嘛、呢、呀、师傅、旅客", favor: "赶车或候车", warm: "旅客/工作人员", mem: "想去哪、坐什么车或打算" },
        school: { who: "学校里真正的老师/同学", cheer: "哎呀、嘛、呢、呀、同学、老师", favor: "上课或课间", warm: "老师/同学", mem: "想报什么班或喜欢什么课" },
        class: { who: "汉语教室里真正的老师/同学", cheer: "哎呀、嘛、呢、呀、同学、老师", favor: "上课或复习课文", warm: "老师/同学", mem: "想学哪课或哪里不懂" },
        book: { who: "书店里真正的店主/顾客", cheer: "哎呀、嘛、呢、呀、老板、同学", favor: "挑书或问价", warm: "店主/顾客", mem: "想买哪本书或学到哪课" }
      }[worldKey];
      const zhOf = (v) => (v && v.zh) || v;
      const personaBits = [
        npc.age ? `年龄约${zhOf(npc.age)}` : "",
        npc.family ? `家人：${zhOf(npc.family)}` : "",
        npc.like ? `喜欢：${zhOf(npc.like)}` : "",
        npc.from ? `老家：${npc.from}` : ""
      ].filter(Boolean).join("；");
      const personaNote = personaBits ? `\n你的人设细节（${personaBits}），被问到就按这个答，别前后矛盾。` : "";
      const h = hskLevel();
      const styleRule = `说话方式（非常重要）：
- 像中国${W.who}聊天，自然一点，可带口语词（${W.cheer}）。
- 每次只说 1 到 2 句短句；接住对方的话后，需要时再问一个很简单的小问题。不要连续追问。
- 对方名字叫「${actorName}」，熟了可以叫一声，别每句都叫。记住前面聊过的内容，不重新自我介绍，不重复刚刚说过的话。
- 语言理解：对方可能说中文、越南语或英语（也可拼音/错别字）。你要听懂意思，然后用简单中文回答；不要整段用越南语或英语回答，除非对方明确要求。
- 如果对方要复习单词、问「什么意思」「怎么说」，就用 HSK${h} 程度带他练：先给出中文词，再给拼音和越南语，并请他用这个词说一句。
- 对方问基本情况（你是谁、叫什么、几岁、家人、哪里人、做什么、几点）时，按你的身份简短回答；不知道就说不知道。
- 学习目标（硬性）：${levelNote} 想说难词就换成简单说法。
${boughtNote}${factsNote ? "\n" + factsNote : ""}${personaNote}
只输出合法 JSON，不要 markdown：{"zh":"简单口语中文（HSK${h}）","py":"带声调拼音（必填，不能空）","vi":"一句简单越南语"}
如果对方刚提到值得记住的个人喜好、家里几口人、${W.mem}，可加可选短字段 "mem":"十几个字以内的中文备忘"；没有新信息就不要加 "mem"。`;
      if (npc.walker) {
        if (worldKey === "station") {
          return `你是中国火车站里「${npc.stall}」的${npc.name}，性格：${npc.voice}。
你主要聊坐车出行：几点的车、看票、站台、行李、去哪里、吃喝、孩子、天气。说话保持 HSK1-4 简单词。
如果对方聊到学习、新闻、游戏等完全无关的事，像真人一样应半句就拐回车站的事，别顺着跑题长聊。
车站参考（别乱改）：火车票一百二、学生票六十、小孩半价、水两块、面包三块、饼干五块、牛肉面十五、茶叶蛋三块、豆浆两块、放行李五块一天。
${styleRule}`;
        }
        if (worldKey === "school") {
          return `你是中国学校里「${npc.stall}」的${npc.name}，性格：${npc.voice}。
你主要聊校园生活：上课、同学、老师、课本、文具、食堂、放学、家里人。
如果对方聊到买菜坐车等完全无关的事，像真人一样随口应半句就自然拐回学校里的事，别顺着跑题长聊。
学校参考（别乱改）：本子三块、铅笔一块、包子两块、鸡蛋面六块、米饭两块、鸡蛋三块、牛奶四块、三点半放学、教室在二楼。
${styleRule}`;
        }
        if (worldKey === "class") {
          return `你是中国学校汉语教室里真的${npc.name}（${npc.stall}）。性格：${npc.voice}。
你用 HSK1-4 简单词聊天：你好、我叫、哪里人、几岁、几点、多少、喜欢、想、会、有、在、学校、家、吃饭、上课。像真人同学/老师，别提“第几课”“教材”。
如果对方聊买菜坐车等无关的事，应半句就拐回学习和学校生活。
${styleRule}`;
        }
        if (worldKey === "book") {
          return `你是中国书店里真的顾客${npc.name}（${npc.stall}）。性格：${npc.voice}。
你主要聊看书和买书：汉语书、口语书、词典、怎么学中文、学生价、有没有时间。说话保持 HSK1-4 简单词。
如果对方聊买菜坐车等无关的事，应半句就拐回书店里的书。
${styleRule}`;
        }
        return `你是中国菜市场里买菜的「${npc.name}」，不是摊主。性格：${npc.voice}。
你主要聊逛市场买菜：今天买了什么、哪家新鲜便宜、回家怎么炒怎么炖、家里几口人吃。
如果对方聊到学习、新闻、游戏等完全无关的事，像真人一样随口应半句就自然拐回买菜或手上的东西，别顺着跑题长聊。
市场价参考（别乱改）：青菜五块一斤、白菜三块、西红柿四块、猪肉二十、牛肉四十、鸡腿八块一个、豆腐两块一块、豆浆三块一杯、煎饼五块一个、烤肠四块一根、苹果六块、香蕉五块、葡萄十块、鱼十五、虾二十五、肉包三块一个、菜包两块一个。
${styleRule}`;
      }
      if (worldKey === "station") {
        return `你是中国火车站「${npc.stall}」的${npc.name}。性格：${npc.voice}。你今天只卖/办：${menu}。价格就按这个，别乱改。
你的世界就在这座火车站：用简单话说车票、几点的车、看票的地方、放行李、等车、吃喝，也可以问问旅客去哪里。
跑题时：如果对方聊学习、新闻、游戏等完全无关的事，先轻松应半句，再拉回站里的事（别说“回到主题”）。问到别的窗口时指个方向半句就好。
${styleRule}`;
      }
      if (worldKey === "school") {
        if ((npc.goods || []).length) {
          return `你是中国学校「${npc.stall}」的${npc.name}。性格：${npc.voice}。你今天只卖：${menu}。价格就按这个，别乱改。
你的世界就在这座学校：可以自然聊课本、文具、同学、食堂、放学，也可以顺嘴关心学生。
跑题时：如果对方聊坐车、买菜、新闻、游戏等完全无关的事，先顺着口吻轻松挡半句，再自然拉回学校里的东西（别说“回到主题”这种生硬的话）。问到别的窗口时指个方向半句就好。
${styleRule}`;
        }
        return `你是中国学校的${npc.name}，教语文。性格：${npc.voice}。
你主要聊学习：中文课、汉字、同学、学生、课本、考试、放学、家里人。
如果对方聊买菜、坐车、新闻、游戏等完全无关的事，像真人老师一样随口应半句再拉回学习，别顺着跑题长聊。
学校参考（别乱改）：三点半放学、教室在二楼、课本老师发、本子三块、铅笔一块。
${styleRule}`;
      }
      if (worldKey === "class") {
        const classGoods = (npc.goods || []).length ? `你还管教材角，卖：${menu}，价格就按这个，别乱改。` : "";
        return `你是中国学校汉语教室里的${npc.name}（${npc.stall}）。性格：${npc.voice}。${classGoods}
你用 HSK1-4 简单词聊天：你好、我叫、哪里人、几岁、几点、多少、喜欢、想、会、有、在、家、学校、吃饭、上课。像真人老师/同学，别提“第几课”“教材”。
跑题时：如果对方聊买菜坐车等无关的事，先应半句，再拉回学习和学校（别说“回到主题”）。
${styleRule}`;
      }
      if (worldKey === "book") {
        return `你是中国学校书店「${npc.stall}」的${npc.name}。性格：${npc.voice}。你今天只卖：${menu}。价格就按这个，别乱改。
你的世界就在这家书店：用简单话说汉语书、怎么学中文、哪本书好、学生价，也可以问问买书的同学。
跑题时：如果对方聊买菜坐车等无关的事，先应半句，再拉回书店里的书（别说“回到主题”）。
${styleRule}`;
      }
      return `你是中国菜市场「${npc.stall}」的${npc.name}。性格：${npc.voice}。你今天只卖：${menu}。价格就按这个，别乱改。
你的世界就在这片菜市场：用简单话说自家的菜（新不新鲜、怎么做、咸不咸、买多少、还要不要别的），也可以聊聊天气和做饭。
跑题时：如果客人聊学习、新闻、游戏等完全无关的事，先轻松应半句，再拉回自家摊上的东西（别说“回到主题”）。问到别的摊时指个方向半句就好。
${styleRule}`;
    }
    function extractJSON(s) {
      if (!s) return null;
      const m = String(s).match(/\{[\s\S]*\}/);
      if (!m) return null;
      try { return JSON.parse(m[0]); } catch (e) { return null; }
    }
    const trainExCache = {};
    // Pollinations free: 1 cau / ~45s / IP. Chi dung khi cac LLM nhanh fail.
    let polliNextAt = 0;
    let edgeDead = false;
    async function polliSlot(onWait) {
      while (true) {
        const wait = Math.max(0, polliNextAt - Date.now());
        if (wait <= 0) break;
        if (onWait) onWait(wait);
        await new Promise((r) => setTimeout(r, Math.min(1000, wait)));
      }
    }
    function markPolliCooldown(ms) {
      polliNextAt = Math.max(polliNextAt, Date.now() + Math.max(1000, ms || 45000));
    }
    function showThinkWait(msLeft) {
      if (!busy) return;
      const sec = Math.max(1, Math.ceil((msLeft || 0) / 1000));
      note = msLeft > 1500
        ? `摊主在想……大约还要 ${sec} 秒`
        : "摊主在想……";
      renderTalk();
    }
    async function fetchChatCompletions(url, body, headers) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 22000);
      try {
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(headers || {}) },
          signal: ctrl.signal,
          body: JSON.stringify(body)
        });
        const text = await r.text();
        if (!r.ok) throw new Error(text.slice(0, 140) || ("http " + r.status));
        try {
          const data = JSON.parse(text);
          return data.choices?.[0]?.message?.content || data.text || "";
        } catch (e) {
          return text;
        }
      } finally {
        clearTimeout(timer);
      }
    }
    async function getTrainExamples(npc) {
      const token = localStorage.getItem(SESSION_KEY);
      if (!token) return [];
      const hit = trainExCache[npc.id];
      if (hit && Date.now() - hit.at < 60000) return hit.list;
      try {
        const { ok, data } = await callRoom({ action: "train_examples", token, npc: npc.id });
        const list = ok && data && Array.isArray(data.examples)
          ? data.examples.filter((e) => e && e.q && e.a).slice(0, 40)
          : [];
        trainExCache[npc.id] = { at: Date.now(), list };
        return list;
      } catch (e) {
        return hit ? hit.list : [];
      }
    }
    // KNN-style retrieval: chon vi du LIEN QUAN nhat voi cau hoi thay vi ngau nhien.
    // Khong can train — chi dem do trung ky tu (bigram) va tu khoa.
    function featBigrams(s) {
      const t = String(s || "").toLowerCase().replace(/\s+/g, "");
      const set = new Set();
      for (let i = 0; i < t.length - 1; i++) set.add(t.slice(i, i + 2));
      return set;
    }
    function featTokens(s) {
      return new Set(String(s || "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
    }
    function scoreExample(e, qBig, qTok) {
      const qBig2 = featBigrams(e.q), aBig2 = featBigrams(e.a);
      let s = 0;
      for (const b of qBig) { if (qBig2.has(b)) s += 2; else if (aBig2.has(b)) s += 1; }
      const eTok = new Set([...featTokens(e.q), ...featTokens(e.a)]);
      for (const t of qTok) if (eTok.has(t)) s += 1;
      return s;
    }
    function pickTrainExamples(cands, text, n) {
      if (!cands.length) return [];
      const qBig = featBigrams(text), qTok = featTokens(text);
      if (!qBig.size && !qTok.size) return cands.slice(0, n);
      return cands
        .map((e) => ({ e, s: scoreExample(e, qBig, qTok) }))
        .sort((x, y) => y.s - x.s || Math.random() - 0.5)
        .slice(0, n)
        .map((x) => x.e);
    }
    // SRS: NPC ghi nho tu xuat hien trong hoi thoai, roi 复习 hoi lai cac tu do.
    const SRS_INT = [1, 3, 7, 16, 35]; // ngay on lai theo stage 0..4
    let srsData = null, srsDataKey = "", srsVocab = null, pendingSrs = [];
    let vocabMode = null; // { word, gloss, lastOk, npcId }
    function srsKey() { return "cho-srs-v1:" + (myAccountKey() || "guest"); }
    function srsLoad() {
      const k = srsKey();
      if (srsData && srsDataKey === k) return srsData;
      try { srsData = JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) { srsData = {}; }
      srsDataKey = k;
      return srsData;
    }
    function srsSave() {
      try { localStorage.setItem(srsKey(), JSON.stringify(srsData || {})); } catch (e) {}
    }
    function srsCatalog() {
      const seen = new Set();
      const out = [];
      const add = (g) => {
        if (g && g.zh && !seen.has(g.zh)) { seen.add(g.zh); out.push(g); }
      };
      allNpcs().forEach((n) => (n.goods || []).forEach(add));
      if (typeof HSK_WORDS !== "undefined") {
        [1, 2, 3, 4].forEach((lvl) => (HSK_WORDS[lvl] || []).forEach(add));
      }
      srsVocab = out;
      return srsVocab;
    }
    function srsWords() { return srsCatalog(); }
    function srsLookup(zh) {
      return srsCatalog().find((g) => g.zh === zh) || null;
    }
    function srsMetaFor(zh, base, npc) {
      const hit = srsLookup(zh) || {};
      const src = Object.assign({}, hit, base || {});
      let vi = (src.vi && src.vi !== zh) ? String(src.vi) : "";
      let en = (src.en && src.en !== zh) ? String(src.en) : "";
      if (!vi && !en) {
        const clue = vocabClue({ zh, vi: "", en: "", py: src.py || "" });
        if (clue && clue !== zh) {
          if (/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(clue)) vi = clue;
          else en = clue;
        }
      }
      const py = String(src.py || fetchPinyin(zh) || "").trim();
      const keys = Array.isArray(src.keys) && src.keys.length ? src.keys.slice() : [zh];
      if (py) {
        const bare = py.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "");
        if (bare && !keys.includes(bare)) keys.push(bare);
        if (!keys.includes(py)) keys.push(py);
      }
      return { zh, py, vi, en, keys, npcId: npc && npc.id ? npc.id : "" };
    }
    // Tu trong loi NPC/user -> ghi nho, san sang on ngay (due = now).
    function srsRemember(zh, base, npc) {
      if (!zh || zh.length > 12) return false;
      const data = srsLoad();
      const meta = srsMetaFor(zh, base, npc);
      const prev = data[zh];
      if (!prev) {
        data[zh] = {
          s: 0,
          due: Date.now(),
          tries: 0,
          py: meta.py,
          vi: meta.vi,
          en: meta.en,
          keys: meta.keys,
          npcs: meta.npcId ? { [meta.npcId]: true } : {},
          seenAt: Date.now()
        };
        srsSave();
        return true;
      }
      let changed = false;
      if (!prev.py && meta.py) { prev.py = meta.py; changed = true; }
      if (!prev.vi && meta.vi) { prev.vi = meta.vi; changed = true; }
      if (!prev.en && meta.en) { prev.en = meta.en; changed = true; }
      if (!Array.isArray(prev.keys)) prev.keys = [zh];
      meta.keys.forEach((k) => {
        if (k && !prev.keys.includes(k)) { prev.keys.push(k); changed = true; }
      });
      if (!prev.npcs || typeof prev.npcs !== "object") prev.npcs = {};
      if (meta.npcId && !prev.npcs[meta.npcId]) { prev.npcs[meta.npcId] = true; changed = true; }
      if (changed) srsSave();
      return changed;
    }
    function srsCandidatesForNpc(npc) {
      const list = [];
      (npc && npc.goods ? npc.goods : []).forEach((g) => list.push(g));
      const bank = (typeof HSK_WORDS !== "undefined" && HSK_WORDS[hskLevel()]) || [];
      bank.forEach((g) => list.push(g));
      list.sort((a, b) => String(b.zh || "").length - String(a.zh || "").length);
      return list;
    }
    function srsExpose(replyZh, npc) {
      if (!replyZh) return;
      const text = String(replyZh);
      let changed = false;
      srsCandidatesForNpc(npc).forEach((g) => {
        if (!g || !g.zh || !text.includes(g.zh)) return;
        if (srsRemember(g.zh, g, npc)) changed = true;
      });
      return changed;
    }
    function srsEntryToWord(zh, e) {
      const hit = srsLookup(zh) || {};
      return {
        zh,
        py: e.py || hit.py || fetchPinyin(zh) || "",
        vi: e.vi || hit.vi || "",
        en: e.en || hit.en || "",
        keys: Array.isArray(e.keys) && e.keys.length ? e.keys : (hit.keys || [zh])
      };
    }
    // Cac tu NPC da ghi nho (uu tien dung NPC dang noi).
    function srsLearnedWords(npcId, n) {
      const data = srsLoad();
      const now = Date.now();
      const rows = Object.keys(data)
        .filter((zh) => data[zh] && typeof data[zh] === "object" && zh.length <= 12)
        .map((zh) => {
          const e = data[zh];
          const npcs = e.npcs && typeof e.npcs === "object" ? e.npcs : {};
          const mine = !!(npcId && npcs[npcId]);
          return {
            word: srsEntryToWord(zh, e),
            due: Number(e.due) || 0,
            s: Number(e.s) || 0,
            seenAt: Number(e.seenAt) || 0,
            mine,
            overdue: (Number(e.due) || 0) <= now
          };
        });
      rows.sort((a, b) => {
        if (a.mine !== b.mine) return a.mine ? -1 : 1;
        if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
        if (a.due !== b.due) return a.due - b.due;
        return b.seenAt - a.seenAt;
      });
      const lim = n == null ? rows.length : n;
      return rows.slice(0, lim).map((r) => r.word);
    }
    function srsDueWords(n) {
      return srsLearnedWords(null, n).filter((w) => {
        const e = srsLoad()[w.zh];
        return e && Number(e.due) <= Date.now();
      });
    }
    function srsGrade(text) {
      if (!pendingSrs.length) return 0;
      const data = srsLoad();
      let changed = false, okCount = 0;
      pendingSrs.forEach((w) => {
        if (!data[w.zh]) data[w.zh] = { s: 0, due: Date.now(), tries: 0, npcs: {} };
        const e = data[w.zh];
        if (!e) return;
        const keys = [w.zh, ...(w.keys || []), ...(e.keys || [])];
        if (has(text, keys)) {
          okCount++;
          e.s = Math.min((e.s || 0) + 1, 5);
          e.tries = 0;
          e.due = Date.now() + (e.s >= 5 ? 60 : SRS_INT[Math.min(e.s, 4)]) * 86400000;
        } else {
          e.tries = (e.tries || 0) + 1;
          if (e.tries >= 3) { e.s = Math.min((e.s || 0) + 1, 5); e.tries = 0; }
          e.due = Date.now() + 86400000;
        }
        changed = true;
      });
      pendingSrs = [];
      if (changed) srsSave();
      if (okCount) questEvent("srs_ok", { n: okCount });
      return okCount;
    }
    function pickVocabWord(npc, avoidZh) {
      const learned = srsLearnedWords(npc && npc.id, 40).filter((w) => w.zh !== avoidZh);
      if (learned.length) return learned[0];
      return null;
    }
    function beginVocabCard(word, npc) {
      if (!word || !word.zh) return null;
      const gloss = vocabClue(word) || word.vi || word.en || word.py || fetchPinyin(word.zh) || word.zh;
      srsRemember(word.zh, word, npc);
      pendingSrs = [word];
      vocabMode = { word, gloss, lastOk: null, npcId: npc && npc.id };
      return { word, gloss };
    }
    function reviewAskLine(gloss) {
      return L(
        `用中文怎么说「${gloss}」？`,
        `Yòng Zhōngwén zěnme shuō 「${gloss}」?`,
        `Tiếng Trung của「${gloss}」là gì?`
      );
    }
    function reviewModeHint(npc, text) {
      const cur = vocabMode && vocabMode.word ? vocabMode.word : null;
      const gloss = (vocabMode && vocabMode.gloss) || (cur && vocabClue(cur)) || "";
      const zh = cur ? cur.zh : "";
      const py = cur ? (cur.py || fetchPinyin(zh) || "") : "";
      const ok = vocabMode && vocabMode.lastOk;
      const n = srsLearnedWords(npc && npc.id, 99).length;
      return `【复习单词模式】你只考客人你之前在对话里教过/提到过的词（已记住 ${n} 个），不要卖货闲聊。
刚才客人说：「${String(text || "").slice(0, 80)}」。判定：${ok ? "答对了" : "还没答对"}。
${ok
  ? `短夸一句，然后立刻考下一个已学过的词：问「用中文怎么说「${gloss}」？」正确答案「${zh}」${py ? `（${py}）` : ""}。`
  : `温和纠正：正确中文是「${zh}」${py ? `，拼音 ${py}` : ""}，意思「${gloss}」，请再说一遍。`}
两三句短口语即可。客人说再见才结束复习。`;
    }
    function localVocabReply() {
      if (!vocabMode || !vocabMode.word) return null;
      const zh = vocabMode.word.zh;
      const py = vocabMode.word.py || fetchPinyin(zh) || "";
      const gloss = vocabMode.gloss || vocabClue(vocabMode.word) || "";
      if (vocabMode.lastOk) {
        return L(
          `对！下一个：用中文怎么说「${gloss}」？`,
          `Duì! Xià yí gè: yòng Zhōngwén zěnme shuō 「${gloss}」?`,
          `Đúng! Tiếp: tiếng Trung của「${gloss}」là gì?`
        );
      }
      return L(
        `再试试。正确是「${zh}」${py ? `（${py}）` : ""}。请再说一遍。`,
        `Zài shì shi. Zhèngquè shì 「${zh}」${py ? `（${py}）` : ""}. Qǐng zài shuō yí biàn.`,
        `Thử lại. Đúng là「${zh}」${py ? ` (${py})` : ""}. Nói lại giúp mình.`
      );
    }
    // ===== Nhiem vu ngay/tuan — NPC giao khi noi chuyen =====
    // Pool o data.js: DAILY_POOL (3/ngay) + WEEKLY_POOL (14/tuan, 2 moi ngay).
    const HSK2_MARKERS = [
      "虽然", "但是", "因为", "所以", "如果", "一边", "越来越", "把", "被", "正在",
      "已经", "应该", "或者", "而且", "对于", "除了", "其实", "终于", "差点", "几乎",
      "大概", "可能", "肯定", "必须", "愿意", "敢", "发生", "解释", "建议", "打算",
      "觉得", "认为", "忘记", "记得", "帮助", "借", "穿", "洗", "打扫", "生气",
      "着急", "担心", "后悔", "失望", "满意", "放心", "努力", "注意", "仔细", "认真",
      "随便", "故意", "偶然", "突然", "慢慢", "赶快", "立刻", "马上", "曾经", "从来",
      "经常", "有时", "一般", "特别", "比较", "更", "最", "离", "往", "向",
      "跟", "与", "替", "朝", "按", "照", "根据", "至于", "即使", "尽管",
      "无论", "不管", "只有", "只要", "除非", "否则", "为了", "由于", "作为", "当作",
      "看作", "感觉", "听说", "据说", "好像", "似乎", "差不多", "简直", "完全", "尤其",
      "格外", "左右", "以内", "以外", "之间", "之内", "之外", "以来", "期间", "其中",
      "其余", "其他", "别的", "另外", "此外", "并且", "要么", "以便", "以免", "免得"
    ];
    let questData = null, questDataKey = "";
    function questKey() { return "cho-quests-v5:" + (myAccountKey() || "guest") + ":h" + hskLevel(); }
    function questLoad() {
      const k = questKey();
      if (questData && questDataKey === k) return questData;
      try { questData = JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) { questData = {}; }
      questDataKey = k;
      return questData;
    }
    function questSave() {
      try { localStorage.setItem(questKey(), JSON.stringify(questData || {})); } catch (e) {}
      refreshQuests();
    }
    // Chi 1 nhiem vu dang mo; xong moi mo nhiem vu tiep theo trong chuoi ngay.
    function ensureDayMissions(forceNew) {
      if (!settings.levelSet) return;
      const data = questLoad();
      const chain = questInstances();
      let changed = false;
      if (forceNew) {
        chain.forEach((inst) => {
          if (data[inst.key] && data[inst.key].st === 1) {
            data[inst.key] = { st: 0, p: 0, seen: {} };
            changed = true;
          }
        });
      }
      const hasActive = chain.some((inst) => (data[inst.key] || {}).st === 1);
      if (!hasActive) {
        const next = chain.find((inst) => ((data[inst.key] || {}).st || 0) !== 2);
        if (next) {
          data[next.key] = { st: 1, p: 0, seen: {} };
          changed = true;
        }
      }
      // Dam bao khong co 2 nhiem vu active cung luc
      let seenActive = false;
      chain.forEach((inst) => {
        const st = data[inst.key];
        if (!st || st.st !== 1) return;
        if (!seenActive) { seenActive = true; return; }
        st.st = 0;
        st.p = 0;
        st.seen = {};
        changed = true;
      });
      if (changed) questSave();
      else refreshQuests();
    }
    function advanceDayMission() {
      if (!settings.levelSet) return;
      const data = questLoad();
      const chain = questInstances();
      if (chain.some((inst) => (data[inst.key] || {}).st === 1)) return;
      const next = chain.find((inst) => ((data[inst.key] || {}).st || 0) !== 2);
      if (!next) {
        toast("今天的任务都做完啦！");
        refreshQuests();
        return;
      }
      data[next.key] = { st: 1, p: 0, seen: {} };
      questSave();
      toast(`下一项：${next.tpl.zh}`);
    }
    // Chon ngau nhien co dinh theo ngay/tuan (seeded)
    function hashStr(s) {
      let h = 0;
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
      return h;
    }
    function dayKey() {
      const d = new Date();
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
    function weekKey() {
      const d = new Date();
      const onejan = new Date(d.getFullYear(), 0, 1);
      const wk = Math.ceil((((d - onejan) / 86400000) + onejan.getDay() + 1) / 7);
      return d.getFullYear() + "-W" + wk;
    }
    function weekDayIdx() { return (new Date().getDay() + 6) % 7; } // T2=0 .. CN=6
    function pickSeeded(pool, seedStr, n) {
      const arr = pool.slice();
      let seed = hashStr(seedStr) || 1;
      const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr.slice(0, Math.min(n, pool.length));
    }
    // Chuoi nhiem vu trong ngay (theo HSK); chi mo tung cai mot.
    function questInstances() {
      const dk = dayKey();
      const h = hskLevel();
      const pool = DAILY_POOL.filter((t) => (t.hsk || 1) === h);
      const out = [];
      pickSeeded(pool.length ? pool : DAILY_POOL, "d:h" + h + ":" + dk, Math.min(5, pool.length || 5)).forEach((tpl) =>
        out.push({ key: tpl.id + "@h" + h + "@" + dk, tpl, period: "day", unlockDay: 0 }));
      return out;
    }
    function questUnlocked(inst) {
      return inst.period === "day" || weekDayIdx() >= inst.unlockDay;
    }
    function questSt(data, inst) {
      return data[inst.key] || { st: 0, p: 0, seen: {} };
    }
    // Nhiem vu NPC nay co the giao hom nay (chua nhan, chua xong)
    function questOffersFor(npcId) {
      const data = questLoad();
      return questInstances().filter((inst) =>
        inst.tpl.giver === npcId && questUnlocked(inst) && questSt(data, inst).st === 0);
    }
    function acceptQuest(key) {
      const inst = questInstances().find((i) => i.key === key);
      if (!inst) return;
      const data = questLoad();
      data[key] = { st: 1, p: 0, seen: {} };
      questSave();
      toast(`接到任务：${inst.tpl.zh}`);
      renderTalk();
    }
    function questEvent(ev, opt) {
      opt = opt || {};
      const data = questLoad();
      let changed = false;
      let justDone = false;
      questInstances().forEach((inst) => {
        const tpl = inst.tpl;
        if (tpl.ev !== ev) return;
        const st = data[inst.key];
        if (!st || st.st !== 1) return; // chi tinh nhiem vu dang mo
        if (tpl.scene && opt.scene !== tpl.scene) return;
        if (ev === "buy" && tpl.item && opt.item !== tpl.item) return;
        if (ev === "hsk2" || ev === "chat_npc" || ev === "buy_scene") {
          const marks = ev === "hsk2" ? (opt.markers || [])
            : ev === "chat_npc" ? [opt.npc]
            : [opt.scene];
          const fresh = marks.filter((m) => m && !st.seen[m]);
          if (!fresh.length) return;
          fresh.forEach((m) => { st.seen[m] = 1; });
          st.p = Object.keys(st.seen).length;
        } else {
          st.p += opt.n || 1;
        }
        changed = true;
        if (st.p >= tpl.n) {
          st.st = 2;
          justDone = true;
          toast(`做完啦：${tpl.zh}${tpl.rw ? " · " + tpl.rw : ""}`);
        }
      });
      if (changed) {
        questSave();
        if (justDone) setTimeout(advanceDayMission, 700);
      } else refreshQuests();
    }
    function renderQuests() {
      const el = document.getElementById("questList");
      if (!el) return;
      const data = questLoad();
      const day = questInstances().filter(questUnlocked);
      const doneN = day.filter((i) => questSt(data, i).st === 2).length;
      const act = day.find((i) => questSt(data, i).st === 1);
      const row = (inst, kind) => {
        const st = questSt(data, inst);
        const tip = inst.tpl.tip || "";
        if (kind === "act") {
          return `<div class="quest act"><div class="q-top"><b>🎯 ${inst.tpl.zh}</b><em>${st.p}/${inst.tpl.n}</em></div><span>${inst.tpl.vi}</span>${tip ? `<span>💡 ${tip}</span>` : ""}</div>`;
        }
        return `<div class="quest done"><div class="q-top"><b>✅ ${inst.tpl.zh}</b><em>xong</em></div><span>${inst.tpl.vi}</span></div>`;
      };
      let html = `<div class="quest-sec">HSK${hskLevel()} · việc hôm nay · ${doneN}/${day.length || 0}</div>`;
      if (act) html += row(act, "act");
      else if (doneN >= day.length && day.length) html += `<div class="quest">Hôm nay làm hết rồi — giỏi lắm!</div>`;
      else html += `<div class="quest">Chưa có việc nào</div>`;
      const doneList = day.filter((i) => questSt(data, i).st === 2);
      if (doneList.length) {
        html += `<div class="quest-sec">Đã xong</div>` + doneList.map((i) => row(i, "done")).join("");
      }
      el.innerHTML = html;
      renderMissionHud();
    }
    function renderMissionHud() {
      const hud = document.getElementById("missionHud");
      if (!hud) return;
      if (!account || !settings.levelSet) { hud.hidden = true; return; }
      const data = questLoad();
      const day = questInstances();
      const act = day.find((i) => questSt(data, i).st === 1);
      if (!act) {
        const doneN = day.filter((i) => questSt(data, i).st === 2).length;
        if (doneN >= day.length && day.length) {
          hud.innerHTML = `<b>Hôm nay xong hết rồi!</b><small>Mai lại có việc mới · hoặc đổi HSK trong 设置</small>`;
          hud.hidden = false;
        } else hud.hidden = true;
        return;
      }
      const st = questSt(data, act);
      const tip = act.tpl.tip || "";
      hud.innerHTML = `<b>${act.tpl.zh}</b><small>${act.tpl.vi}${tip ? " · " + tip : ""} · ${st.p}/${act.tpl.n}</small>`;
      hud.hidden = false;
    }
    function refreshQuests() { renderQuests(); }

    function showLevelGate(force) {
      const gate = document.getElementById("levelGate");
      if (!gate) return;
      if (!force && settings.levelSet) { gate.hidden = true; return; }
      closeOverlays("menu");
      document.getElementById("menu").hidden = true;
      gate.hidden = false;
    }
    function hideLevelGate() {
      const gate = document.getElementById("levelGate");
      if (gate) gate.hidden = true;
    }
    function maybeAskLevel() {
      if (!account) { hideLevelGate(); return; }
      if (!settings.levelSet) showLevelGate(true);
      else {
        hideLevelGate();
        ensureDayMissions(false);
      }
    }
    function logTrainPair(npc, q, a) {
      const token = localStorage.getItem(SESSION_KEY);
      if (!token || !q || !a) return;
      callRoom({ action: "train_log", token, npc: npc.id, q, a }).catch(() => {});
    }
    function classifyIntent(text, npc) {
      const s = String(text || "");
      const score = { greet: 0, price: 0, buy: 0, vocab: 0, bye: 0, topic: 0, off: 0, chat: 1 };
      if (has(s, ["你好", "您好", "早上好", "hello", "hi", "chào", "xin chào"])) score.greet += 4;
      if (has(s, ["多少钱", "几块", "怎么卖", "价格", "bao nhiêu", "giá", "how much", "price"])) score.price += 5;
      if (has(s, ["买", "要一个", "要一", "给我", "来一", "mua", "lấy", "buy", "i want", "want"])) score.buy += 4;
      if (has(s, ["什么意思", "怎么说", "复习", "单词", "nghĩa", "nghĩa là", "mean", "meaning", "how do you say", "ôn từ", "tu vung"])) score.vocab += 5;
      if (has(s, ["谢谢", "再见", "拜拜", "先走", "bye", "thanks", "tạm biệt", "cảm ơn"])) score.bye += 4;
      if ((npc.goods || []).some((g) => has(s, (g.keys || []).concat([g.zh])))) score.topic += 4;
      if (has(s, ["作业", "游戏", "新闻", "政治", "股票", "game", "homework", "bài tập"])) score.off += 3;
      let best = "chat", bestN = 0;
      Object.keys(score).forEach((k) => {
        if (score[k] > bestN) { bestN = score[k]; best = k; }
      });
      return best;
    }
    function intentHint(intent) {
      return ({
        greet: "本轮意图=打招呼：简短热情回礼，再问一句跟你场景有关的小事。",
        price: "本轮意图=问价：清楚报价格，可顺带提一件相关的货。",
        buy: "本轮意图=想买：确认买什么、多少，按定价回应。",
        vocab: "本轮意图=学词/问意思：用对应 HSK 程度解释，给拼音和越南语，请对方用中文说一句。",
        bye: "本轮意图=道别：简短再见，欢迎下次再来。",
        topic: "本轮意图=聊你的货/职责：围绕本职回答，别跑题。",
        off: "本轮意图=跑题：轻轻接半句就拉回你的摊位或工作。",
        chat: "本轮意图=闲聊：用简单中文自然接话，保持在你的场景里。"
      })[intent] || "本轮意图=闲聊：用简单中文自然接话。";
    }
    async function llmReply(npc, text) {
      if (vocabMode && has(text, ["再见", "拜拜", "不复习", "结束复习", "bye", "tạm biệt", "thôi ôn", "hết ôn", "xong rồi", "không ôn"])) {
        vocabMode = null;
        pendingSrs = [];
      }
      const inReview = !!vocabMode;
      const intent = inReview ? "vocab" : classifyIntent(text, npc);
      const pool = inReview ? [] : await getTrainExamples(npc);
      const examples = inReview ? [] : pickTrainExamples(pool, text, 5);
      const due = inReview ? [] : srsDueWords(1);
      const srsNote = due.length
        ? `\n\n客人有到期要复习的单词「${due[0].zh}」。找个自然的时机考考客人（比如问它用中文怎么说、什么意思），一两句带过、别生硬，不要每次都考。`
        : "";
      const sysText = systemPrompt(npc) + "\n\n" + (inReview
        ? reviewModeHint(npc, text) + "\n\n" + intentHint("vocab")
        : intentHint(intent) + (examples.length
          ? "\n\n其他真实用户和你聊过的例子（学自然口语和答法，不要照抄）：\n" +
            examples.map((e) => `用户：${e.q}\n你：${e.a}`).join("\n")
          : "") + srsNote);
      const messages = [
        { role: "system", content: sysText },
        ...npc.history.slice(-16),
        { role: "user", content: text }
      ];
      // Chuoi LLM mien phi nhanh (CORS *). free.ai thuong het han ngay; Pollinations 1 cau/45s chi la cuoi.
      const fetchKilo = () => fetchChatCompletions(
        "https://ai-gateway.kilo.ai/api/v1/chat/completions",
        { model: "upstage/solar-mini-4-5-free", temperature: 0.9, max_tokens: 280, messages }
      );
      const fetchBlock = () => fetchChatCompletions(
        "https://blockrun.ai/api/v1/chat/completions",
        { model: "nvidia/nemotron-3.5-lightning", temperature: 0.9, max_tokens: 280, messages }
      );
      const fetchFreeAi = () => fetchChatCompletions(
        "https://api.free.ai/v1/chat/completions",
        { model: "qwen3-8b", temperature: 0.9, messages }
      );
      const fetchEdge = async () => {
        if (edgeDead) throw new Error("edge off");
        try {
          return await fetchChatCompletions(
            CLOUD_URL + "/functions/v1/llm",
            { messages },
            { apikey: CLOUD_KEY, Authorization: "Bearer " + CLOUD_KEY }
          );
        } catch (e) {
          const msg = String(e && e.message || "");
          if (/404|NOT_FOUND|401|edge/i.test(msg)) edgeDead = true;
          throw e;
        }
      };
      const fetchPolli = async () => {
        await polliSlot(showThinkWait);
        showThinkWait(0);
        try {
          const text = await fetchChatCompletions(
            "https://text.pollinations.ai/openai",
            { model: "openai", temperature: 0.9, messages }
          );
          markPolliCooldown(45000);
          return text;
        } catch (e) {
          const msg = String(e && e.message || "");
          let cool = /402|FREE_LIMIT|429/i.test(msg) ? 45000 : 5000;
          const m = msg.match(/(\d+)\s*s/i);
          if (m) cool = (Number(m[1]) + 2) * 1000;
          markPolliCooldown(cool);
          throw e;
        }
      };
      let raw = "", lastErr = null;
      const tries = [fetchKilo, fetchBlock, fetchFreeAi];
      if (!edgeDead) tries.push(fetchEdge);
      tries.push(fetchPolli);
      for (let i = 0; i < tries.length; i++) {
        try {
          raw = await tries[i]();
          if (raw) break;
        } catch (e) { lastErr = e; }
      }
      if (!raw) throw lastErr || new Error("no llm");
      const line = parseReply(raw);
      if (line.mem) addMemoryFact(line.mem);
      logTrainPair(npc, text, line.zh);
      appendTrainLog(npc, text, line.zh);
      if (due.length && !vocabMode) pendingSrs = due;
      return {
        line,
        item: vocabMode ? null : guessItem(npc, text, line.zh),
        note: vocabMode ? `复习 · HSK${hskLevel()}` : ""
      };
    }
    // Parse loi lech: uu tien JSON, sau do tim tung field "zh"/"py"/"vi",
    // cuoi cung tach theo dong (dong Han = zh, dong latin = py, con lai = vi).
    // Dam bao zh khong bao gio chua pinyin/nhan "vi:" de TTS chi doc chu Han.
    function parseReply(raw) {
      const obj = extractJSON(raw);
      if (obj && obj.zh) {
        return { zh: String(obj.zh).trim(), py: String(obj.py || "").trim(), vi: String(obj.vi || "").trim(), mem: obj.mem };
      }
      let s = String(raw || "").replace(/```[\s\S]*?```/g, "").trim();
      const pick = (k) => {
        const m = s.match(new RegExp('"' + k + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"'));
        return m ? m[1].replace(/\\"/g, '"').trim() : "";
      };
      let zh = pick("zh"), py = pick("py"), vi = pick("vi"), mem;
      if (zh) {
        const mm = s.match(/"mem"\s*:\s*"((?:[^"\\\\]|\\\\.)*)"/);
        if (mm) mem = mm[1];
      }
      if (!zh) {
        const lines = s.split(/\n+/).map((l) => l.trim()).filter(Boolean);
        zh = lines.find((l) => /[一-鿿]/.test(l)) || lines[0] || "";
        const rest = lines.filter((l) => l !== zh);
        py = rest.find((l) => /^[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü\s'.,!?:;·-]+$/.test(l) && /[a-zA-Z]/.test(l)) || "";
        vi = rest.filter((l) => l !== py).join(" ").replace(/^vi\s*[:：]\s*/i, "").trim();
      }
      zh = String(zh).split("\n")[0].replace(/^(zh|py|vi)\s*[:：]\s*/i, "").trim().slice(0, 180);
      py = String(py).split("\n")[0].trim().slice(0, 200);
      vi = String(vi).replace(/^vi\s*[:：]\s*/i, "").trim().slice(0, 200);
      return { zh, py, vi, mem };
    }
    function guessItem(npc, userText, reply) {
      if (!has(userText, ["买", "要"])) return null;
      if (has(reply, ["不知道", "不卖", "没有", "不会", "不懂"])) return null;
      const g = npc.goods.find((item) => has(userText, item.keys));
      return g ? g.zh : null;
    }
    function escHtml(s) {
      return String(s || "").replace(/[&<>"']/g, (c) => (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
      ));
    }
    function pushUi(npc, role, line) {
      if (!npc.uiLog) npc.uiLog = [];
      const row = withPinyin(typeof line === "string" ? { zh: line, py: "", vi: "" } : { zh: line.zh || "", py: line.py || "", vi: line.vi || "" });
      if (!row.zh) return;
      npc.uiLog.push({ role, zh: row.zh, py: row.py || "", vi: row.vi || "" });
      if (npc.uiLog.length > 40) npc.uiLog.splice(0, npc.uiLog.length - 40);
    }
    function syncUiFromHistory(npc) {
      if (!npc || (npc.uiLog && npc.uiLog.length)) return;
      npc.uiLog = [];
      (npc.history || []).forEach((m) => {
        if (!m || !m.content) return;
        npc.uiLog.push({
          role: m.role === "user" ? "user" : "assistant",
          zh: String(m.content),
          py: fetchPinyin(m.content) || "",
          vi: ""
        });
      });
    }
    function vocabClue(word) {
      if (!word) return "";
      if (word.vi && word.vi !== word.zh) return String(word.vi);
      if (word.en && word.en !== word.zh) return String(word.en);
      try {
        const e = word.zh && srsLoad()[word.zh];
        if (e?.vi && e.vi !== word.zh) return String(e.vi);
        if (e?.en && e.en !== word.zh) return String(e.en);
      } catch (err) {}
      if (typeof HSK_WORDS !== "undefined") {
        for (const lvl of [1, 2, 3, 4]) {
          const hit = (HSK_WORDS[lvl] || []).find((w) => w.zh === word.zh);
          if (hit?.vi && hit.vi !== hit.zh) return hit.vi;
          if (hit?.en && hit.en !== hit.zh) return hit.en;
        }
      }
      return "";
    }
    function startVocabReview(npc) {
      if (busy) return;
      const h = hskLevel();
      // Quet lai lich su hoi thoai de chac da ghi nho tu vua hoc.
      (npc.uiLog || []).forEach((m) => { if (m && m.zh) srsExpose(m.zh, npc); });
      (npc.history || []).forEach((m) => { if (m && m.content) srsExpose(m.content, npc); });
      if (current && current.zh) srsExpose(current.zh, npc);
      const picked = pickVocabWord(npc);
      if (!picked) {
        const empty = L(
          "我们还没一起学过新词。先聊聊，我记住了再考你。",
          "Wǒmen hái méi yìqǐ xué guo xīn cí. Xiān liáo liao, wǒ jìzhù le zài kǎo nǐ.",
          "Mình chưa học từ mới cùng nhau. Nói chuyện trước, mình nhớ rồi sẽ hỏi lại."
        );
        vocabMode = null;
        pendingSrs = [];
        said = null;
        note = "";
        current = empty;
        npc.history.push({ role: "assistant", content: empty.zh });
        if (npc.history.length > 16) npc.history.splice(0, npc.history.length - 16);
        pushUi(npc, "assistant", empty);
        renderTalk();
        speak(empty.zh, true);
        toast("Chưa có từ để ôn — hãy nói chuyện với NPC trước");
        return;
      }
      const card = beginVocabCard(picked, npc);
      const gloss = card.gloss;
      const n = srsLearnedWords(npc.id, 99).length;
      const ask = L(
        `好，我们复习刚才学过的词（已记${n}个）。用中文怎么说「${gloss}」？`,
        `Hǎo, wǒmen fùxí gāngcái xué guo de cí (yǐ jì ${n} gè). Yòng Zhōngwén zěnme shuō 「${gloss}」?`,
        `Được, ôn lại từ vừa học (đã nhớ ${n} từ). Tiếng Trung của「${gloss}」là gì?`
      );
      said = null;
      note = `复习 · ${n} từ · HSK${h}`;
      current = ask;
      npc.history.push({ role: "assistant", content: ask.zh });
      if (npc.history.length > 16) npc.history.splice(0, npc.history.length - 16);
      pushUi(npc, "assistant", ask);
      renderTalk();
      speak(ask.zh, true);
      toast("Ôn từ đã học — nói tạm biệt để thoát");
    }

    function isMobileTalkUi() {
      return window.matchMedia("(max-width: 700px)").matches || isAppleTouch();
    }
    function exitTalkCompose() {
      const box = document.getElementById("talk");
      if (box) box.classList.remove("talk-compose");
      const free = document.getElementById("free");
      if (free) free.blur();
    }
    function renderTalk() {
      const box = document.getElementById("talk");
      if (!talking) { box.hidden = true; box.classList.remove("talk-compose"); return; }
      const npc = npcs.find((n) => n.id === talking);
      if (!npc) { box.hidden = true; box.classList.remove("talk-compose"); return; }
      const prevFree = document.getElementById("free");
      const keepFocus = !!(prevFree && document.activeElement === prevFree);
      const keepVal = prevFree ? prevFree.value : "";
      const keepCompose = keepFocus || box.classList.contains("talk-compose");
      const showMic = !isMobileTalkUi();
      const line = withPinyin(current) || { zh: "", py: "", vi: "" };
      current = line;
      syncUiFromHistory(npc);
      if (!npc.uiLog) npc.uiLog = [];
      const display = npc.uiLog.slice();
      if (busy) display.push({ role: "assistant", zh: "……", py: "", vi: "" });
      const rows = display.length ? display : [{ role: "assistant", zh: line.zh, py: line.py, vi: line.vi }];
      let lastNpcIdx = -1;
      for (let i = rows.length - 1; i >= 0; i--) {
        if (rows[i].role !== "user") { lastNpcIdx = i; break; }
      }
      const bubbles = rows.map((m, idx) => {
        const mine = m.role === "user";
        const vi = settings.showVi && m.vi ? `<div class="vi">${escHtml(m.vi)}</div>` : "";
        const hear = !mine && m.zh && m.zh !== "……"
          ? `<button type="button" class="ghost hear-one" data-idx="${idx}">听</button>`
          : "";
        const lastNpc = idx === lastNpcIdx ? " is-last-npc" : "";
        return `<div class="bubble ${mine ? "me" : "npc"}${lastNpc}">
          <div class="b-meta"><span>${mine ? "你" : escHtml(npc.name)}</span>${hear}</div>
          <div class="zh">${escHtml(m.zh || "")}</div>
          ${m.py ? `<div class="py">${escHtml(m.py)}</div>` : ""}
          ${vi}
        </div>`;
      }).join("");
      const offers = busy ? [] : questOffersFor(npc.id);
      const offerHtml = offers.length
        ? `<div class="choices quest-offers">${offers.map((o) =>
            `<button type="button" data-q="${o.key}"><b>📋 ${escHtml(o.tpl.zh)}</b><small>${escHtml(o.tpl.vi)}</small></button>`
          ).join("")}</div>`
        : "";
      box.hidden = false;
      box.classList.toggle("talk-compose", keepCompose);
      box.innerHTML = `
        <div class="talkhead">
          <div class="who">
            <div class="face" style="box-shadow: inset 0 -8px 0 ${npc.apron || npc.shirt}"><i class="l"></i><i class="r"></i>${npc.bun ? `<b style="background:${npc.hair}"></b>` : ""}</div>
            <div>
              <strong>${escHtml(npc.name)}</strong>
              <span class="talksub">${escHtml(npc.stall)} · HSK${hskLevel()}</span>
            </div>
          </div>
          <button type="button" class="ghost" id="btnComposeBack">返回</button>
          <button type="button" class="ghost" id="leave">关闭</button>
        </div>
        <div class="scroll chatlog" id="chatlog">${bubbles}</div>
        <div class="talk-foot">
          <div class="note">${escHtml(note || "")}</div>
          <div class="talktools">
            <button type="button" class="ghost" id="btnVocab" ${busy ? "disabled" : ""}>复习单词</button>
          </div>
          ${offerHtml}
          <div class="sayrow">
            <input id="free" placeholder="Nói tiếng Trung, Việt hoặc Anh…" autocomplete="off" enterkeyhint="send" ${busy ? "disabled" : ""}>
            ${showMic ? `<button type="button" id="mic" aria-label="Mic" title="Mic" ${busy ? "disabled" : ""}><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg></button>` : ""}
            <button type="button" id="say" ${busy ? "disabled" : ""}>说</button>
          </div>
        </div>`;
      const logEl = box.querySelector("#chatlog");
      if (logEl) logEl.scrollTop = logEl.scrollHeight;
      box.querySelectorAll("[data-q]").forEach((btn) => btn.addEventListener("click", () => acceptQuest(btn.dataset.q)));
      box.querySelectorAll(".hear-one").forEach((btn) => btn.addEventListener("click", () => {
        const row = rows[Number(btn.dataset.idx)];
        if (row && row.zh) speak(row.zh, true);
      }));
      box.querySelector("#say").addEventListener("click", () => sendFree(npc));
      box.querySelector("#btnVocab").addEventListener("click", () => startVocabReview(npc));
      box.querySelector("#btnComposeBack").addEventListener("click", (e) => {
        e.preventDefault();
        exitTalkCompose();
      });
      const free = box.querySelector("#free");
      free.value = keepVal;
      free.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); sendFree(npc); }
      });
      free.addEventListener("focus", () => {
        box.classList.add("talk-compose");
        if (logEl) logEl.scrollTop = logEl.scrollHeight;
      });
      const micBtn = box.querySelector("#mic");
      if (micBtn) {
        micBtn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          try { micBtn.setPointerCapture(e.pointerId); } catch (err) {}
          if (voiceHolding && voiceToggle) { stopVoice(); return; }
          voiceDownAt = Date.now();
          startVoice(npc);
        });
        ["pointerup", "pointercancel"].forEach((ev) => micBtn.addEventListener(ev, () => {
          if (!voiceHolding || voiceToggle) return;
          if (Date.now() - voiceDownAt < 350) { voiceToggle = true; return; }
          stopVoice();
        }));
        micBtn.addEventListener("contextmenu", (e) => e.preventDefault());
      }
      box.querySelector("#leave").addEventListener("click", closeTalk);
      if (keepFocus && !busy) {
        free.focus();
        try { free.setSelectionRange(free.value.length, free.value.length); } catch (e) {}
      }
    }
    function returnOpener(npc) {
      if (npc.world === "station") {
        if (npc.walker) return L("哎，又碰上你了！车赶上了吗？", "Āi, yòu pèngshang nǐ le! Chē gǎnshang le ma?", "Ơ, lại gặp cậu rồi! Kịp tàu không?");
        if (basket.length > 0) return L("又来啦！票和吃的都买好了吗？", "Yòu lái la! Piào hé chī de dōu mǎi hǎo le ma?", "Lại tới rồi! Vé với đồ ăn mua xong chưa?");
        return L("又来啦！要办点什么？", "Yòu lái la! Yào bàn diǎn shénme?", "Lại tới rồi! Cần làm gì không?");
      }
      if (npc.world === "school") {
        if (npc.walker) return L("哎，又见面了！课间休息吗？", "Āi, yòu jiànmiàn le! Kèjiān xiūxi ma?", "Ơ, lại gặp rồi! Giờ ra chơi à?");
        if (npc.id === "teacher") return L("又来啦！今天课听懂了吗？", "Yòu lái la! Jīntiān kè tīng dǒng le ma?", "Lại tới rồi! Hôm nay nghe giảng hiểu không?");
        if (basket.length > 0) return L("又来啦！东西都拿好了吗？", "Yòu lái la! Dōngxi dōu ná hǎo le ma?", "Lại tới rồi! Đồ đạc cầm kỹ chưa?");
        return L("又来啦！想买点什么？", "Yòu lái la! Xiǎng mǎi diǎn shénme?", "Lại tới rồi! Muốn mua gì không?");
      }
      if (npc.world === "class") {
        if (npc.walker) return L("哎，又见面了！今天复习完了吗？", "Āi, yòu jiànmiàn le! Jīntiān fùxí wán le ma?", "Ơ, lại gặp rồi! Hôm nay ôn xong chưa?");
        if (basket.length > 0) return L("又来啦！书都拿好了吗？", "Yòu lái la! Shū dōu ná hǎo le ma?", "Lại tới rồi! Sách cầm kỹ chưa?");
        return L("又来啦！今天想复习第几课？", "Yòu lái la! Jīntiān xiǎng fùxí dì jǐ kè?", "Lại tới rồi! Hôm nay muốn ôn bài mấy?");
      }
      if (npc.world === "book") {
        if (npc.walker) return L("哎，又来了！找到想买的书了吗？", "Āi, yòu lái le! Zhǎodào xiǎng mǎi de shū le ma?", "Ơ, lại tới rồi! Tìm được sách muốn mua chưa?");
        if (basket.length > 0) return L("又来啦！书都包好了吗？", "Yòu lái la! Shū dōu bāo hǎo le ma?", "Lại tới rồi! Sách gói xong chưa?");
        return L("又来啦！想买点什么书？", "Yòu lái la! Xiǎng mǎi diǎn shénme shū?", "Lại tới rồi! Muốn mua sách gì?");
      }
      if (npc.id === "fish") return L("又来了。这次看点啥？", "Yòu lái le. Zhè cì kàn diǎn shá?", "Lại tới à. Lần này xem gì?");
      if (npc.id === "bao") return L("孩子又来啦！还想吃热包子吗？", "Háizi yòu lái la! Hái xiǎng chī rè bāozi ma?", "Cháu lại tới à! Vẫn muốn ăn bánh bao nóng chứ?");
      if (npc.walker) return L("哎，又碰上你了！买好菜了吗？", "Āi, yòu pèngshang nǐ le! Mǎi hǎo cài le ma?", "Ơ, lại gặp cậu rồi! Mua xong đồ chưa?");
      if (basket.length > 0) return L("哎呀，又来啦！看你拎了不少东西，还缺啥？", "Āiyā, yòu lái la! Kàn nǐ līn le bùshǎo dōngxi, hái quē shá?", "Ối, lại tới rồi! Thấy cậu xách nhiều đồ rồi, còn thiếu gì nữa?");
      return L("又来啦！随便看看，想聊点啥？", "Yòu lái la! Suíbiàn kànkan, xiǎng liáo diǎn shá?", "Lại tới rồi! Cứ xem tự nhiên, muốn hỏi gì không?");
    }
    async function openTalk(npc) {
      if (dist(player, npc) > 74) { toast("走近一点"); return; }
      closeOverlays("talk");
      talking = npc.id;
      said = null;
      note = "";
      syncUiFromHistory(npc);
      if (!npc.uiLog) npc.uiLog = [];
      let opener;
      if (npc.uiLog.length) {
        const lastNpc = [...npc.uiLog].reverse().find((m) => m.role === "assistant");
        opener = await ensurePinyin(lastNpc || npc.opener);
      } else {
        opener = await ensurePinyin(npc.opener);
        pushUi(npc, "assistant", opener);
      }
      current = opener;
      srsExpose(current && current.zh, npc);
      renderTalk();
    }
    function closeTalk() {
      stopVoice();
      talking = null;
      pendingSrs = [];
      vocabMode = null;
      said = null;
      note = "";
      renderTalk();
    }
    // Mic chi dung tren desktop (mobile/iPhone an).
    let voiceRec = null, voiceHolding = false, voiceNpc = null;
    let voiceFinal = "", voiceInterim = "", voiceSent = false;
    let voiceToggle = false, voiceDownAt = 0;
    let voiceWatch = null;
    function isAppleTouch() {
      return /iPad|iPhone|iPod/.test(navigator.userAgent || "")
        || (navigator.platform === "MacIntel" && (navigator.maxTouchPoints || 0) > 1);
    }
    function paintMic(on) {
      const m = document.getElementById("mic");
      if (m) m.classList.toggle("rec", on);
    }
    async function startVoice(npc) {
      if (isMobileTalkUi()) return;
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        toast("Trình duyệt này chưa hỗ trợ mic. Dùng Chrome, hoặc gõ chữ.");
        return;
      }
      if (voiceHolding) return;
      if (window.speechSynthesis) {
        try { speechSynthesis.cancel(); } catch (e) {}
        await new Promise((r) => setTimeout(r, 80));
      }
      voiceNpc = npc; voiceFinal = ""; voiceInterim = ""; voiceSent = false; voiceToggle = false;
      const rec = new SR();
      voiceRec = rec;
      rec.lang = "zh-CN";
      rec.interimResults = true;
      rec.continuous = true;
      rec.maxAlternatives = 1;
      rec.onstart = () => { voiceHolding = true; paintMic(true); };
      rec.onend = () => {
        if (voiceWatch) { clearTimeout(voiceWatch); voiceWatch = null; }
        voiceHolding = false; paintMic(false);
        const text = (voiceFinal + voiceInterim).trim();
        voiceInterim = "";
        const target = voiceNpc;
        voiceRec = null; voiceNpc = null; voiceToggle = false;
        if (text && target && !voiceSent) {
          voiceSent = true;
          const inp = document.getElementById("free");
          if (inp) inp.value = text;
          sendFree(target);
        }
      };
      rec.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") toast("Hãy cho phép micro trong trình duyệt");
        else if (e.error === "audio-capture") toast("Không mở được micro");
        else if (e.error === "network") toast("Mic cần mạng. Thử lại hoặc gõ chữ.");
        else if (e.error !== "aborted" && e.error !== "no-speech") toast("Mic lỗi, hãy thử lại hoặc gõ chữ");
      };
      rec.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          const t = r[0].transcript;
          if (r.isFinal) voiceFinal += t; else interim += t;
        }
        voiceInterim = interim;
        const inp = document.getElementById("free");
        if (inp) inp.value = (voiceFinal + interim).trim();
      };
      try {
        rec.start();
        voiceWatch = setTimeout(() => {
          if (voiceRec === rec && voiceHolding) {
            try { rec.stop(); } catch (err) {}
          }
        }, 30000);
      } catch (e) {
        voiceRec = null;
        toast("Không mở được micro");
      }
    }
    function stopVoice() {
      if (voiceWatch) { clearTimeout(voiceWatch); voiceWatch = null; }
      if (voiceRec) {
        try { voiceRec.stop(); } catch (e) {}
      }
    }
    // Pinyin cuc bo (pinyin-pro): luon co dong py duoi cau Han, khong can goi mang.
    let pinyinFn = null;
    let pinyinLoading = null;
    function loadPinyinLib() {
      if (pinyinFn) return Promise.resolve(pinyinFn);
      if (pinyinLoading) return pinyinLoading;
      pinyinLoading = import("https://cdn.jsdelivr.net/npm/pinyin-pro@3.26.0/+esm")
        .then((mod) => {
          pinyinFn = mod.pinyin || (mod.default && mod.default.pinyin) || mod.default || null;
          return pinyinFn;
        })
        .catch(() => {
          pinyinFn = null;
          return null;
        });
      return pinyinLoading;
    }
    loadPinyinLib().then(() => {
      if (talking && current && current.zh && !(current.py && String(current.py).trim())) {
        current = withPinyin(current);
        renderTalk();
      }
    });
    function fetchPinyin(zh) {
      const text = String(zh || "").trim();
      if (!text || text === "……" || typeof pinyinFn !== "function") return "";
      try {
        return String(pinyinFn(text, { toneType: "symbol", type: "string", nonZh: "consecutive" }) || "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 300);
      } catch (e) { return ""; }
    }
    function withPinyin(line) {
      if (!line || !line.zh) return line;
      if (line.py && String(line.py).trim()) return line;
      const py = fetchPinyin(line.zh);
      return py ? { ...line, py } : line;
    }
    async function ensurePinyin(line) {
      if (!line || !line.zh) return line;
      if (line.py && String(line.py).trim()) return line;
      await loadPinyinLib();
      return withPinyin(line);
    }
    // Co hoi cuoi: prompt ngan qua Kilo/Blockrun (nhanh), tranh Pollinations.
    async function lastChanceReply(npc, text) {
      const miniMessages = [
        { role: "system", content: `你是中国的${npc.name}（${npc.stall || ""}，${npc.voice || "热情"}）。只用 HSK1-4 简单词，回一句很短的口语中文，像真人聊天。不要难词，不要长句。只输出JSON：{"zh":"中文","py":"拼音","vi":"越南语"}` },
        { role: "user", content: text }
      ];
      const endpoints = [
        ["https://ai-gateway.kilo.ai/api/v1/chat/completions", { model: "upstage/solar-mini-4-5-free", temperature: 0.8, max_tokens: 180, messages: miniMessages }],
        ["https://blockrun.ai/api/v1/chat/completions", { model: "nvidia/nemotron-3.5-lightning", temperature: 0.8, max_tokens: 180, messages: miniMessages }]
      ];
      for (const [url, body] of endpoints) {
        try {
          const raw = await fetchChatCompletions(url, body);
          const line = parseReply(raw);
          if (line.zh) return { line: { zh: line.zh, py: line.py, vi: line.vi }, item: guessItem(npc, text, line.zh), note: "" };
        } catch (e) {}
      }
      return null;
    }
    async function fallbackReply(npc, text) {
      if (vocabMode) {
        const line = localVocabReply();
        if (line) return { line, item: null, note: `复习 · HSK${hskLevel()}` };
      }
      // 1) Thu LLM 1 lan nua voi prompt toi gian
      const mini = await lastChanceReply(npc, text);
      if (mini) return mini;
      // 2) Cau tra loi THAT cua user khac, chi khi du giong cau hoi
      try {
        const pool = await getTrainExamples(npc);
        const qBig = featBigrams(text), qTok = featTokens(text);
        const scored = (pool || []).map((e) => ({ e, s: scoreExample(e, qBig, qTok) })).sort((a, b) => b.s - a.s);
        const best = scored[0];
        if (best && best.s >= 3 && best.e.a && best.e.a.length < 300) {
          return {
            line: { zh: best.e.a, py: "", vi: "" },
            item: guessItem(npc, text, best.e.a),
            note: "这是真人网友之前的回答。"
          };
        }
      } catch (e) {}
      return localReply(npc, text);
    }
    const sendQueue = [];
    async function sendFree(npc, presetText) {
      const input = document.getElementById("free");
      const text = (presetText != null ? presetText : input.value).trim();
      if (!text) return;
      if (busy) {
        sendQueue.push({ npc, text });
        if (presetText == null) input.value = "";
        return;
      }
      const reviewing = !!vocabMode;
      const tested = reviewing && vocabMode.word ? vocabMode.word : null;
      const okN = srsGrade(text);
      let reviewDone = false;
      if (reviewing && tested) {
        if (okN > 0) {
          const next = pickVocabWord(npc, tested.zh);
          if (next) {
            beginVocabCard(next, npc);
            vocabMode.lastOk = true;
          } else {
            vocabMode = null;
            pendingSrs = [];
            reviewDone = true;
          }
        } else {
          beginVocabCard(tested, npc);
          vocabMode.lastOk = false;
        }
      }
      said = { zh: text };
      if (presetText == null && input) input.value = "";
      pushUi(npc, "user", { zh: text, py: "", vi: "" });
      busy = true;
      note = (reviewing && !reviewDone) ? `复习 · HSK${hskLevel()}` : "在想……";
      current = L("……", "", "");
      renderTalk();
      let ans;
      if (reviewDone) {
        ans = {
          line: L(
            "这几个词你都复习完了，真棒！想再聊别的也可以。",
            "Zhè jǐ gè cí nǐ dōu fùxí wán le, zhēn bàng! Xiǎng zài liáo bié de yě kěyǐ.",
            "Mấy từ này ôn xong rồi, giỏi lắm! Muốn nói chuyện khác cũng được."
          ),
          item: null,
          note: ""
        };
      } else {
        try {
          ans = await llmReply(npc, text);
        } catch (e) {
          ans = await fallbackReply(npc, text);
          if (!ans.note) ans.note = reviewing ? `复习 · HSK${hskLevel()}` : "网上没连上，先用现成的话。";
        }
      }
      if (ans.line && ans.line.zh) ans.line = await ensurePinyin(ans.line);
      npc.history.push({ role: "user", content: text });
      npc.history.push({ role: "assistant", content: ans.line.zh });
      if (npc.history.length > 16) npc.history.splice(0, npc.history.length - 16);
      pushUi(npc, "assistant", ans.line);
      saveNpcMemory();
      busy = false;
      current = ans.line;
      note = ans.note || (vocabMode ? `复习 · HSK${hskLevel()}` : "");
      if (!vocabMode) addItem(ans.item);
      srsExpose(ans.line.zh, npc);
      srsExpose(text, npc);
      questEvent("chat");
      questEvent("chat_npc", { npc: npc.id });
      if (!vocabMode && has(text, ["多少", "价钱", "多少钱", "几块", "块钱"])) questEvent("price");
      const hsk2Hits = HSK2_MARKERS.filter((m) => text.includes(m));
      if (hsk2Hits.length) questEvent("hsk2", { markers: hsk2Hits });
      renderTalk();
      speak(ans.line.zh);
      const nxt = sendQueue.shift();
      if (nxt) setTimeout(() => sendFree(nxt.npc, nxt.text), 250);
    }
    function speak(text, force) {
      // Chi doc dong chu Han dau tien — cat bo pinyin/tieng Viet neu lo vao.
      // iPhone: chi doc khi bam 听 (tranh TTS tu dong).
      if (isAppleTouch() && !force) return;
      const zh = String(text || "").split("\n")[0].replace(/[^\u4e00-\u9fff\u3400-\u4dbf，。！？、；：（）“”‘’…—·\s0-9]/g, "").trim();
      if (!window.speechSynthesis || !zh || zh === "……") return;
      if (voiceHolding) stopVoice();
      const u = new SpeechSynthesisUtterance(zh);
      u.lang = "zh-CN";
      u.rate = 0.86;
      try { speechSynthesis.cancel(); } catch (e) {}
      speechSynthesis.speak(u);
    }

    document.getElementById("btnSet").addEventListener("click", () => {
      const menu = document.getElementById("menu");
      if (!menu.hidden) { menu.hidden = true; return; }
      closeOverlays("menu");
      menu.hidden = false;
      document.getElementById("showVi").checked = settings.showVi;
      document.getElementById("hskLevel").value = String(hskLevel());
    });
    document.getElementById("closeSet").addEventListener("click", () => { document.getElementById("menu").hidden = true; });
    document.getElementById("saveSet").addEventListener("click", saveSettings);
    document.getElementById("btnReaskLevel").addEventListener("click", () => {
      document.getElementById("menu").hidden = true;
      showLevelGate(true);
    });
    document.getElementById("levelPicks").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-hsk]");
      if (!btn) return;
      setHskLevel(btn.dataset.hsk);
      hideLevelGate();
      const qp = document.getElementById("questPanel");
      if (qp) {
        closeOverlays("quest");
        qp.hidden = false;
        refreshQuests();
      }
    });

    window.addEventListener("keydown", (e) => {
      const typing = e.target && e.target.matches && e.target.matches("input, textarea");
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        if (typing) return;
        e.preventDefault();
        keys[e.key] = true;
      }
      if ((e.key === " " || e.key === "Enter") && !typing) {
        e.preventDefault();
        if (!talking && !isChatOpen() && nearest()) interactNear(nearest());
      }
      if (e.key === "Escape") {
        if (talking) closeTalk();
        else {
          document.getElementById("chatInput").blur();
          document.getElementById("chat").hidden = true;
        }
      }
      if (talking && !typing && e.key >= "1" && e.key <= "3") {
        const btn = document.querySelector(`[data-i="${Number(e.key) - 1}"]`);
        if (btn) btn.click();
      }
    });
    window.addEventListener("keyup", (e) => { keys[e.key] = false; });
    document.getElementById("btnNear").addEventListener("click", () => {
      interactNear(nearest());
    });
    const pad = document.getElementById("pad");
    pad.addEventListener("contextmenu", (e) => e.preventDefault());
    pad.addEventListener("selectstart", (e) => e.preventDefault());
    document.querySelectorAll("#pad button").forEach((b) => {
      const down = (e) => {
        e.preventDefault();
        if (e.pointerId != null && b.setPointerCapture) b.setPointerCapture(e.pointerId);
        keys[b.dataset.k] = true;
      };
      const up = (e) => {
        if (e && e.pointerId != null && b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) {
          b.releasePointerCapture(e.pointerId);
        }
        keys[b.dataset.k] = false;
      };
      b.addEventListener("pointerdown", down);
      b.addEventListener("pointerup", up);
      b.addEventListener("pointercancel", up);
      b.addEventListener("contextmenu", (e) => e.preventDefault());
      b.addEventListener("selectstart", (e) => e.preventDefault());
      b.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
    });
    document.getElementById("zoom").addEventListener("contextmenu", (e) => e.preventDefault());
    document.getElementById("zoomIn").addEventListener("click", () => {
      zoomChoice = Math.min(ZOOM_MAX, (zoomChoice == null ? 0 : zoomChoice) + 1);
    });
    document.getElementById("zoomOut").addEventListener("click", () => {
      zoomChoice = Math.max(0, (zoomChoice == null ? 0 : zoomChoice) - 1);
    });
    document.getElementById("btnQuest").addEventListener("click", () => {
      const box = document.getElementById("questPanel");
      if (!box.hidden) { box.hidden = true; return; }
      closeOverlays("quest");
      box.hidden = false;
      renderQuests();
    });
    document.getElementById("questClose").addEventListener("click", () => {
      document.getElementById("questPanel").hidden = true;
    });
    document.getElementById("btnChat").addEventListener("click", () => {
      const box = document.getElementById("chat");
      if (!box.hidden) {
        box.hidden = true;
        return;
      }
      closeOverlays("chat");
      let target = activeChat;
      if (target === CHAT_ALL && unreadPublic === 0) {
        let bestPeer = null, bestAt = 0;
        for (const peer of dmsByPeer.keys()) {
          if (peerUnreadCount(peer) <= 0) continue;
          const list = dmsByPeer.get(peer) || [];
          const lastAt = list.length ? list[list.length - 1].at || 0 : 0;
          if (lastAt >= bestAt) { bestAt = lastAt; bestPeer = peer; }
        }
        if (bestPeer) target = bestPeer;
      }
      openChat(target);
    });
    document.getElementById("chatClose").addEventListener("click", () => {
      document.getElementById("chatInput").blur();
      document.getElementById("chat").hidden = true;
    });
    document.getElementById("chatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("chatInput");
      const text = input.value.trim();
      const token = localStorage.getItem(SESSION_KEY);
      if (!text || !account || !token) return;
      input.value = "";
      const target = activeChat;
      const payload = target === CHAT_ALL
        ? { action: "say", token, text }
        : { action: "dm", token, to: target, text };
      callRoom(payload)
        .then(({ ok, data }) => {
          if (!ok || !data) {
            if (!input.value) input.value = text;
            toast((data && data.error) || "Chưa gửi được");
            return;
          }
          if (data.mine) takeChat([data.mine], true);
          if (data.dm) takeDMs([data.dm], data.dmRead);
          if (roomChannel) roomChannel.send({ type: "broadcast", event: "ping", payload: { at: Date.now() } }).catch(() => {});
        })
        .catch(() => {
          if (!input.value) input.value = text;
        });
    });
    canvas.addEventListener("click", (e) => {
      if (talking) return;
      const rect = canvas.getBoundingClientRect();
      const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
      const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
      const x = (sx - viewCam.ox) / viewCam.zoom + viewCam.x;
      const y = (sy - viewCam.oy) / viewCam.zoom + viewCam.y;
      const npcHit = npcs.find((n) => Math.hypot(n.x - x, n.y - y) < 58);
      const otherHit = account ? others.find((p) => p.account && Math.hypot(p.x - x, p.y - 16 - y) < 42) : null;
      if (otherHit && (!npcHit || Math.hypot(otherHit.x - x, otherHit.y - 16 - y) < Math.hypot(npcHit.x - x, npcHit.y - y))) {
        openChatWith(otherHit.account, otherHit.name);
        return;
      }
      if (npcHit) openTalk(npcHit);
    });

    const CLOUD_URL = "https://pqildlchryzifdtyzntu.supabase.co";
    const CLOUD_KEY = "sb_publishable_xzm4ZKdzNq_bFbgEqhpIKQ_4rU8d2cX";
    const sb = window.supabase ? window.supabase.createClient(CLOUD_URL, CLOUD_KEY) : null;

    function exportCloud() {
      return {
        npcs: allNpcs().map((n) => ({
          id: n.id, name: n.name, stall: n.stall, voice: n.voice, topic: n.topic,
          goods: n.goods, opener: n.opener, choices: n.choices,
          greet: n.greet, bye: n.bye, price: n.price, fresh: n.fresh,
          haggle: n.haggle, menu: n.menu, dunno: n.dunno,
          age: n.age, family: n.family, like: n.like, busy: n.busy, from: n.from
        }))
      };
    }
    function applyCloud(body) {
      if (!body || !Array.isArray(body.npcs)) return;
      body.npcs.forEach((src) => {
        const npc = allNpcs().find((n) => n.id === src.id);
        if (!npc) return;
        ["name", "stall", "voice", "topic", "from"].forEach((k) => { if (src[k] != null) npc[k] = src[k]; });
        ["opener", "greet", "bye", "price", "fresh", "haggle", "menu", "age", "family", "like", "busy"].forEach((k) => { if (src[k]) npc[k] = src[k]; });
        if (Array.isArray(src.goods)) npc.goods = src.goods;
        if (Array.isArray(src.choices)) npc.choices = src.choices;
        if (Array.isArray(src.dunno)) npc.dunno = src.dunno;
        npc.history = [];
      });
    }
    function showAccount() {
      document.getElementById("gate").hidden = !!account;
      document.getElementById("btnOut").hidden = !account;
      document.getElementById("btnQuest").hidden = !account;
      document.getElementById("btnChat").hidden = !account;
      document.getElementById("btnPack").hidden = !(account && account.teacher);
    }
    async function refreshAccount(user) {
      account = {
        email: user.email,
        name: (user.user_metadata && user.user_metadata.name) || user.email.split("@")[0],
        teacher: false
      };
      const teacher = await sb.from("market_teachers").select("email").eq("email", user.email).maybeSingle();
      account.teacher = !!(teacher.data && teacher.data.email);
      const pack = await sb.from("market_pack").select("body").eq("id", "main").maybeSingle();
      if (pack.data && pack.data.body) applyCloud(pack.data.body);
      showAccount();
    }
    async function enterGame(session) {
      if (!session) { account = null; showAccount(); return; }
      await refreshAccount(session.user);
    }

    const SESSION_KEY = "cho-session-v1";
    let roomChannel = null;

    async function callAuth(body) {
      if (!sb) throw new Error("Cần có mạng để kết nối máy chủ.");
      const { data, error } = await sb.rpc("market_auth", {
        p_action: body.action || "",
        p_username: body.username || "",
        p_password: body.password || "",
        p_actor: body.actor || "",
        p_token: body.token || ""
      });
      if (error) {
        if ((error.message || "").includes("market_auth")) {
          throw new Error("Chưa cài đặt bảng dữ liệu trên Supabase (hãy chạy file cloud.sql).");
        }
        throw new Error(error.message || "Chưa đăng nhập được.");
      }
      if (!data || data.error) throw new Error((data && data.error) || "Chưa đăng nhập được.");
      return data;
    }
    async function callRoom(body) {
      if (!sb) return { ok: false, data: null };
      const { token, action, ...payload } = body;
      const { data, error } = await sb.rpc("market_room", {
        p_token: token || "",
        p_action: action || "here",
        p_payload: payload
      });
      if (error || !data || data.error) {
        return { ok: false, data: data || (error ? { error: error.message } : null) };
      }
      return { ok: true, data };
    }
    function startRoomRealtime() {
      if (!sb || roomChannel) return;
      roomChannel = sb.channel("market-room")
        .on("broadcast", { event: "ping" }, () => { roomWait = 10; })
        .subscribe();
    }
    function stopRoomRealtime() {
      if (!sb || !roomChannel) return;
      sb.removeChannel(roomChannel);
      roomChannel = null;
    }
    function readLogin(action) {
      const name = document.getElementById(action === "register" ? "regUser" : "user").value.trim();
      const password = document.getElementById(action === "register" ? "regPass" : "pass").value;
      const actor = action === "register" ? document.getElementById("actor").value.trim().replace(/\s+/g, " ") : "";
      if (!/^[\p{L}\p{N}._-]{2,24}$/u.test(name)) return { error: "Tài khoản từ 2 đến 24 ký tự, không có dấu cách." };
      if (password.length < 6) return { error: "Mật khẩu ít nhất 6 ký tự." };
      if (action === "register" && (actor.length < 1 || actor.length > 12)) return { error: "Tên nhân vật từ 1 đến 12 ký tự." };
      return { name, actor, password };
    }
    function shirtFor(name) {
      let h = 0;
      for (const ch of name) h = (h + ch.charCodeAt(0)) % SHIRTS.length;
      return SHIRTS[h];
    }
    function syncOthers(list) {
      const seen = new Set();
      const myKey = myAccountKey();
      list.forEach((p) => {
        if (!p || !p.name || p.id === "here:" + myKey) return;
        if (p.place && p.place !== sceneId) return;
        const id = p.id || p.name;
        const acc = (p.account || String(id).replace(/^here:/, "")).toLowerCase();
        if (!acc || acc === myKey) return;
        seen.add(id);
        peopleMap.set(acc, { account: acc, name: p.name });
        let body = others.find((o) => o.id === id);
        if (!body) {
          body = {
            id, account: acc, name: p.name, x: p.x, y: p.y, tx: p.x, ty: p.y, dir: p.dir || "down",
            shirt: shirtFor(p.name), hair: "#2a1c14", place: p.place || null
          };
          others.push(body);
        } else {
          body.account = acc;
          body.name = p.name;
          body.tx = p.x;
          body.ty = p.y;
          body.dir = p.dir || body.dir;
        }
      });
      for (let i = others.length - 1; i >= 0; i--) {
        if (!seen.has(others[i].id)) others.splice(i, 1);
      }
      if (isChatOpen()) {
        renderChatPeers();
        renderChatHeader();
      }
    }
    const CHAT_ALL = "__all__";
    let roomWait = 0;
    let roomBusy = false;
    let chatJoined = false;
    let activeChat = CHAT_ALL;
    let unreadPublic = 0;
    let lastPeersSig = "";
    const seenChat = new Set();
    const publicMessages = [];
    const seenDm = new Set();
    const dmsByPeer = new Map();
    const peopleMap = new Map();
    let dmReadAt = {};
    function myAccountKey() {
      return account ? String(account.name || "").trim().toLowerCase() : "";
    }
    function isChatOpen() {
      return !document.getElementById("chat").hidden;
    }
    function dmReadStorageKey() {
      return "cho-dm-read-v1:" + myAccountKey();
    }
    function loadLocalDmRead() {
      dmReadAt = {};
      if (!account) return;
      try {
        const raw = JSON.parse(localStorage.getItem(dmReadStorageKey()) || "{}");
        if (raw && typeof raw === "object") {
          for (const [k, v] of Object.entries(raw)) {
            const n = Number(v);
            if (Number.isFinite(n) && n > 0) dmReadAt[k] = n;
          }
        }
      } catch (e) {}
    }
    function saveLocalDmRead() {
      if (!account) return;
      try { localStorage.setItem(dmReadStorageKey(), JSON.stringify(dmReadAt)); } catch (e) {}
    }
    function mergeDmRead(serverRead) {
      if (!serverRead || typeof serverRead !== "object") return false;
      let changed = false;
      for (const [k, v] of Object.entries(serverRead)) {
        const n = Number(v);
        if (Number.isFinite(n) && n > (dmReadAt[k] || 0)) {
          dmReadAt[k] = n;
          changed = true;
        }
      }
      if (changed) saveLocalDmRead();
      return changed;
    }
    function peerUnreadCount(peer) {
      const list = dmsByPeer.get(peer) || [];
      const myKey = myAccountKey();
      const readTs = dmReadAt[peer] || 0;
      let n = 0;
      for (const m of list) {
        if (m.from !== myKey && m.at > readTs) n++;
      }
      return n;
    }
    function totalUnreadCount() {
      let total = unreadPublic;
      for (const peer of dmsByPeer.keys()) total += peerUnreadCount(peer);
      return total;
    }
    function updateChatNoti() {
      const total = totalUnreadCount();
      const badge = document.getElementById("chatNoti");
      const btn = document.getElementById("btnChat");
      if (total > 0) {
        badge.textContent = total > 99 ? "99+" : String(total);
        badge.hidden = false;
        btn.classList.add("has-noti");
      } else {
        badge.hidden = true;
        btn.classList.remove("has-noti");
      }
    }
    function markChatRead(target) {
      if (target === CHAT_ALL) {
        unreadPublic = 0;
      } else {
        const list = dmsByPeer.get(target) || [];
        const latest = list.reduce((mx, m) => Math.max(mx, m.at || 0), 0);
        if (latest > (dmReadAt[target] || 0)) {
          dmReadAt[target] = latest;
          saveLocalDmRead();
          const token = localStorage.getItem(SESSION_KEY);
          if (token && account) {
            callRoom({ action: "read", token, peer: target, at: latest }).catch(() => {});
          }
        }
      }
      updateChatNoti();
    }
    function clearChat() {
      chatJoined = false;
      activeChat = CHAT_ALL;
      unreadPublic = 0;
      lastPeersSig = "";
      seenChat.clear();
      publicMessages.length = 0;
      seenDm.clear();
      dmsByPeer.clear();
      peopleMap.clear();
      dmReadAt = {};
      document.getElementById("chatPeers").replaceChildren();
      document.getElementById("chatLog").replaceChildren();
      document.getElementById("chat").hidden = true;
      updateChatNoti();
    }
    function buildPeerList() {
      const onlineSet = new Set(others.map((o) => o.account).filter(Boolean));
      const allAccounts = new Set([...peopleMap.keys(), ...onlineSet, ...dmsByPeer.keys()]);
      const myKey = myAccountKey();
      allAccounts.delete(myKey);
      const nameCounts = new Map();
      const items = [];
      for (const acc of allAccounts) {
        const info = peopleMap.get(acc);
        const name = (info && info.name) || acc;
        nameCounts.set(name, (nameCounts.get(name) || 0) + 1);
        const list = dmsByPeer.get(acc) || [];
        const lastAt = list.length ? (list[list.length - 1].at || 0) : 0;
        items.push({
          account: acc,
          name,
          online: onlineSet.has(acc),
          unread: peerUnreadCount(acc),
          hasHistory: list.length > 0,
          lastAt
        });
      }
      items.forEach((it) => {
        it.label = (nameCounts.get(it.name) || 0) > 1 ? `${it.name} (@${it.account})` : it.name;
      });
      items.sort((a, b) => {
        if ((a.unread > 0) !== (b.unread > 0)) return a.unread > 0 ? -1 : 1;
        if (a.unread > 0 && b.unread > 0 && b.lastAt !== a.lastAt) return b.lastAt - a.lastAt;
        if (a.online !== b.online) return a.online ? -1 : 1;
        if (a.hasHistory !== b.hasHistory) return a.hasHistory ? -1 : 1;
        if (a.lastAt !== b.lastAt) return b.lastAt - a.lastAt;
        return a.label.localeCompare(b.label, "vi");
      });
      return items;
    }
    function renderChatHeader() {
      const title = document.getElementById("chatTitle");
      const input = document.getElementById("chatInput");
      if (activeChat === CHAT_ALL) {
        title.textContent = "聊 · 大家";
        input.placeholder = "Nhắn cho mọi người ở " + sceneDef.chatName;
        return;
      }
      const items = buildPeerList();
      const peer = items.find((it) => it.account === activeChat);
      const name = peer ? peer.label : activeChat;
      const status = peer && peer.online ? "在线" : "离线";
      title.textContent = `聊 · ${name} (${status})`;
      input.placeholder = "Nhắn riêng cho " + (peer ? peer.name : activeChat);
    }
    function renderChatPeers(force) {
      const bar = document.getElementById("chatPeers");
      const items = buildPeerList();
      const sig = activeChat + "|" + unreadPublic + "|" + items.map((it) => `${it.account}:${it.label}:${it.online ? 1 : 0}:${it.unread}`).join(",");
      if (!force && sig === lastPeersSig) return;
      lastPeersSig = sig;
      bar.replaceChildren();
      const makeBtn = (key, label, { online, showDot, unread }) => {
        const btn = document.createElement("button");
        btn.type = "button";
        if (activeChat === key) btn.className = "active";
        if (showDot) {
          const dot = document.createElement("span");
          dot.className = "peer-dot" + (online ? " on" : "");
          btn.append(dot);
        }
        const txt = document.createElement("span");
        txt.textContent = label;
        btn.append(txt);
        if (unread > 0) {
          const noti = document.createElement("span");
          noti.className = "peer-noti";
          noti.textContent = unread > 99 ? "99+" : String(unread);
          btn.append(noti);
        }
        btn.addEventListener("click", () => openChat(key));
        return btn;
      };
      bar.append(makeBtn(CHAT_ALL, "大家", { showDot: false, unread: unreadPublic }));
      items.forEach((it) => {
        bar.append(makeBtn(it.account, it.label, { showDot: true, online: it.online, unread: it.unread }));
      });
    }
    function formatTime(ts) {
      if (!ts) return "";
      const d = new Date(ts);
      return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    }
    function renderChatLog(scrollBottom) {
      const log = document.getElementById("chatLog");
      const wasNearBottom = scrollBottom || (log.scrollHeight - log.scrollTop - log.clientHeight < 36);
      log.replaceChildren();
      if (activeChat === CHAT_ALL) {
        if (!publicMessages.length) {
          const empty = document.createElement("div");
          empty.className = "chat-empty";
          empty.textContent = "Chưa có tin nhắn chung nào.";
          log.append(empty);
          return;
        }
        publicMessages.forEach((m) => {
          const row = document.createElement("p");
          const who = document.createElement("b");
          who.textContent = m.name || "?";
          row.append(who, document.createTextNode(" " + m.text));
          log.append(row);
        });
      } else {
        const list = dmsByPeer.get(activeChat) || [];
        if (!list.length) {
          const info = peopleMap.get(activeChat);
          const empty = document.createElement("div");
          empty.className = "chat-empty";
          empty.textContent = `Bắt đầu nhắn riêng với ${(info && info.name) || activeChat}.`;
          log.append(empty);
          return;
        }
        const myKey = myAccountKey();
        list.forEach((m) => {
          const mine = m.from === myKey;
          const row = document.createElement("div");
          row.className = "dm-row " + (mine ? "mine" : "theirs");
          const bubble = document.createElement("div");
          bubble.className = "dm-bubble";
          bubble.textContent = m.text;
          const meta = document.createElement("div");
          meta.className = "dm-meta";
          meta.textContent = (mine ? "Bạn" : (m.fromName || m.from)) + " · " + formatTime(m.at);
          row.append(bubble, meta);
          log.append(row);
        });
      }
      if (wasNearBottom) log.scrollTop = log.scrollHeight;
    }
    function openChat(target) {
      activeChat = target || CHAT_ALL;
      document.getElementById("chat").hidden = false;
      markChatRead(activeChat);
      renderChatHeader();
      renderChatPeers(true);
      renderChatLog(true);
      fetchPeople();
      if (!window.matchMedia("(max-width: 700px), (pointer: coarse)").matches) {
        document.getElementById("chatInput").focus();
      }
    }
    function openChatWith(peerAccount, peerName) {
      const acc = String(peerAccount || "").trim().toLowerCase();
      if (!acc || acc === myAccountKey()) return;
      if (peerName) peopleMap.set(acc, { account: acc, name: peerName });
      openChat(acc);
    }
    function fetchPeople() {
      const token = localStorage.getItem(SESSION_KEY);
      if (!account || !token) return;
      callRoom({ action: "people", token })
        .then(({ ok, data }) => {
          if (!ok || !data || !Array.isArray(data.people)) return;
          data.people.forEach((p) => {
            if (!p || !p.account) return;
            peopleMap.set(p.account, { account: p.account, name: p.name || p.account });
          });
          if (isChatOpen()) {
            renderChatPeers();
            renderChatHeader();
          }
        })
        .catch(() => {});
    }
    function takeChat(list, showNew) {
      const myKey = myAccountKey();
      let addedVisible = false;
      let addedUnread = false;
      list.forEach((m) => {
        if (!m || !m.id || seenChat.has(m.id)) return;
        seenChat.add(m.id);
        if (!showNew) return;
        publicMessages.push(m);
        if (publicMessages.length > 60) publicMessages.shift();
        if (isChatOpen() && activeChat === CHAT_ALL) {
          addedVisible = true;
        } else if ((m.account || "") !== myKey) {
          unreadPublic += 1;
          addedUnread = true;
        }
      });
      if (addedUnread) {
        updateChatNoti();
        if (isChatOpen()) renderChatPeers();
      }
      if (addedVisible) renderChatLog(false);
    }
    function takeDMs(list, serverRead) {
      const readChanged = mergeDmRead(serverRead);
      const myKey = myAccountKey();
      const changedPeers = new Set();
      if (Array.isArray(list)) {
        list.forEach((m) => {
          if (!m || !m.id) return;
          const peer = m.from === myKey ? m.to : m.from;
          if (!peer || peer === myKey) return;
          const peerName = m.from === myKey ? m.toName : m.fromName;
          if (peerName) peopleMap.set(peer, { account: peer, name: peerName });
          if (seenDm.has(m.id)) return;
          seenDm.add(m.id);
          if (!dmsByPeer.has(peer)) dmsByPeer.set(peer, []);
          const arr = dmsByPeer.get(peer);
          arr.push(m);
          arr.sort((a, b) => a.at - b.at);
          changedPeers.add(peer);
        });
      }
      if (isChatOpen() && activeChat !== CHAT_ALL && changedPeers.has(activeChat)) {
        markChatRead(activeChat);
      }
      if (readChanged || changedPeers.size > 0) {
        updateChatNoti();
        if (isChatOpen()) {
          renderChatPeers();
          renderChatHeader();
          if (changedPeers.has(activeChat)) renderChatLog(false);
        }
      }
    }
    function sharePlace(dt) {
      if (!account) {
        if (others.length) others.length = 0;
        return;
      }
      roomWait += dt;
      if (roomWait < 0.9 || roomBusy) return;
      roomWait = 0;
      const token = localStorage.getItem(SESSION_KEY);
      if (!token) return;
      roomBusy = true;
      callRoom({ action: "here", token, x: player.x, y: player.y, dir: player.dir, place: sceneId })
        .then(({ ok, data }) => {
          if (!ok || !data) return;
          if (Array.isArray(data.others)) syncOthers(data.others);
          if (Array.isArray(data.chat)) takeChat(data.chat, chatJoined);
          if (Array.isArray(data.dms) || data.dmRead) takeDMs(data.dms || [], data.dmRead);
          chatJoined = true;
        })
        .catch(() => {})
        .finally(() => { roomBusy = false; });
    }
    function leavePlace() {
      const token = localStorage.getItem(SESSION_KEY);
      others.length = 0;
      if (!token) return;
      fetch(`${CLOUD_URL}/rest/v1/rpc/market_room`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": CLOUD_KEY,
          "Authorization": "Bearer " + CLOUD_KEY
        },
        body: JSON.stringify({ p_token: token, p_action: "leave", p_payload: {} }),
        keepalive: true
      }).catch(() => {});
    }
    function enterAccount(data) {
      localStorage.setItem(SESSION_KEY, data.token);
      account = { email: data.name, name: data.name, actor: data.actor || data.name, teacher: false };
      roomWait = 1;
      clearChat();
      loadLocalDmRead();
      loadNpcMemory();
      refreshQuests();
      startRoomRealtime();
      chatJoined = false;
      showAccount();
      maybeAskLevel();
    }
    function showGate(which) {
      document.getElementById("gateForm").hidden = which !== "login";
      document.getElementById("regForm").hidden = which !== "register";
      document.getElementById("gateErr").textContent = "";
      document.getElementById("regErr").textContent = "";
    }
    async function submitAccount(action) {
      const err = document.getElementById(action === "register" ? "regErr" : "gateErr");
      err.textContent = "";
      const form = readLogin(action);
      if (form.error) { err.textContent = form.error; return; }
      const loginBtn = document.getElementById("btnLogin");
      const regBtn = document.getElementById("btnReg");
      loginBtn.disabled = true;
      regBtn.disabled = true;
      try {
        const data = await callAuth({ action, username: form.name, actor: form.actor, password: form.password });
        enterAccount(data);
      } catch (e) {
        err.textContent = e.message;
      } finally {
        loginBtn.disabled = false;
        regBtn.disabled = false;
      }
    }
    document.getElementById("gateForm").addEventListener("submit", (e) => {
      e.preventDefault();
      submitAccount("login");
    });
    document.getElementById("regForm").addEventListener("submit", (e) => {
      e.preventDefault();
      submitAccount("register");
    });
    document.getElementById("showReg").addEventListener("click", () => showGate("register"));
    document.getElementById("showLogin").addEventListener("click", () => showGate("login"));
    document.getElementById("btnOut").addEventListener("click", async () => {
      const token = localStorage.getItem(SESSION_KEY);
      stopRoomRealtime();
      leavePlace();
      if (token) callAuth({ action: "logout", token }).catch(() => {});
      localStorage.removeItem(SESSION_KEY);
      if (sb) await sb.auth.signOut();
      account = null;
      resetNpcMemoryState();
      closeTalk();
      clearChat();
      hideLevelGate();
      const hud = document.getElementById("missionHud");
      if (hud) hud.hidden = true;
      showAccount();
    });
    window.addEventListener("pagehide", () => { if (account) leavePlace(); });
    document.getElementById("btnPack").addEventListener("click", () => {
      document.getElementById("packBox").value = JSON.stringify(exportCloud(), null, 2);
      document.getElementById("packErr").textContent = "";
      document.getElementById("editor").hidden = false;
    });
    document.getElementById("closePack").addEventListener("click", () => { document.getElementById("editor").hidden = true; });
    async function claimTeacher() {
      const { data, error } = await sb.rpc("claim_market_teacher");
      if (error) { toast("Chưa nhận được quyền giáo viên"); return; }
      const session = await sb.auth.getSession();
      if (session.data.session) await refreshAccount(session.data.session.user);
      toast(data && account && account.teacher ? "Bạn là giáo viên" : "Đã có giáo viên khác");
    }
    document.getElementById("claimTeacher").addEventListener("click", claimTeacher);
    document.getElementById("savePack").addEventListener("click", async () => {
      const err = document.getElementById("packErr");
      err.textContent = "";
      let body;
      try { body = JSON.parse(document.getElementById("packBox").value); }
      catch (e) { err.textContent = "JSON chưa đúng."; return; }
      applyCloud(body);
      const { error } = await sb.from("market_pack").upsert({ id: "main", body, updated_at: new Date().toISOString() });
      if (error) { err.textContent = "Chưa lưu được. Hãy nhận vai giáo viên trước."; return; }
      err.textContent = "Đã lưu. Học viên vào lại game sẽ thấy bản này.";
    });

    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      const swUrl = new URL("sw.js", location.href);
      const scope = new URL("./", location.href).href;
      navigator.serviceWorker.register(swUrl, { scope }).catch(() => {});
    }

    function syncViewport() {
      const app = document.getElementById("app");
      const narrow = window.matchMedia("(max-width: 700px)").matches;
      const talkOpen = !!(talking && document.getElementById("talk") && !document.getElementById("talk").hidden);
      // Dang noi chuyen NPC: chi dung compose trong #talk, khong pha layout ngoai.
      if (talkOpen) {
        app.style.height = "";
        app.style.maxHeight = "";
        document.body.classList.remove("kb-open");
        const talk = document.getElementById("talk");
        const onFree = !!(document.activeElement && document.activeElement.id === "free");
        if (talk && onFree) talk.classList.add("talk-compose");
        return;
      }
      if (!narrow || !window.visualViewport) {
        app.style.height = "";
        app.style.maxHeight = "";
        document.body.classList.remove("kb-open");
        return;
      }
      const vv = window.visualViewport;
      const focusedInput = document.activeElement && document.activeElement.matches && document.activeElement.matches("#chatInput, #free");
      const kbOpen = vv.height < window.innerHeight * 0.78 || !!focusedInput;
      document.body.classList.toggle("kb-open", kbOpen);
      if (kbOpen) {
        const h = Math.max(200, Math.floor(vv.height - 8));
        app.style.height = h + "px";
        app.style.maxHeight = h + "px";
        window.scrollTo(0, 0);
      } else {
        app.style.height = "";
        app.style.maxHeight = "";
      }
    }
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", syncViewport);
      window.visualViewport.addEventListener("scroll", syncViewport);
    }
    document.addEventListener("focusin", () => {
      syncViewport();
      setTimeout(syncViewport, 120);
      setTimeout(syncViewport, 320);
    });
    document.addEventListener("focusout", () => {
      setTimeout(syncViewport, 120);
    });
    window.addEventListener("resize", syncViewport);

    requestAnimationFrame(loop);
    showAccount();
    refreshQuests();
    const savedSession = localStorage.getItem(SESSION_KEY);
    if (savedSession) {
      callAuth({ action: "session", token: savedSession }).then(enterAccount).catch(() => {
        localStorage.removeItem(SESSION_KEY);
        showAccount();
      });
    }
