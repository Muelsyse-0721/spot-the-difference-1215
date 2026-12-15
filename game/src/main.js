// Twin Lanterns — spot-the-difference game logic.
// Click either picture to mark a difference; markers appear on both.
// Keyboard: arrows move a lantern cursor, Enter marks, Tab switches picture.

import { LEVELS, SCENE_W, SCENE_H, drawScene } from "./scenes.js";

const $ = (id) => document.getElementById(id);
const els = {
  remaining: $("stat-remaining"), found: $("stat-found"), time: $("stat-time"),
  score: $("stat-score"), mistakes: $("stat-mistakes"),
  levels: $("levels"), dots: $("dots"), message: $("message"),
  foundList: $("found-list"), hintNote: $("hint-note"),
  nameLeft: $("name-left"), nameRight: $("name-right"),
  board: $("board"), win: $("win"), winStars: $("win-stars"),
  winTitle: $("win-title"), winText: $("win-text"),
  btnHint: $("btn-hint"), btnRestart: $("btn-restart"), btnSound: $("btn-sound"),
  btnNext: $("btn-next"), btnAgain: $("btn-again"),
};
const panels = [
  { scene: $("scene-left"), overlay: $("overlay-left"), wrap: $("panel-left") },
  { scene: $("scene-right"), overlay: $("overlay-right"), wrap: $("panel-right") },
];

const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const state = {
  level: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  startedAt: 0,
  elapsedBefore: 0,
  penaltySeconds: 0,
  running: false,
  finished: false,
  streak: 0,
  completed: new Set(),
  sound: true,
  cursor: { panel: 0, x: SCENE_W / 2, y: SCENE_H / 2, visible: false },
  ripples: [],       // {x, y, born, ok}
  hintPulse: null,   // {x, y, born}
  wrongMarks: [],    // {x, y, born}
};

// ---------- sound (WebAudio, no assets) ----------
let audioCtx = null;
function beep(freq, dur = 0.12, type = "sine", gain = 0.08, when = 0) {
  if (!state.sound) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is optional */ }
}
const sfx = {
  found: () => { beep(880, 0.14); beep(1318, 0.2, "sine", 0.07, 0.09); },
  wrong: () => beep(196, 0.22, "triangle", 0.09),
  hint: () => beep(1046, 0.16, "sine", 0.06),
  win: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.28, "sine", 0.08, i * 0.13)),
  click: () => beep(660, 0.06, "sine", 0.04),
};

// ---------- helpers ----------
const level = () => LEVELS[state.level];
const remaining = () => level().diffs.length - state.found.size;
function elapsedSeconds() {
  const live = state.running ? (Date.now() - state.startedAt) / 1000 : 0;
  return Math.floor(state.elapsedBefore + live + state.penaltySeconds);
}
function fmtTime(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}
function setMessage(text, kind = "") {
  els.message.textContent = text;
  els.message.className = `message ${kind}`;
}

// ---------- rendering ----------
function renderScenes() {
  drawScene(panels[0].scene.getContext("2d"), state.level, false);
  drawScene(panels[1].scene.getContext("2d"), state.level, true);
  els.nameLeft.textContent = level().name;
  els.nameRight.textContent = level().name;
}

function drawOverlay(ctx, panelIndex, now) {
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  // found markers: warm double ring + check badge, mirrored on both panels
  for (const i of state.found) {
    const d = level().diffs[i];
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.72, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(228,87,46,.95)"; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.72 + 7, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2.5; ctx.stroke();
    const bx = d.x + d.r * 0.55, by = d.y - d.r * 0.55;
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#17877b"; ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
  }
  // hint pulse
  if (state.hintPulse) {
    const age = (now - state.hintPulse.born) / 1000;
    if (age < 2.4) {
      const r = 26 + Math.sin(age * 7) * 9;
      ctx.beginPath(); ctx.arc(state.hintPulse.x, state.hintPulse.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(242,160,61,.95)"; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(state.hintPulse.x, state.hintPulse.y, r + 13, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(242,160,61,.45)"; ctx.lineWidth = 3; ctx.stroke();
    } else state.hintPulse = null;
  }
  // ripples from clicks
  state.ripples = state.ripples.filter((r) => now - r.born < 650);
  for (const r of state.ripples) {
    const t = (now - r.born) / 650;
    ctx.beginPath(); ctx.arc(r.x, r.y, 8 + t * 44, 0, Math.PI * 2);
    ctx.strokeStyle = r.ok ? `rgba(23,135,123,${1 - t})` : `rgba(228,87,46,${1 - t})`;
    ctx.lineWidth = 4; ctx.stroke();
  }
  // wrong-click X marks (fade out)
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.born < 1100);
  for (const m of state.wrongMarks) {
    const t = (now - m.born) / 1100;
    ctx.strokeStyle = `rgba(200,40,40,${1 - t * 0.7})`; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }
  // keyboard lantern cursor
  if (state.cursor.visible && state.cursor.panel === panelIndex && !state.finished) {
    const { x, y } = state.cursor;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,209,102,.22)"; ctx.fill();
    ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fillStyle = "#e4572e"; ctx.fill();
    for (const [dx, dy] of [[0, -42], [0, 42], [-42, 0], [42, 0]]) {
      ctx.beginPath(); ctx.moveTo(x + dx * 0.82, y + dy * 0.82); ctx.lineTo(x + dx, y + dy);
      ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 3.5; ctx.stroke();
    }
  }
}

function renderOverlays(now = performance.now()) {
  panels.forEach((p, i) => drawOverlay(p.overlay.getContext("2d"), i, now));
}

function renderHud() {
  els.remaining.textContent = String(remaining());
  els.found.textContent = `${state.found.size} / ${level().diffs.length}`;
  els.time.textContent = fmtTime(elapsedSeconds());
  els.score.textContent = String(state.score);
  els.mistakes.textContent = String(state.mistakes);
  els.hintNote.textContent = state.hintsLeft > 0
    ? `${state.hintsLeft} hints left (−40 pts)`
    : "No hints left";
  els.btnHint.disabled = state.hintsLeft === 0 || state.finished || remaining() === 0;
  els.dots.innerHTML = "";
  level().diffs.forEach((_, i) => {
    const dot = document.createElement("div");
    dot.className = "dot" + (state.found.has(i) ? " found" : "");
    els.dots.appendChild(dot);
  });
  const foundLabels = [...state.found].sort((a, b) => a - b).map((i) => level().diffs[i].label);
  els.foundList.textContent = foundLabels.length ? `Found: ${foundLabels.join(" · ")}` : "";
  // level buttons
  els.levels.querySelectorAll("button.level").forEach((btn, i) => {
    btn.classList.toggle("active", i === state.level);
    const mark = btn.querySelector(".done");
    if (mark) mark.textContent = state.completed.has(i) ? "✓" : "";
  });
}

// ---------- game flow ----------
function startLevel(index, { keepScore = true } = {}) {
  state.level = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.streak = 0;
  state.penaltySeconds = 0;
  state.elapsedBefore = 0;
  state.startedAt = Date.now();
  state.running = true;
  state.finished = false;
  state.ripples = [];
  state.wrongMarks = [];
  state.hintPulse = null;
  if (!keepScore) state.score = 0;
  els.win.classList.remove("show");
  renderScenes();
  renderHud();
  renderOverlays();
  setMessage(`${level().name} — ${level().subtitle}. ${level().diffs.length} differences to find.`);
}

function finishLevel() {
  state.finished = true;
  state.running = false;
  state.elapsedBefore = elapsedSeconds();
  state.completed.add(state.level);
  const secs = state.elapsedBefore;
  const timeBonus = Math.max(0, 600 - secs * 2);
  const cleanBonus = state.mistakes === 0 ? 150 : 0;
  state.score += timeBonus + cleanBonus;
  const stars = state.mistakes === 0 && state.hintsUsed === 0 ? 3
    : state.mistakes <= 3 && state.hintsUsed <= 1 ? 2 : 1;
  els.winStars.textContent = "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars);
  els.winTitle.textContent = `${level().name} complete!`;
  els.winText.textContent =
    `All ${level().diffs.length} differences found in ${fmtTime(secs)}` +
    ` with ${state.mistakes} mistake${state.mistakes === 1 ? "" : "s"}` +
    (state.hintsUsed ? ` and ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"}` : "") +
    `. Time bonus +${timeBonus}${cleanBonus ? `, flawless bonus +${cleanBonus}` : ""}. Score ${state.score}.`;
  els.btnNext.textContent = state.level < LEVELS.length - 1 ? "Next scene →" : "Back to first scene ↺";
  renderHud();
  renderOverlays();
  sfx.win();
  setTimeout(() => els.win.classList.add("show"), 450);
}

function guess(x, y) {
  if (state.finished) return;
  const diffs = level().diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.streak += 1;
    const gained = 100 + Math.min(50, (state.streak - 1) * 10);
    state.score += gained;
    state.ripples.push({ x: diffs[best].x, y: diffs[best].y, born: performance.now(), ok: true });
    sfx.found();
    if (remaining() === 0) {
      setMessage("That's the last one!", "good");
      renderHud(); renderOverlays();
      finishLevel();
      return;
    }
    setMessage(`${diffs[best].label}. +${gained} — ${remaining()} to go.`, "good");
  } else {
    // clicking an already-found difference is free
    const already = diffs.some((d, i) => state.found.has(i) && Math.hypot(x - d.x, y - d.y) <= d.r);
    if (already) {
      setMessage("Already found that one — keep looking.", "");
      return;
    }
    state.mistakes += 1;
    state.streak = 0;
    state.penaltySeconds += 5;
    state.score = Math.max(0, state.score - 15);
    state.wrongMarks.push({ x, y, born: performance.now() });
    state.ripples.push({ x, y, born: performance.now(), ok: false });
    els.board.classList.remove("shake");
    void els.board.offsetWidth;
    els.board.classList.add("shake");
    sfx.wrong();
    setMessage(`Not a difference. +5s penalty — ${remaining()} still hiding.`, "bad");
  }
  renderHud();
  renderOverlays();
}

function useHint() {
  if (state.finished || state.hintsLeft === 0 || remaining() === 0) return;
  const unfound = level().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  const d = level().diffs[pick];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 40);
  state.hintPulse = { x: d.x, y: d.y, born: performance.now() };
  sfx.hint();
  setMessage("The lantern glow marks one hiding place — look closely there.", "");
  renderHud();
  renderOverlays();
}

// ---------- input ----------
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}
panels.forEach((panel, i) => {
  panel.scene.addEventListener("pointerdown", (event) => {
    const p = canvasPoint(panel.scene, event);
    state.cursor = { panel: i, x: p.x, y: p.y, visible: false };
    guess(p.x, p.y);
  });
});

document.addEventListener("keydown", (event) => {
  const key = event.key;
  if (key === "Tab") {
    event.preventDefault();
    state.cursor.panel = 1 - state.cursor.panel;
    state.cursor.visible = true;
  } else if (key.startsWith("Arrow")) {
    event.preventDefault();
    const step = event.shiftKey ? 42 : 14;
    state.cursor.visible = true;
    if (key === "ArrowLeft") state.cursor.x -= step;
    if (key === "ArrowRight") state.cursor.x += step;
    if (key === "ArrowUp") state.cursor.y -= step;
    if (key === "ArrowDown") state.cursor.y += step;
    state.cursor.x = Math.max(8, Math.min(SCENE_W - 8, state.cursor.x));
    state.cursor.y = Math.max(8, Math.min(SCENE_H - 8, state.cursor.y));
  } else if (key === "Enter" || key === " ") {
    if (document.activeElement?.tagName === "BUTTON" && key === " ") return;
    event.preventDefault();
    state.cursor.visible = true;
    guess(state.cursor.x, state.cursor.y);
  } else if (key === "h" || key === "H") useHint();
  else if (key === "r" || key === "R") startLevel(state.level);
  else if (key === "m" || key === "M") toggleSound();
  else if (key >= "1" && key <= String(LEVELS.length)) startLevel(Number(key) - 1);
  else if ((key === "n" || key === "N") && state.finished) nextLevel();
  renderOverlays();
});

function toggleSound() {
  state.sound = !state.sound;
  els.btnSound.textContent = state.sound ? "🔊 Sound (M)" : "🔇 Muted (M)";
  if (state.sound) sfx.click();
}
function nextLevel() {
  startLevel((state.level + 1) % LEVELS.length);
}

els.btnHint.addEventListener("click", useHint);
els.btnRestart.addEventListener("click", () => { sfx.click(); startLevel(state.level); });
els.btnSound.addEventListener("click", toggleSound);
els.btnNext.addEventListener("click", nextLevel);
els.btnAgain.addEventListener("click", () => startLevel(state.level));

// level buttons
LEVELS.forEach((lv, i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "level";
  btn.innerHTML = `${i + 1}. ${lv.name}<span class="done"></span>`;
  btn.addEventListener("click", () => { sfx.click(); startLevel(i); });
  els.levels.appendChild(btn);
});

// ---------- main loop (timer + overlay animation) ----------
function loop(now) {
  if (state.running) els.time.textContent = fmtTime(elapsedSeconds());
  if (state.ripples.length || state.wrongMarks.length || state.hintPulse) renderOverlays(now);
  requestAnimationFrame(loop);
}

// ---------- boot / screenshot staging ----------
// ?shot=play&level=2&found=3 stages a deterministic mid-game frame:
// the first N differences marked, a fixed clock, several still unfound.
function boot() {
  if (shotMode) {
    const lv = Math.max(0, Math.min(LEVELS.length - 1, Number(params.get("level") || 1) - 1));
    startLevel(lv, { keepScore: false });
    const n = Math.max(0, Math.min(level().diffs.length - 1, Number(params.get("found") || 3)));
    for (let i = 0; i < n; i++) state.found.add(i);
    state.score = n * 110;
    state.mistakes = Number(params.get("mistakes") || 1);
    state.elapsedBefore = Number(params.get("time") || 74);
    state.running = false;
    if (params.get("hint") === "1") {
      const d = level().diffs[n];
      if (d) state.hintPulse = { x: d.x, y: d.y, born: performance.now() - 300 };
    }
    if (params.get("cursor") === "1") {
      state.cursor = { panel: 0, x: 92, y: 272, visible: true };
    }
    setMessage(`${level().diffs[n - 1]?.label ?? "Well spotted"}. ${remaining()} to go.`, "good");
    renderHud();
    renderOverlays();
    return;
  }
  startLevel(0, { keepScore: false });
}
boot();
requestAnimationFrame(loop);
