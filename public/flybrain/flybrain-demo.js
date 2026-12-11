// FlyBrain 2048 demo: the trained fly brain plays 2048 live, and its real neurons light
// up at their cell bodies (male fly CNS: brain and nerve cord) as it thinks about each
// move. Seen from the front, top or side, or turning in 3D (drag to turn it yourself).
//
//   import { mountFlyBrain } from "./flybrain-demo.js";
//   mountFlyBrain(document.querySelector("#demo"), { base: "/flybrain/", view: "3d" });

import { Game2048, ACTIONS } from "./game2048.js";
import { loadFlyBrain, KIND } from "./flybrain-model.js";

// Moves per second, as play's UP/DOWN ladder in visualize.py. Above ~16/s the thinking
// steps are no longer replayed and moves are played in batches, as many as are due.
const SPEEDS = [0.25, 0.5, 1, 2, 3, 5, 10, 20, 40, 80];
const DEFAULT_SPEED = 4; // 3 moves/s: slow enough to watch each move's thinking steps
const SIM_BUDGET_MS = 14; // most of a frame the game may spend catching up
const VIEWS = [
  { key: "front", label: "Front" },
  { key: "top", label: "Top" },
  { key: "side", label: "Side" },
  { key: "3d", label: "3D" },
];
// 3D view, as in visualize.py: one turn every 40 s, looking down slightly, with the
// camera this many brain radii away (smaller = more perspective).
const SPIN = (2 * Math.PI) / 40;
const TILT = 0.35;
const CAMERA = 4.0;
const ZOOM_3D = 1.25; // closer than play's fit: the brain fills more of the smaller panel
const DRAG_SPEED = 0.008; // radians per pixel dragged
const BACKDROP_TINT = [120, 140, 175];
const ARROWS = ["↑", "→", "↓", "←"];
// Neuron colours on the dark brain view, by role.
const COLORS = {
  [KIND.hidden]: [255, 170, 70],
  [KIND.input]: [70, 214, 196],
  [KIND.output]: [110, 160, 255],
  [KIND.dopamine]: [255, 92, 170],
};
const ROLE = {
  [KIND.hidden]: "interneuron",
  [KIND.input]: "receives the board",
  [KIND.output]: "descending neuron: votes on the move",
  [KIND.dopamine]: "dopamine neuron: predicts reward",
};
const BUCKETS = 6; // firing-rate brightness levels drawn
const FOG_BUCKETS = 3; // depth brightness levels drawn in 3D

const fmt = (x) => x.toLocaleString("en-US");

function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else e.setAttribute(k, v);
  }
  for (const c of [].concat(children)) e.append(c);
  return e;
}

function savedView() {
  try {
    return localStorage.getItem("flybrain-view");
  } catch {
    return null;
  }
}

export async function mountFlyBrain(root, opts = {}) {
  const base = opts.base ?? new URL(".", import.meta.url).href;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    playing: opts.autoplay ?? !reduceMotion,
    speed: reduceMotion ? 2 : DEFAULT_SPEED,
    due: 0, // moves owed at high speed (fractional)
    rate: { moves: 0, since: 0, perSec: 0 }, // moves/s actually managed
    thought: null, // the brain's latest think() result
    tStart: 0, // when it started thinking about the current move
    shownStep: -1,
    values: [],
    msPerMove: 0,
    hover: -1,
    overUntil: 0,
    visible: true,
    view: "front",
    yaw: 0,
    tilt: TILT,
    spin: !reduceMotion, // the 3D view turns by itself
    drag: null,
  };

  // ---------------------------------------------------------------- layout
  root.classList.add("fb");
  root.replaceChildren();

  const tiles = Array.from({ length: 16 }, () => el("div", { class: "fb-tile" }));
  const over = el("div", { class: "fb-over", hidden: "" });
  const stat = (label) => {
    const b = el("b", { text: "0" });
    return [b, el("div", { class: "fb-stat" }, [b, el("span", { text: label })])];
  };
  const [scoreEl, scoreBox] = stat("score");
  const [movesEl, movesBox] = stat("moves");
  const [tileEl, tileBox] = stat("best tile");

  const playBtn = el("button", { class: "fb-btn fb-primary", type: "button", text: "Play", disabled: "" });
  const stepBtn = el("button", { class: "fb-btn", type: "button", text: "Step", disabled: "" });
  const newBtn = el("button", { class: "fb-btn", type: "button", text: "New game", disabled: "" });
  const slowerBtn = el("button", { type: "button", "aria-label": "Slower", text: "−" });
  const fasterBtn = el("button", { type: "button", "aria-label": "Faster", text: "+" });
  const speedText = el("b", { text: `${SPEEDS[state.speed]} moves / s` });
  const speedActual = el("span", { class: "fb-actual" });
  const speedBox = el("div", { class: "fb-speed", role: "group", "aria-label": "Speed" }, [
    slowerBtn,
    el("div", { class: "fb-speed-label", "aria-live": "polite" }, [speedText, speedActual]),
    fasterBtn,
  ]);

  const moveRows = ACTIONS.map((name, a) => {
    const fill = el("div", { class: "fb-fill" });
    const pct = el("span", { class: "fb-pct", text: "–" });
    const row = el("div", { class: "fb-move" }, [
      el("span", { class: "fb-arrow", text: ARROWS[a], "aria-hidden": "true" }),
      el("span", { class: "fb-name", text: name }),
      el("div", { class: "fb-track" }, fill),
      pct,
    ]);
    return { row, fill, pct };
  });

  const critic = el("canvas", { width: "300", height: "44", "aria-hidden": "true" });

  const canvas = el("canvas", { role: "img", "aria-label": "Neurons of the fly brain lighting up as it plays" });
  const viewBtns = VIEWS.map((v) => el("button", { type: "button", "aria-pressed": "false", text: v.label }));
  const viewBox = el("div", { class: "fb-views", role: "group", "aria-label": "Brain view" }, viewBtns);
  const stepsEl = el("span", { class: "fb-steps" });
  const statsEl = el("span");
  const hintEl = el("span", { class: "fb-hint" });
  const tip = el("div", { class: "fb-tip", hidden: "" });
  const progress = el("div");
  const loadingText = el("div", { text: "Loading the fly brain…" });
  const loading = el("div", { class: "fb-loading" }, [loadingText, el("div", { class: "fb-progress" }, progress)]);
  const legend = el(
    "div",
    { class: "fb-legend" },
    [
      [KIND.input, "board input"],
      [KIND.hidden, "interneuron"],
      [KIND.output, "motor (descending)"],
      [KIND.dopamine, "dopamine"],
    ].map(([k, label]) => el("span", {}, [el("i", { style: `background: rgb(${COLORS[k]})` }), label]))
  );
  const scope = el("div", { class: "fb-scope" }, [
    el("div", { class: "fb-scope-top" }, [legend, viewBox]),
    el("div", { class: "fb-canvas-wrap" }, [canvas, hintEl, tip, loading]),
    el("div", { class: "fb-scope-bottom" }, [stepsEl, statsEl]),
  ]);

  root.append(
    el("div", { class: "fb-col fb-game-col" }, [
      el("div", { class: "fb-panel fb-stats" }, [scoreBox, movesBox, tileBox]),
      el("div", { class: "fb-board-wrap" }, [el("div", { class: "fb-board" }, tiles), over]),
      el("div", { class: "fb-controls" }, [playBtn, stepBtn, newBtn]),
      speedBox,
      el("div", { class: "fb-panel" }, [
        el("p", { class: "fb-label", text: "Move scores (descending neurons)" }),
        el("div", { class: "fb-moves" }, moveRows.map((m) => m.row)),
      ]),
      el("div", { class: "fb-panel fb-critic" }, [
        el("p", { class: "fb-label", text: "Dopamine critic" }),
        critic,
        el("p", { class: "fb-note", text: "The dopamine neurons' running guess of the reward still to come in this game." }),
      ]),
    ]),
    el("div", { class: "fb-col fb-brain-col" }, scope)
  );

  // ---------------------------------------------------------------- load
  let brain;
  try {
    brain = await loadFlyBrain(base, (p) => (progress.style.width = `${p * 100}%`));
  } catch (err) {
    loadingText.textContent =
      location.protocol === "file:"
        ? "Open this page through a web server (e.g. `python -m http.server`), not as a file."
        : `Couldn't load the fly brain (${err.message}).`;
    throw err;
  }
  const meta = brain.meta;

  const game = new Game2048();
  const n = brain.n;
  const ext = meta.extent; // x, y, z lengths of the frame box, longest = 1
  const has3d = !!(brain.cloud && meta.view3d);
  // Positions in box units (longest side = 1), so every view keeps true proportions.
  const toUnits = (q) => {
    const u = new Float32Array(q.length);
    for (let i = 0; i < q.length; i++) u[i] = (q[i] / 65535) * ext[i % 3];
    return u;
  };
  const U = toUnits(brain.xyz);
  const cloudU = has3d ? toUnits(brain.cloud) : null;
  const order = Array.from({ length: n }, (_, i) => i).filter((i) => brain.visible[i]);

  const views = VIEWS.filter((v) => (v.key === "3d" ? has3d : meta.flat_views?.[v.key]));
  VIEWS.forEach((v, i) => (viewBtns[i].hidden = !views.includes(v)));
  const wanted = opts.view || savedView();
  state.view = views.some((v) => v.key === wanted) ? wanted : "front";

  // Backdrops of the traced branches, one per flat view (~240 KB together).
  const backdrops = {};
  await Promise.all(
    views.map((v) => {
      const png = meta.flat_views?.[v.key]?.png;
      if (!png) return null;
      const img = new Image();
      img.src = base + png;
      backdrops[v.key] = img;
      // The view still works without one, so never wait long for it.
      return Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
    })
  );
  loading.hidden = true;
  playBtn.disabled = newBtn.disabled = false;

  // ---------------------------------------------------------------- brain view
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1, dot = 1;
  let px, py, fog, persp; // per neuron: screen position, depth brightness, perspective size
  let tinted = {}; // view -> backdrop tinted and placed on a canvas the size of ours
  let flatBox = null; // where the flat view's frame box sits on screen
  const cloudCanvas = document.createElement("canvas");
  let cloudImg = null, cloudAcc = null;

  function resize() {
    const w = canvas.parentElement.clientWidth;
    if (!w) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    dot = dpr * Math.max(0.55, Math.min(1.2, w / 700)); // smaller dots on smaller screens
    W = Math.round(w * dpr);
    H = Math.round(w * (ext[1] / ext[0]) * dpr); // the front view's shape, for every view
    canvas.width = W;
    canvas.height = H;
    px = new Float32Array(n);
    py = new Float32Array(n);
    fog = new Float32Array(n).fill(1);
    persp = new Float32Array(n).fill(1);
    tinted = {};
    if (has3d) {
      cloudCanvas.width = Math.ceil(W / 2); // half resolution: softer, and 4x less work
      cloudCanvas.height = Math.ceil(H / 2);
      cloudImg = new ImageData(cloudCanvas.width, cloudCanvas.height);
      cloudAcc = new Float32Array(cloudCanvas.width * cloudCanvas.height);
    }
    layout();
    drawBrain();
  }

  function layout() {
    if (state.view === "3d") return; // projected every frame as it turns
    const [ax, ay] = meta.flat_views[state.view].axes;
    const m = 0.02 * Math.min(W, H);
    const s = Math.min((W - 2 * m) / ext[ax], (H - 2 * m) / ext[ay]);
    const ox = (W - ext[ax] * s) / 2, oy = (H - ext[ay] * s) / 2;
    for (let i = 0; i < n; i++) {
      px[i] = U[3 * i + ax] * s + ox;
      py[i] = U[3 * i + ay] * s + oy;
    }
    fog.fill(1);
    persp.fill(1);
    flatBox = [ox, oy, ext[ax] * s, ext[ay] * s];
  }

  function tintedBackdrop() {
    const img = backdrops[state.view];
    if (!img?.naturalWidth || !flatBox) return null;
    if (!tinted[state.view]) {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const t = c.getContext("2d");
      t.drawImage(img, ...flatBox);
      t.globalCompositeOperation = "source-in";
      t.fillStyle = `rgb(${BACKDROP_TINT})`;
      t.fillRect(0, 0, W, H);
      tinted[state.view] = c;
    }
    return tinted[state.view];
  }

  // 3D: rotate about the vertical axis (yaw), then tip toward the viewer (tilt), and
  // project with perspective, as visualize.py's rotating view does.
  function projector() {
    const { centre, radius, r_side, r_up } = meta.view3d;
    const k = Math.min((0.46 * W) / r_side, (0.46 * H) / r_up) * ((CAMERA - 1) / CAMERA) * ZOOM_3D;
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    const ct = Math.cos(state.tilt), st = Math.sin(state.tilt);
    const [c0, c1, c2] = centre;
    return (u, j, out) => {
      const ex = (u[j] - c0) / radius, ey = (u[j + 1] - c1) / radius, ez = (u[j + 2] - c2) / radius;
      const qx = cy * ex + sy * ez;
      const qy = st * sy * ex + ct * ey - st * cy * ez;
      const qz = -ct * sy * ex + st * ey + ct * cy * ez;
      const p = CAMERA / (CAMERA + qz);
      out[0] = qx * k * p + W / 2;
      out[1] = qy * k * p + H / 2;
      out[2] = 0.25 + 0.75 * Math.min(1, Math.max(0, (1 - qz) / 2)); // far side fades
      out[3] = p;
    };
  }

  const tmp = new Float32Array(4);
  function draw3dBackdrop(project) {
    const bw = cloudCanvas.width, bh = cloudCanvas.height;
    const acc = cloudAcc.fill(0);
    for (let j = 0; j < cloudU.length; j += 3) {
      project(cloudU, j, tmp);
      const x = (tmp[0] / 2) | 0, y = (tmp[1] / 2) | 0;
      if (x >= 0 && x < bw && y >= 0 && y < bh) acc[y * bw + x] += tmp[2];
    }
    // Brightness compresses like film: dense regions saturate rather than blow out.
    const gain = ((bw * bh) / (cloudU.length / 3)) * 0.2;
    const px32 = new Uint32Array(cloudImg.data.buffer);
    const [r, g, b] = BACKDROP_TINT;
    const rgb = (b << 16) | (g << 8) | r; // little-endian RGBA
    for (let i = 0; i < acc.length; i++) {
      const a = acc[i] ? 255 * (1 - Math.exp(-acc[i] * gain)) : 0;
      px32[i] = ((a & 255) << 24 >>> 0) | rgb;
    }
    cloudCanvas.getContext("2d").putImageData(cloudImg, 0, 0);
    ctx.globalAlpha = 0.7;
    ctx.drawImage(cloudCanvas, 0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  const fogLevels = (k) => (k === 1 ? [1] : Array.from({ length: k }, (_, f) => 0.25 + (0.75 * (f + 0.5)) / k));
  const buckets = Array.from({ length: 4 * BUCKETS * FOG_BUCKETS }, () => []);
  function drawBrain() {
    if (!W) return;
    const t = state.thought;
    const step = Math.max(0, state.shownStep);
    const rates = t ? t.rates[step] : null;
    const is3d = state.view === "3d";
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#0c0e13";
    ctx.fillRect(0, 0, W, H);
    if (is3d) {
      const project = projector();
      for (const i of order) {
        project(U, 3 * i, tmp);
        px[i] = tmp[0];
        py[i] = tmp[1];
        fog[i] = tmp[2];
        persp[i] = tmp[3];
      }
      draw3dBackdrop(project);
    } else {
      const bg = tintedBackdrop();
      if (bg) {
        ctx.globalAlpha = 0.32;
        ctx.drawImage(bg, 0, 0);
        ctx.globalAlpha = 1;
      }
    }

    // Neurons, batched by colour so each batch is one fill.
    const nf = is3d ? FOG_BUCKETS : 1;
    const levels = fogLevels(nf);
    ctx.globalCompositeOperation = "lighter";
    for (const b of buckets) b.length = 0;
    for (const i of order) {
      const r = rates ? rates[i] : 0;
      const b = Math.min(BUCKETS - 1, Math.floor(Math.sqrt(r) * BUCKETS));
      const f = nf === 1 ? 0 : Math.min(nf - 1, Math.floor(((fog[i] - 0.25) / 0.75) * nf));
      buckets[(brain.kind[i] * BUCKETS + b) * nf + f].push(i);
    }
    for (let k = 0; k < 4; k++) {
      const [cr, cg, cb] = COLORS[k];
      const special = k !== KIND.hidden;
      for (let b = 0; b < BUCKETS; b++) {
        const level = b / (BUCKETS - 1);
        const size = dot * ((special ? 2.6 : 1.6) + level * (special ? 3.2 : 2.6));
        for (let f = 0; f < nf; f++) {
          const list = buckets[(k * BUCKETS + b) * nf + f];
          if (!list.length) continue;
          const alpha = ((special ? 0.35 : 0.14) + 0.65 * level) * levels[f];
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
          ctx.beginPath();
          for (const i of list) {
            const s = size * persp[i];
            ctx.rect(px[i] - s / 2, py[i] - s / 2, s, s);
          }
          ctx.fill();
        }
      }
    }
    ctx.globalCompositeOperation = "source-over";
    if (state.hover >= 0 && !state.drag) {
      const i = state.hover;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath();
      ctx.arc(px[i], py[i], 6 * dpr, 0, 2 * Math.PI);
      ctx.stroke();
      const rate = rates ? rates[i].toFixed(2) : "0.00";
      tip.replaceChildren(el("b", { text: brain.types[i] || "neuron" }), ` · ${ROLE[brain.kind[i]]} · firing ${rate}`);
    }
    stepsEl.replaceChildren("thinking step ", el("b", { text: String(step + 1) }), ` / ${brain.steps}`);
  }

  function setView(key) {
    state.view = key;
    try {
      localStorage.setItem("flybrain-view", key);
    } catch {}
    const is3d = key === "3d";
    canvas.classList.toggle("fb-turnable", is3d);
    hintEl.textContent = is3d ? "drag to turn" : "";
    viewBtns.forEach((b, i) => b.setAttribute("aria-pressed", String(VIEWS[i].key === key)));
    state.hover = -1;
    tip.hidden = true;
    layout();
    drawBrain();
  }

  function hoverAt(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * dpr, y = (e.clientY - rect.top) * dpr;
    let best = -1, bestD = (10 * dpr) ** 2;
    for (const i of order) {
      const d = (px[i] - x) ** 2 + (py[i] - y) ** 2;
      if (d < bestD) (bestD = d), (best = i);
    }
    state.hover = best;
    tip.hidden = best < 0;
    if (best >= 0) {
      const left = e.clientX - rect.left, top = e.clientY - rect.top;
      tip.style.left = `${Math.max(0, Math.min(left, rect.width - 280))}px`;
      tip.style.top = `${top}px`;
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (state.view !== "3d") return;
    state.drag = { x: e.clientX, y: e.clientY, yaw: state.yaw, tilt: state.tilt };
    canvas.setPointerCapture(e.pointerId);
    tip.hidden = true;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (state.drag) {
      const d = state.drag;
      state.yaw = d.yaw + (e.clientX - d.x) * DRAG_SPEED;
      // Touch drags only turn the brain sideways; vertical swipes scroll the page.
      if (e.pointerType !== "touch") {
        state.tilt = Math.max(-1.3, Math.min(1.3, d.tilt + (e.clientY - d.y) * DRAG_SPEED));
      }
    } else {
      hoverAt(e);
    }
    drawBrain();
  });
  const endDrag = () => {
    state.drag = null;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", () => {
    if (state.drag) return;
    state.hover = -1;
    tip.hidden = true;
    drawBrain();
  });

  // ---------------------------------------------------------------- panels
  function drawBoard(animate) {
    game.board.forEach((v, i) => {
      const t = tiles[i];
      t.textContent = v ? String(v) : "";
      if (v) t.dataset.v = String(v);
      else delete t.dataset.v;
      t.dataset.digits = String(v).length;
      if (v > 2048) t.dataset.big = "";
      else delete t.dataset.big;
    });
    if (animate && !reduceMotion && SPEEDS[state.speed] < 10) {
      for (const i of game.merged) tiles[i].animate([{ transform: "scale(1.12)" }, { transform: "scale(1)" }], 140);
      for (const i of game.spawned) if (i >= 0) tiles[i].animate([{ transform: "scale(0.4)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], 140);
    }
    scoreEl.textContent = fmt(game.score);
    movesEl.textContent = fmt(game.moves);
    tileEl.textContent = fmt(game.maxTile);
  }

  function drawMoves() {
    const t = state.thought;
    moveRows.forEach(({ row, fill, pct }, a) => {
      const mask = t ? t.valid : game.valid; // the board the brain was thinking about
      const valid = mask[a];
      row.toggleAttribute("data-invalid", !valid);
      row.toggleAttribute("data-chosen", !!t && t.move === a && state.shownStep === brain.steps - 1);
      if (!t || !valid) {
        fill.style.width = "0";
        pct.textContent = valid ? "–" : "—";
        return;
      }
      // Probabilities as the brain would answer if stopped at this thinking step.
      const logits = t.logits[Math.max(0, state.shownStep)];
      const mx = Math.max(...logits.filter((_, b) => mask[b]));
      const z = logits.reduce((s, x, b) => s + (mask[b] ? Math.exp(x - mx) : 0), 0);
      const p = Math.exp(logits[a] - mx) / z;
      fill.style.width = `${(p * 100).toFixed(1)}%`;
      pct.textContent = `${Math.round(p * 100)}%`;
    });
  }

  const cctx = critic.getContext("2d");
  function drawCritic() {
    const w = critic.clientWidth, h = critic.clientHeight;
    if (!w) return;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    if (critic.width !== Math.round(w * d)) {
      critic.width = Math.round(w * d);
      critic.height = Math.round(h * d);
    }
    cctx.setTransform(d, 0, 0, d, 0, 0);
    cctx.clearRect(0, 0, w, h);
    const v = state.values;
    if (v.length < 2) {
      cctx.fillStyle = getComputedStyle(root).getPropertyValue("--fb-muted").trim() || "#888";
      cctx.font = "12px system-ui, sans-serif";
      cctx.fillText("Appears once the fly starts playing", 3, h / 2 + 4);
      return;
    }
    const lo = Math.min(...v), hi = Math.max(...v);
    const span = hi - lo || 1;
    const accent = getComputedStyle(root).getPropertyValue("--fb-accent").trim() || "#d9692b";
    const X = (i) => (i / (v.length - 1)) * (w - 6) + 3;
    const Y = (x) => h - 4 - ((x - lo) / span) * (h - 8);
    cctx.beginPath();
    v.forEach((x, i) => (i ? cctx.lineTo(X(i), Y(x)) : cctx.moveTo(X(i), Y(x))));
    cctx.strokeStyle = accent;
    cctx.lineWidth = 1.6;
    cctx.lineJoin = "round";
    cctx.stroke();
    cctx.fillStyle = accent;
    cctx.beginPath();
    cctx.arc(X(v.length - 1), Y(v[v.length - 1]), 2.8, 0, 2 * Math.PI);
    cctx.fill();
  }

  function drawControls() {
    playBtn.textContent = state.playing ? "Pause" : "Play";
    playBtn.setAttribute("aria-label", state.playing ? "Pause the fly" : "Let the fly play");
    stepBtn.disabled = state.playing || game.done;
    const v = SPEEDS[state.speed];
    speedText.textContent = `${v} move${v === 1 ? "" : "s"} / s`;
    slowerBtn.disabled = state.speed === 0;
    fasterBtn.disabled = state.speed === SPEEDS.length - 1;
    // Say so when this device can't keep up with the speed asked for.
    const got = state.rate.perSec;
    speedActual.textContent = state.playing && got && got < 0.85 * v ? ` · ~${got < 10 ? got.toFixed(1) : Math.round(got)} here` : "";
  }

  function drawOver() {
    over.hidden = !game.done;
    if (game.done) {
      over.replaceChildren(
        el("div", {}, [
          "Game over",
          el("small", { text: `${fmt(game.score)} points · best tile ${fmt(game.maxTile)} · ${fmt(game.moves)} moves` }),
        ])
      );
    }
  }

  // ---------------------------------------------------------------- game loop
  function think() {
    const t0 = performance.now();
    state.thought = brain.think(game.board, game.valid);
    state.thought.valid = game.valid;
    const ms = performance.now() - t0;
    state.msPerMove = state.msPerMove ? 0.9 * state.msPerMove + 0.1 * ms : ms;
    state.values.push(state.thought.value);
    statsEl.textContent = `${fmt(n)} neurons · ${fmt(meta.connections)} connections · ${state.msPerMove.toFixed(0)} ms per move on this device`;
  }

  function makeMove() {
    game.step(state.thought.move);
    state.thought.used = true;
    state.rate.moves++;
    drawBoard(true);
    drawOver();
    if (game.done) state.overUntil = performance.now() + 3500;
  }

  function newGame() {
    game.reset();
    state.thought = null;
    state.shownStep = -1;
    state.values = [];
    drawBoard(false);
    drawOver();
    drawMoves();
    drawCritic();
    drawBrain();
    drawControls();
  }

  /** Advances the game on its own clock; true if the brain view needs redrawing. */
  function playTick(now, dt) {
    if (game.done) {
      if (now > state.overUntil) newGame();
      return false;
    }
    const perSec = SPEEDS[state.speed];
    const period = 1000 / perSec;
    if (period < 60) return fastTick(now, dt, perSec); // too fast to watch it think
    state.due = 0;
    const answered = state.shownStep === brain.steps - 1 && now - state.tStart >= period;
    if (!state.thought || state.thought.used || answered) {
      if (state.thought && !state.thought.used) {
        makeMove();
        if (game.done) return false;
      }
      think();
      // Keep a steady beat: start the next move when the last was due, not when the
      // frame that noticed it came, unless the game has fallen a whole move behind.
      const due = state.tStart + period;
      state.tStart = answered && now - due < period ? due : now;
      state.shownStep = -1;
    }
    // Replay the recurrent steps over the first 70% of the move, then hold the answer.
    const step = Math.min(brain.steps - 1, Math.floor(((now - state.tStart) / (0.7 * period)) * brain.steps));
    if (step === state.shownStep) return false;
    state.shownStep = step;
    drawMoves();
    if (step === brain.steps - 1) drawCritic();
    return true;
  }

  /** Above ~16 moves/s: play every move that's due, within a time budget
   * (a slow device then plays as fast as it can rather than freezing), and draw once. */
  function fastTick(now, dt, perSec) {
    state.due = Math.min(state.due + dt * perSec, 1 + perSec / 4); // bank at most 1/4 s
    const t0 = performance.now();
    let moved = 0;
    while (state.due >= 1 && !game.done && performance.now() - t0 < SIM_BUDGET_MS) {
      think();
      game.step(state.thought.move);
      state.thought.used = true;
      state.due -= 1;
      moved++;
    }
    if (!moved) return false;
    state.rate.moves += moved;
    state.shownStep = brain.steps - 1;
    drawBoard(false);
    drawOver();
    if (game.done) state.overUntil = now + 3500;
    drawMoves();
    drawCritic();
    return true;
  }

  function measureRate(now) {
    const r = state.rate;
    if (!r.since) r.since = now;
    if (now - r.since < 1000) return;
    r.perSec = (r.moves * 1000) / (now - r.since);
    r.moves = 0;
    r.since = now;
    drawControls();
  }
  let lastNow = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = lastNow ? Math.min(0.1, (now - lastNow) / 1000) : 0;
    lastNow = now;
    if (!state.visible || document.hidden) {
      state.rate.since = 0; // don't count time spent out of sight
      return;
    }
    let redraw = state.playing && playTick(now, dt);
    // The game-over pause isn't the device being slow, so it isn't timed.
    if (state.playing && !game.done) measureRate(now);
    else state.rate.since = 0;
    if (state.view === "3d" && state.spin && !state.drag) {
      state.yaw += dt * SPIN;
      redraw = true;
    }
    if (redraw) drawBrain();
  }

  playBtn.addEventListener("click", () => {
    state.playing = !state.playing;
    state.rate = { moves: 0, since: 0, perSec: 0 };
    if (state.playing && game.done) newGame();
    drawControls();
  });
  stepBtn.addEventListener("click", () => {
    // One move per click, then show the brain's thinking about the next one.
    if (game.done) return;
    if (!state.thought || state.thought.used) think();
    makeMove();
    if (game.done) return drawControls();
    think();
    state.shownStep = brain.steps - 1;
    drawBrain();
    drawMoves();
    drawCritic();
    drawControls();
  });
  newBtn.addEventListener("click", newGame);
  const setSpeed = (i) => {
    state.speed = Math.max(0, Math.min(SPEEDS.length - 1, i));
    state.rate = { moves: 0, since: 0, perSec: 0 };
    drawControls();
  };
  slowerBtn.addEventListener("click", () => setSpeed(state.speed - 1));
  fasterBtn.addEventListener("click", () => setSpeed(state.speed + 1));
  viewBtns.forEach((b, i) => b.addEventListener("click", () => setView(VIEWS[i].key)));

  new ResizeObserver(() => {
    resize();
    drawCritic();
  }).observe(scope);
  new IntersectionObserver(([e]) => (state.visible = e.isIntersecting)).observe(root);

  resize();
  setView(state.view);
  newGame();
  requestAnimationFrame(frame);
  return { brain, game };
}
