const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const introScreen = document.getElementById("intro-screen");
const storyScreen = document.getElementById("story-screen");
const startBtn = document.getElementById("start-btn");
const skipStoryBtn = document.getElementById("skip-story-btn");
const storyPrevBtn = document.getElementById("story-prev-btn");
const storyNextBtn = document.getElementById("story-next-btn");
const storyNextLabel = document.getElementById("story-next-label");
const storyNum = document.getElementById("story-num");
const storyTitle = document.getElementById("story-title");
const storyBody = document.getElementById("story-body");
const survivorStrip = document.getElementById("survivor-strip");
const storyDots = document.querySelectorAll(".story-dots .dot");
const gameHud = document.getElementById("game-hud");
const helpHudBtn = document.getElementById("help-hud-btn");
const storyHudBtn = document.getElementById("story-hud-btn");
const backBtn = document.getElementById("back-btn");
const instructionsScreen = document.getElementById("instructions-screen");
const skipInstBtn = document.getElementById("skip-inst-btn");
const instBackBtn = document.getElementById("inst-back-btn");
const deployBtn = document.getElementById("deploy-btn");
const readyBanner = document.getElementById("ready-banner");
const rescuedCountEl = document.getElementById("rescued-count");
const hudScoreEl = document.getElementById("hud-score");
const signalBarsEl = document.getElementById("signal-bars");
const signalDistEl = document.getElementById("signal-dist");
const statusMessageEl = document.getElementById("status-message");
const victoryScreen = document.getElementById("victory-screen");
const victorySummaryEl = document.getElementById("victory-summary");
const scoreSurvivorsEl = document.getElementById("score-survivors");
const scoreSonarEl = document.getElementById("score-sonar");
const scoreProbeEl = document.getElementById("score-probe");
const scoreTotalEl = document.getElementById("score-total");
const playAgainBtn = document.getElementById("play-again-btn");
const toolsBar = document.getElementById("tools-bar");
const toolSonarBtn = document.getElementById("tool-sonar-btn");
const toolProbeBtn = document.getElementById("tool-probe-btn");
const sonarCountEl = document.getElementById("sonar-count");
const probeCountEl = document.getElementById("probe-count");

const storyChapters = [
  {
    title: "The Avalanche Strikes",
    body: "At dusk above North Ridge Pass, a sudden roar echoed across the valley. A massive slab avalanche broke free from the summit and swept over the snowy mountain trail, burying the expedition camp under heavy drifts and cutting off all radio contact.",
    showSurvivors: false,
  },
  {
    title: "Hidden Beneath the Snow",
    body: "Three members of the mountain team were scattered across the debris field before they could reach shelter. They are alive, hidden somewhere beneath the snowpack, waiting for someone to pick up their faint emergency beacons.",
    showSurvivors: true,
  },
  {
    title: "First Responder on Scene",
    body: "Nightfall is closing in and the wind is rising. Armed with your avalanche transceiver, probe, and shovel, you are the only rescuer close enough to reach them in time. Search the slope, locate every hidden survivor, and bring them home safely.",
    showSurvivors: false,
  },
];

const state = {
  mode: "intro", // "intro" | "story" | "playing"
  storyIndex: 0,
  width: 0,
  height: 0,
  time: 0,
  snowflakes: [],
  stars: [],
  trees: [],
  rocks: [],
  flags: [],
  mounds: [],
  tracks: [],
  survivors: [],
  sonarWave: null,
  sonarRevealTimer: 0,
  probeMarks: [],
  searchedSpots: [],
  feedbackPopups: [],
  tools: { sonar: 3, probe: 5 },
  score: 0,
  keys: new Set(),
  rescuer: {
    x: 0.5,
    y: 0.78,
    radius: 14,
    speed: 220,
    facingAngle: 0,
    walkPhase: 0,
    moving: false,
    lastTrackX: 0,
    lastTrackY: 0,
  },
  beacon: { x: 0.68, y: 0.74 },
};

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  canvas.width = Math.floor(state.width * dpr);
  canvas.height = Math.floor(state.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (state.snowflakes.length === 0) {
    initEnvironment();
    initSnowflakes();
  }
}

function initEnvironment() {
  // Twinkling stars in the upper sky
  state.stars = [];
  for (let i = 0; i < 65; i++) {
    state.stars.push({
      x: Math.random(),
      y: Math.random() * 0.42,
      r: 0.7 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 1 + Math.random() * 2,
    });
  }

  // Snow-covered pine trees along the upper tree line and flanks
  state.trees = [
    { nx: 0.04, ny: 0.68, scale: 1.05 },
    { nx: 0.09, ny: 0.64, scale: 0.85 },
    { nx: 0.14, ny: 0.67, scale: 0.92 },
    { nx: 0.21, ny: 0.62, scale: 0.68 },
    { nx: 0.28, ny: 0.63, scale: 0.62 },
    { nx: 0.72, ny: 0.61, scale: 0.64 },
    { nx: 0.79, ny: 0.64, scale: 0.78 },
    { nx: 0.86, ny: 0.62, scale: 0.9 },
    { nx: 0.92, ny: 0.66, scale: 1.08 },
    { nx: 0.97, ny: 0.63, scale: 0.82 },
    { nx: 0.05, ny: 0.85, scale: 1.15 },
    { nx: 0.95, ny: 0.88, scale: 1.12 },
  ];

  // Alpine rocks & boulders partially buried in the snow
  state.rocks = [
    { nx: 0.24, ny: 0.74, w: 38, h: 22 },
    { nx: 0.42, ny: 0.67, w: 28, h: 16 },
    { nx: 0.56, ny: 0.84, w: 46, h: 24 },
    { nx: 0.78, ny: 0.78, w: 34, h: 19 },
    { nx: 0.85, ny: 0.92, w: 42, h: 22 },
    { nx: 0.18, ny: 0.9, w: 30, h: 16 },
  ];

  // Avalanche debris snow mounds
  state.mounds = [
    { nx: 0.34, ny: 0.77, rx: 58, ry: 18 },
    { nx: 0.62, ny: 0.71, rx: 66, ry: 20 },
    { nx: 0.48, ny: 0.89, rx: 74, ry: 22 },
    { nx: 0.74, ny: 0.86, rx: 54, ry: 17 },
  ];

  // Orange trail marker flags guiding across the slope
  state.flags = [
    { nx: 0.17, ny: 0.75 },
    { nx: 0.31, ny: 0.69 },
    { nx: 0.52, ny: 0.66 },
    { nx: 0.69, ny: 0.68 },
    { nx: 0.83, ny: 0.73 },
  ];

  initSurvivors();
}

const LEVEL_1 = {
  number: 1,
  name: "North Ridge",
  sonar: 3,
  probe: 5,
  survivors: [
    { name: "Maya", role: "Lead Guide", nx: 0.33, ny: 0.81, coat: "#3b82f6" },
    { name: "Kieran", role: "Field Medic", nx: 0.66, ny: 0.72, coat: "#eab308" },
    { name: "Toby", role: "Radio Operator", nx: 0.77, ny: 0.89, coat: "#14b8a6" },
  ],
};

function initSurvivors() {
  // Load Level 1 hidden survivors in clear, accessible snowfield locations
  state.survivors = LEVEL_1.survivors.map((s) => ({
    ...s,
    rescued: false,
    reveal: false,
  }));
}

function initSnowflakes() {
  state.snowflakes = [];
  const count = 150;
  for (let i = 0; i < count; i++) {
    const depth = Math.random(); // 0 = far, 1 = near
    state.snowflakes.push({
      x: Math.random() * state.width,
      y: Math.random() * state.height,
      r: 0.9 + depth * 2.4,
      vy: 30 + depth * 72,
      vx: -18 - depth * 34,
      alpha: 0.25 + depth * 0.6,
    });
  }
}

function renderStory() {
  const chapter = storyChapters[state.storyIndex];
  storyNum.textContent = String(state.storyIndex + 1);
  storyTitle.textContent = chapter.title;
  storyBody.textContent = chapter.body;
  survivorStrip.classList.toggle("hidden", !chapter.showSurvivors);

  storyDots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === state.storyIndex);
  });

  storyPrevBtn.disabled = state.storyIndex === 0;
  storyNextLabel.textContent =
    state.storyIndex === storyChapters.length - 1 ? "Begin Search" : "Continue";
}

function showInstructions() {
  state.mode = "instructions";
  introScreen.classList.add("hidden");
  storyScreen.classList.add("hidden");
  instructionsScreen.classList.add("hidden");
  victoryScreen.classList.add("hidden");
  gameHud.classList.add("hidden");
  toolsBar.classList.add("hidden");
  readyBanner.classList.add("hidden");
  instructionsScreen.classList.remove("hidden");
}

function showStory() {
  state.mode = "story";
  state.storyIndex = 0;
  renderStory();
  introScreen.classList.add("hidden");
  instructionsScreen.classList.add("hidden");
  gameHud.classList.add("hidden");
  toolsBar.classList.add("hidden");
  readyBanner.classList.add("hidden");
  storyScreen.classList.remove("hidden");
}

function updateToolsHUD() {
  sonarCountEl.textContent = String(state.tools.sonar);
  probeCountEl.textContent = String(state.tools.probe);
  toolSonarBtn.disabled = state.tools.sonar <= 0;
  toolProbeBtn.disabled = state.tools.probe <= 0;
}

function useSonarPing() {
  if (state.mode !== "playing" || state.tools.sonar <= 0) return;
  state.tools.sonar -= 1;
  state.sonarWave = {
    x: state.rescuer.x,
    y: state.rescuer.y,
    radius: 10,
    maxRadius: Math.hypot(state.width, state.height) * 0.75,
  };
  state.sonarRevealTimer = 3.5;
  updateToolsHUD();
}

function useSnowProbe() {
  if (state.mode !== "playing" || state.tools.probe <= 0) return;
  state.tools.probe -= 1;
  const px = state.rescuer.x + Math.cos(state.rescuer.facingAngle) * 28;
  const py = state.rescuer.y + Math.sin(state.rescuer.facingAngle) * 28;

  let hit = false;
  for (const s of state.survivors) {
    if (s.rescued) continue;
    const d = Math.hypot(px - s.nx * state.width, py - s.ny * state.height);
    if (d < 115) {
      s.reveal = true;
      hit = true;
    }
  }

  state.probeMarks.push({ x: px, y: py, hit, timer: 4.5 });
  updateToolsHUD();
}

function startGame() {
  state.mode = "playing";
  initSurvivors();
  state.tools = { sonar: LEVEL_1.sonar, probe: LEVEL_1.probe };
  state.score = 0;
  hudScoreEl.textContent = "0";
  state.sonarWave = null;
  state.sonarRevealTimer = 0;
  state.probeMarks = [];
  state.searchedSpots = [];
  state.feedbackPopups = [];
  state.rescuer.x = state.width * 0.5;
  state.rescuer.y = state.height * 0.78;
  state.rescuer.lastTrackX = state.rescuer.x;
  state.rescuer.lastTrackY = state.rescuer.y;
  state.tracks = [];
  introScreen.classList.add("hidden");
  storyScreen.classList.add("hidden");
  instructionsScreen.classList.add("hidden");
  victoryScreen.classList.add("hidden");
  gameHud.classList.remove("hidden");
  toolsBar.classList.remove("hidden");
  readyBanner.classList.remove("hidden");
  updateToolsHUD();
  updateSearchHUD();
}

function showIntro() {
  state.mode = "intro";
  introScreen.classList.remove("hidden");
  storyScreen.classList.add("hidden");
  instructionsScreen.classList.add("hidden");
  victoryScreen.classList.add("hidden");
  gameHud.classList.add("hidden");
  toolsBar.classList.add("hidden");
  readyBanner.classList.add("hidden");
}

function addFeedback(x, y, text, color) {
  state.feedbackPopups.push({ x, y, text, color, timer: 1.6, maxTimer: 1.6 });
}

function investigateLocation(x, y) {
  if (state.mode !== "playing") return;

  // Check if any unrescued survivor is close enough to detect or rescue
  let nearest = Infinity;
  let nearestSurvivor = null;
  for (const s of state.survivors) {
    if (s.rescued) continue;
    const d = Math.hypot(x - s.nx * state.width, y - s.ny * state.height);
    if (d < nearest) {
      nearest = d;
      nearestSurvivor = s;
    }
  }

  let status = "clear";
  if (nearestSurvivor && nearest < 78) {
    status = "detected";
    nearestSurvivor.reveal = true;
    addFeedback(x, y - 16, "SURVIVOR DETECTED!", "#ff5a1f");
  } else if (nearestSurvivor && nearest < 180) {
    status = "warm";
    addFeedback(x, y - 16, "STRONG SIGNAL NEARBY", "#f59e0b");
  } else if (nearestSurvivor && nearest < 300) {
    status = "cool";
    addFeedback(x, y - 16, "FAINT SIGNAL", "#38bdf8");
  } else {
    addFeedback(x, y - 16, "AREA CLEAR", "#64748b");
  }

  state.searchedSpots.push({ x, y, status, age: 0 });
  if (state.searchedSpots.length > 24) state.searchedSpots.shift();
}

function tryRescueNearest() {
  if (state.mode !== "playing") return;
  for (const s of state.survivors) {
    if (s.rescued) continue;
    const sx = s.nx * state.width;
    const sy = s.ny * state.height;
    const dist = Math.hypot(state.rescuer.x - sx, state.rescuer.y - sy);
    if (dist < 78) {
      s.rescued = true;
      s.reveal = true;
      state.score += 500;
      hudScoreEl.textContent = String(state.score);
      addFeedback(sx, sy - 30, `${s.name.toUpperCase()} RESCUED! +500`, "#16a34a");
      updateSearchHUD();

      const allFound = state.survivors.every((sv) => sv.rescued);
      if (allFound) {
        state.mode = "victory";
        const survivorPts = state.survivors.length * 500;
        const sonarBonus = state.tools.sonar * 150;
        const probeBonus = state.tools.probe * 100;
        const totalScore = survivorPts + sonarBonus + probeBonus;
        state.score = totalScore;
        hudScoreEl.textContent = String(totalScore);

        victorySummaryEl.innerHTML =
          `Success! You located and rescued <strong>Maya</strong>, <strong>Kieran</strong>, and <strong>Toby</strong> at <strong>${LEVEL_1.name}</strong>.`;
        scoreSurvivorsEl.textContent = `+${survivorPts}`;
        scoreSonarEl.textContent = `+${sonarBonus} (${state.tools.sonar} left)`;
        scoreProbeEl.textContent = `+${probeBonus} (${state.tools.probe} left)`;
        scoreTotalEl.textContent = String(totalScore);

        victoryScreen.classList.remove("hidden");
        toolsBar.classList.add("hidden");
        readyBanner.classList.add("hidden");
      }
      return;
    }
  }

  // Not directly on a survivor: investigate the player's current location
  investigateLocation(state.rescuer.x, state.rescuer.y);
}

function updateSearchHUD() {
  const rescued = state.survivors.filter((s) => s.rescued).length;
  rescuedCountEl.textContent = `${rescued} / ${state.survivors.length}`;

  let nearest = Infinity;
  let nearestSurvivor = null;
  for (const s of state.survivors) {
    if (s.rescued) continue;
    const d = Math.hypot(state.rescuer.x - s.nx * state.width, state.rescuer.y - s.ny * state.height);
    if (d < nearest) {
      nearest = d;
      nearestSurvivor = s;
    }
  }

  const bars = signalBarsEl.querySelectorAll("span");
  signalBarsEl.classList.remove("warm", "hot");

  if (!nearestSurvivor) {
    signalDistEl.textContent = "DONE";
    bars.forEach((b) => b.classList.add("on"));
    return;
  }

  const meters = Math.max(1, Math.round(nearest / 18));
  signalDistEl.textContent = `${meters} m`;

  let lit = 1;
  if (nearest < 78) {
    lit = 4;
    signalBarsEl.classList.add("hot");
    nearestSurvivor.reveal = true;
    statusMessageEl.innerHTML = `<strong>Signal locked!</strong> Press <kbd>E</kbd> or <kbd>Space</kbd> to rescue buried survivor.`;
  } else if (nearest < 180) {
    lit = 3;
    signalBarsEl.classList.add("warm");
    statusMessageEl.innerHTML = `<strong>Strong signal nearby!</strong> Keep closing in to pinpoint the survivor.`;
  } else if (nearest < 320) {
    lit = 2;
    statusMessageEl.innerHTML = `<strong>Faint beacon detected.</strong> Follow the stronger bars.`;
  } else {
    lit = 1;
    statusMessageEl.innerHTML = `<strong>Search the snowfield.</strong> Follow your beacon signal to locate all 3 hidden survivors.`;
  }

  bars.forEach((b, i) => b.classList.toggle("on", i < lit));
}

startBtn.addEventListener("click", showStory);
skipStoryBtn.addEventListener("click", showInstructions);
skipInstBtn.addEventListener("click", startGame);
instBackBtn.addEventListener("click", showStory);
deployBtn.addEventListener("click", startGame);
helpHudBtn.addEventListener("click", showInstructions);
storyHudBtn.addEventListener("click", showStory);
backBtn.addEventListener("click", showIntro);
playAgainBtn.addEventListener("click", startGame);
toolSonarBtn.addEventListener("click", useSonarPing);
toolProbeBtn.addEventListener("click", useSnowProbe);

canvas.addEventListener("click", (e) => {
  if (state.mode !== "playing") return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  if (y < state.height * 0.58) return; // Only investigate the snowfield
  investigateLocation(x, y);
});

storyPrevBtn.addEventListener("click", () => {
  if (state.storyIndex > 0) {
    state.storyIndex -= 1;
    renderStory();
  }
});

storyNextBtn.addEventListener("click", () => {
  if (state.storyIndex < storyChapters.length - 1) {
    state.storyIndex += 1;
    renderStory();
  } else {
    showInstructions();
  }
});

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  state.keys.add(key);
  if (key === "enter" || key === " ") {
    if (state.mode === "intro") {
      e.preventDefault();
      showStory();
    } else if (state.mode === "story") {
      e.preventDefault();
      storyNextBtn.click();
    } else if (state.mode === "instructions") {
      e.preventDefault();
      startGame();
    } else if (state.mode === "playing" && key === " ") {
      e.preventDefault();
      tryRescueNearest();
    }
  } else if (key === "e" && state.mode === "playing") {
    tryRescueNearest();
  } else if ((key === "1" || key === "q") && state.mode === "playing") {
    useSonarPing();
  } else if ((key === "2" || key === "f") && state.mode === "playing") {
    useSnowProbe();
  }
});

window.addEventListener("keyup", (e) => {
  state.keys.delete(e.key.toLowerCase());
});

window.addEventListener("resize", resizeCanvas);

function drawSky() {
  const sky = ctx.createLinearGradient(0, 0, 0, state.height);
  sky.addColorStop(0, "#06101c");
  sky.addColorStop(0.38, "#102438");
  sky.addColorStop(0.68, "#22415c");
  sky.addColorStop(1, "#dbe9f4");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, state.width, state.height);

  // Twinkling stars
  for (const s of state.stars) {
    const twinkle = 0.45 + 0.55 * Math.sin(state.time * s.speed + s.phase);
    ctx.beginPath();
    ctx.arc(s.x * state.width, s.y * state.height, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(235, 245, 255, ${twinkle * 0.85})`;
    ctx.fill();
  }

  // Moon glow & crescent moon
  const mx = state.width * 0.82;
  const my = state.height * 0.16;
  const glow = ctx.createRadialGradient(mx, my, 8, mx, my, 120);
  glow.addColorStop(0, "rgba(210, 232, 255, 0.32)");
  glow.addColorStop(1, "rgba(210, 232, 255, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(mx, my, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(mx, my, 24, 0, Math.PI * 2);
  ctx.fillStyle = "#e8f3ff";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(mx - 8, my - 5, 21, 0, Math.PI * 2);
  ctx.fillStyle = "#0c1d2f";
  ctx.fill();
}

function drawRidge(points, color) {
  ctx.beginPath();
  ctx.moveTo(0, state.height);
  for (const [px, py] of points) {
    ctx.lineTo(px * state.width, py * state.height);
  }
  ctx.lineTo(state.width, state.height);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawSnowCap(peakX, peakY, leftX, leftY, rightX, rightY) {
  const px = peakX * state.width;
  const py = peakY * state.height;
  const lx = leftX * state.width;
  const ly = leftY * state.height;
  const rx = rightX * state.width;
  const ry = rightY * state.height;

  // Lit side (right, facing moon)
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(rx, ry);
  ctx.lineTo(px + (rx - px) * 0.25, py + (ry - py) * 0.72);
  ctx.lineTo(px, py + (ry - py) * 0.55);
  ctx.closePath();
  ctx.fillStyle = "rgba(235, 245, 255, 0.85)";
  ctx.fill();

  // Shaded side (left)
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(lx, ly);
  ctx.lineTo(px + (lx - px) * 0.3, py + (ly - py) * 0.75);
  ctx.lineTo(px, py + (ry - py) * 0.55);
  ctx.closePath();
  ctx.fillStyle = "rgba(155, 190, 218, 0.55)";
  ctx.fill();
}

function drawMountains() {
  // Distant peaks
  drawRidge(
    [
      [0, 0.54],
      [0.14, 0.35],
      [0.28, 0.48],
      [0.45, 0.26],
      [0.62, 0.46],
      [0.78, 0.29],
      [0.92, 0.44],
      [1, 0.38],
    ],
    "#183047"
  );
  drawSnowCap(0.14, 0.35, 0.08, 0.43, 0.2, 0.42);
  drawSnowCap(0.45, 0.26, 0.37, 0.37, 0.53, 0.36);
  drawSnowCap(0.78, 0.29, 0.71, 0.38, 0.84, 0.37);

  // Mid peaks
  drawRidge(
    [
      [0, 0.62],
      [0.18, 0.46],
      [0.36, 0.57],
      [0.54, 0.4],
      [0.72, 0.55],
      [0.88, 0.46],
      [1, 0.58],
    ],
    "#274663"
  );
  drawSnowCap(0.18, 0.46, 0.12, 0.53, 0.24, 0.52);
  drawSnowCap(0.54, 0.4, 0.47, 0.48, 0.61, 0.47);
  drawSnowCap(0.88, 0.46, 0.82, 0.52, 0.93, 0.51);

  // Foreground avalanche slope
  const slopeGrad = ctx.createLinearGradient(0, state.height * 0.56, 0, state.height);
  slopeGrad.addColorStop(0, "#b8cfe0");
  slopeGrad.addColorStop(0.4, "#d8e6f0");
  slopeGrad.addColorStop(1, "#edf4f9");
  drawRidge(
    [
      [0, 0.66],
      [0.24, 0.6],
      [0.5, 0.63],
      [0.76, 0.58],
      [1, 0.63],
    ],
    slopeGrad
  );

  // Subtle avalanche debris mounds
  for (const m of state.mounds) {
    const mx = m.nx * state.width;
    const my = m.ny * state.height;
    ctx.beginPath();
    ctx.ellipse(mx, my + 4, m.rx, m.ry, 0, Math.PI, 0, false);
    ctx.fillStyle = "rgba(140, 172, 198, 0.28)";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(mx, my, m.rx * 0.92, m.ry * 0.85, 0, Math.PI, 0, false);
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.fill();
  }
}

function drawTree(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.beginPath();
  ctx.ellipse(6, 4, 22, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(11, 28, 44, 0.22)";
  ctx.fill();

  // Trunk
  ctx.fillStyle = "#3f2e24";
  ctx.fillRect(-4, -12, 8, 16);

  // Layered pine boughs + snow caps
  const tiers = [
    { y: -10, w: 26, h: 28 },
    { y: -28, w: 21, h: 26 },
    { y: -44, w: 15, h: 22 },
  ];
  for (const t of tiers) {
    ctx.beginPath();
    ctx.moveTo(0, t.y - t.h);
    ctx.lineTo(-t.w, t.y);
    ctx.lineTo(t.w, t.y);
    ctx.closePath();
    ctx.fillStyle = "#163d35";
    ctx.fill();

    // Snow cap on bough
    ctx.beginPath();
    ctx.moveTo(0, t.y - t.h);
    ctx.lineTo(-t.w * 0.62, t.y - t.h * 0.36);
    ctx.quadraticCurveTo(0, t.y - t.h * 0.2, t.w * 0.62, t.y - t.h * 0.36);
    ctx.closePath();
    ctx.fillStyle = "#eef6fc";
    ctx.fill();
  }

  ctx.restore();
}

function drawRock(x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);

  // Shadow
  ctx.beginPath();
  ctx.ellipse(4, 3, w * 0.56, h * 0.26, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(11, 28, 44, 0.22)";
  ctx.fill();

  // Jagged boulder body
  ctx.beginPath();
  ctx.moveTo(-w * 0.52, 2);
  ctx.lineTo(-w * 0.36, -h * 0.68);
  ctx.lineTo(-w * 0.04, -h);
  ctx.lineTo(w * 0.34, -h * 0.72);
  ctx.lineTo(w * 0.52, 2);
  ctx.closePath();
  ctx.fillStyle = "#4d5d6c";
  ctx.fill();

  // Shaded right facet
  ctx.beginPath();
  ctx.moveTo(-w * 0.04, -h);
  ctx.lineTo(w * 0.34, -h * 0.72);
  ctx.lineTo(w * 0.52, 2);
  ctx.lineTo(w * 0.08, 2);
  ctx.closePath();
  ctx.fillStyle = "#364452";
  ctx.fill();

  // Snow cap on top
  ctx.beginPath();
  ctx.moveTo(-w * 0.36, -h * 0.68);
  ctx.lineTo(-w * 0.04, -h);
  ctx.lineTo(w * 0.34, -h * 0.72);
  ctx.quadraticCurveTo(0, -h * 0.45, -w * 0.36, -h * 0.68);
  ctx.fillStyle = "#eef6fc";
  ctx.fill();

  ctx.restore();
}

function drawBaseCampTent() {
  const x = state.width * 0.12;
  const y = state.height * 0.73;

  ctx.save();
  ctx.translate(x, y);

  // Soft warm lantern glow
  const flicker = 0.85 + 0.15 * Math.sin(state.time * 5);
  const glow = ctx.createRadialGradient(8, -10, 2, 8, -10, 42);
  glow.addColorStop(0, `rgba(255, 196, 92, ${0.42 * flicker})`);
  glow.addColorStop(1, "rgba(255, 196, 92, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(8, -10, 42, 0, Math.PI * 2);
  ctx.fill();

  // Tent shadow
  ctx.beginPath();
  ctx.ellipse(2, 4, 34, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(11, 28, 44, 0.24)";
  ctx.fill();

  // Tent body
  ctx.beginPath();
  ctx.moveTo(-30, 3);
  ctx.lineTo(-6, -32);
  ctx.lineTo(28, 3);
  ctx.closePath();
  ctx.fillStyle = "#e05824";
  ctx.fill();

  // Tent door glow
  ctx.beginPath();
  ctx.moveTo(-4, 3);
  ctx.lineTo(-6, -24);
  ctx.lineTo(14, 3);
  ctx.closePath();
  ctx.fillStyle = "#ffd180";
  ctx.fill();

  // Snow dusting on tent roof
  ctx.beginPath();
  ctx.moveTo(-6, -32);
  ctx.lineTo(-22, -8);
  ctx.lineTo(-10, -14);
  ctx.closePath();
  ctx.fillStyle = "#f2f8fc";
  ctx.fill();

  ctx.restore();
}

function drawTrailFlag(x, y) {
  const sway = Math.sin(state.time * 3 + x * 0.05) * 3;
  ctx.save();
  ctx.translate(x, y);

  // Pole
  ctx.strokeStyle = "#33475b";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(0, -28);
  ctx.stroke();

  // Orange pennant flag
  ctx.fillStyle = "#ff5a1f";
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(16 + sway, -22);
  ctx.lineTo(0, -16);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawTrailSign() {
  const x = state.width * 0.42;
  const y = state.height * 0.65;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.14);

  ctx.fillStyle = "#5c4033";
  ctx.fillRect(-3, -24, 6, 26);

  ctx.fillStyle = "#8a624a";
  ctx.fillRect(-20, -28, 40, 11);
  ctx.fillStyle = "#eef6fc";
  ctx.fillRect(-20, -30, 40, 4);

  ctx.restore();
}

function drawEnvironmentObjects() {
  // Draw back-to-front by vertical position
  drawTrailSign();
  drawBaseCampTent();

  for (const f of state.flags) {
    drawTrailFlag(f.nx * state.width, f.ny * state.height);
  }
  for (const r of state.rocks) {
    drawRock(r.nx * state.width, r.ny * state.height, r.w, r.h);
  }
  for (const t of state.trees) {
    drawTree(t.nx * state.width, t.ny * state.height, t.scale);
  }
}

function drawTracks() {
  for (const tr of state.tracks) {
    ctx.beginPath();
    ctx.ellipse(tr.x, tr.y + 12, 5, 2.5, tr.angle, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(110, 145, 175, ${tr.alpha})`;
    ctx.fill();
  }
}

function drawBeaconPulse() {
  if (state.mode !== "intro" && state.mode !== "story") return;
  const bx = state.beacon.x * state.width;
  const by = state.beacon.y * state.height;
  const cycle = (state.time * 0.9) % 1;
  const radius = 10 + cycle * 65;
  const alpha = (1 - cycle) * 0.65;

  ctx.beginPath();
  ctx.arc(bx, by, radius, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255, 90, 31, ${alpha})`;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(bx, by, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#ff5a1f";
  ctx.fill();
}

function drawSurvivors() {
  if (state.mode !== "playing" && state.mode !== "victory") return;

  for (const s of state.survivors) {
    const sx = s.nx * state.width;
    const sy = s.ny * state.height;

    if (!s.rescued) {
      // Hidden under the snow: only show disturbance & beacon ring once detected nearby
      if (s.reveal) {
        const pulse = (state.time * 1.4) % 1;
        ctx.beginPath();
        ctx.arc(sx, sy, 12 + pulse * 36, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 90, 31, ${(1 - pulse) * 0.8})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Subtle snow mound hint
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 18, 9, 0, Math.PI, 0, false);
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.fill();

        // Prompt label
        ctx.font = "700 12px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ff5a1f";
        ctx.fillText("PRESS E", sx, sy - 20);
      }
      continue;
    }

    // Rescued survivor standing above the snow
    ctx.save();
    ctx.translate(sx, sy);

    // Shadow
    ctx.beginPath();
    ctx.ellipse(0, 12, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(11, 22, 34, 0.24)";
    ctx.fill();

    // Waving arms
    const wave = Math.sin(state.time * 6 + sx) * 4;
    ctx.strokeStyle = s.coat;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(-16, -12 + wave);
    ctx.moveTo(8, -2);
    ctx.lineTo(16, -12 - wave);
    ctx.stroke();

    // Coat
    ctx.fillStyle = s.coat;
    ctx.beginPath();
    ctx.roundRect(-9, -8, 18, 18, 6);
    ctx.fill();

    // Head
    ctx.fillStyle = "#fde6d2";
    ctx.beginPath();
    ctx.arc(0, -13, 7, 0, Math.PI * 2);
    ctx.fill();

    // Beanie
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(0, -15, 7, Math.PI, 0, false);
    ctx.fill();

    // Name tag
    ctx.font = "700 12px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#166534";
    ctx.fillText(`${s.name} ✓`, 0, -28);

    ctx.restore();
  }
}

function getObstacles() {
  const obstacles = [];

  // Base camp tent
  obstacles.push({
    x: state.width * 0.12,
    y: state.height * 0.73,
    radius: 26,
  });

  // Rocks & boulders
  for (const r of state.rocks) {
    obstacles.push({
      x: r.nx * state.width,
      y: r.ny * state.height - r.h * 0.2,
      radius: Math.max(r.w, r.h) * 0.42,
    });
  }

  // Pine tree trunks
  for (const t of state.trees) {
    obstacles.push({
      x: t.nx * state.width,
      y: t.ny * state.height,
      radius: 14 * t.scale,
    });
  }

  return obstacles;
}

function resolveCollisions(player) {
  // 1. Keep player within the walkable snowfield bounds
  const padX = player.radius + 12;
  const minY = state.height * 0.62;
  const maxY = state.height - player.radius - 14;
  player.x = Math.max(padX, Math.min(state.width - padX, player.x));
  player.y = Math.max(minY, Math.min(maxY, player.y));

  // 2. Circle-vs-circle push-out against rocks, trees, and base camp tent
  const obstacles = getObstacles();
  for (const obs of obstacles) {
    const dx = player.x - obs.x;
    const dy = player.y - obs.y;
    const dist = Math.hypot(dx, dy);
    const minDist = player.radius + obs.radius;

    if (dist > 0 && dist < minDist) {
      const overlap = minDist - dist;
      player.x += (dx / dist) * overlap;
      player.y += (dy / dist) * overlap;
    } else if (dist === 0) {
      player.y += minDist;
    }
  }
}

function drawRescuer(dt) {
  if (state.mode !== "playing") return;

  const p = state.rescuer;
  let dx = 0;
  let dy = 0;
  if (state.keys.has("arrowleft") || state.keys.has("a")) dx -= 1;
  if (state.keys.has("arrowright") || state.keys.has("d")) dx += 1;
  if (state.keys.has("arrowup") || state.keys.has("w")) dy -= 1;
  if (state.keys.has("arrowdown") || state.keys.has("s")) dy += 1;

  p.moving = dx !== 0 || dy !== 0;

  if (p.moving) {
    const len = Math.hypot(dx, dy);
    const nx = dx / len;
    const ny = dy / len;
    p.x += nx * p.speed * dt;
    p.y += ny * p.speed * dt;
    p.facingAngle = Math.atan2(ny, nx);
    p.walkPhase += dt * 12;

    resolveCollisions(p);

    // Leave subtle footprints in the snow
    const dist = Math.hypot(p.x - p.lastTrackX, p.y - p.lastTrackY);
    if (dist > 16) {
      state.tracks.push({
        x: p.x,
        y: p.y,
        angle: p.facingAngle,
        alpha: 0.45,
      });
      if (state.tracks.length > 60) state.tracks.shift();
      p.lastTrackX = p.x;
      p.lastTrackY = p.y;
    }
  } else {
    resolveCollisions(p);
  }

  const x = p.x;
  const y = p.y;
  const stride = p.moving ? Math.sin(p.walkPhase) * 4 : 0;

  ctx.save();
  ctx.translate(x, y);

  // Subtle headlamp cone facing direction of travel
  ctx.save();
  ctx.rotate(p.facingAngle);
  const beam = ctx.createRadialGradient(8, 0, 4, 52, 0, 58);
  beam.addColorStop(0, "rgba(255, 244, 196, 0.28)");
  beam.addColorStop(1, "rgba(255, 244, 196, 0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(6, -4);
  ctx.lineTo(84, -30);
  ctx.lineTo(84, 30);
  ctx.lineTo(6, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Ground shadow
  ctx.beginPath();
  ctx.ellipse(0, 15, 14, 5.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(11, 22, 34, 0.28)";
  ctx.fill();

  // Boots (animated stride)
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.ellipse(-5, 12 + stride * 0.6, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(5, 12 - stride * 0.6, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rescue backpack & antenna
  ctx.fillStyle = "#243b53";
  ctx.beginPath();
  ctx.roundRect(-13, -10, 8, 16, 3);
  ctx.fill();
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(-10, -21);
  ctx.stroke();

  // Torso (high-vis orange parka)
  ctx.beginPath();
  ctx.roundRect(-10, -11, 20, 21, 7);
  ctx.fillStyle = "#ff5a1f";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#b8350b";
  ctx.stroke();

  // Reflective rescue stripe
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(-9, -1, 18, 3.5);

  // Arms
  ctx.fillStyle = "#e04810";
  ctx.beginPath();
  ctx.ellipse(-11, 0 - stride * 0.5, 3.5, 7, 0.2, 0, Math.PI * 2);
  ctx.ellipse(11, 0 + stride * 0.5, 3.5, 7, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Helmet
  ctx.beginPath();
  ctx.arc(0, -14, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#cbd5e1";
  ctx.stroke();

  // Goggles
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(-6, -16, 12, 5, 2);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(-4.5, -15, 9, 2.5);

  ctx.restore();
}

function updateAndDrawSnow(dt) {
  for (const f of state.snowflakes) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;

    if (f.y > state.height + 5) {
      f.y = -5;
      f.x = Math.random() * (state.width + 60);
    }
    if (f.x < -10) {
      f.x = state.width + 10;
    }

    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
    ctx.fill();
  }
}

function updateAndDrawSearchTools(dt) {
  // Expanding sonar ping wave
  if (state.sonarWave) {
    state.sonarWave.radius += 520 * dt;
    const progress = state.sonarWave.radius / state.sonarWave.maxRadius;
    const alpha = Math.max(0, (1 - progress) * 0.75);
    ctx.beginPath();
    ctx.arc(state.sonarWave.x, state.sonarWave.y, state.sonarWave.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    if (progress >= 1) {
      state.sonarWave = null;
    }
  }

  // While sonar reveal is active, show subtle pulsing rings at hidden survivors
  if (state.sonarRevealTimer > 0) {
    state.sonarRevealTimer = Math.max(0, state.sonarRevealTimer - dt);
    const alpha = Math.min(1, state.sonarRevealTimer) * 0.85;
    for (const s of state.survivors) {
      if (s.rescued) continue;
      const sx = s.nx * state.width;
      const sy = s.ny * state.height;
      ctx.beginPath();
      ctx.arc(sx, sy, 18 + Math.sin(state.time * 8) * 6, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Direction arrow from player toward survivor
      const angle = Math.atan2(sy - state.rescuer.y, sx - state.rescuer.x);
      const ax = state.rescuer.x + Math.cos(angle) * 34;
      const ay = state.rescuer.y + Math.sin(angle) * 34;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(angle);
      ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-5, -5);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Snow probe marks
  for (let i = state.probeMarks.length - 1; i >= 0; i--) {
    const pm = state.probeMarks[i];
    pm.timer -= dt;
    if (pm.timer <= 0) {
      state.probeMarks.splice(i, 1);
      continue;
    }
    const alpha = Math.min(1, pm.timer);
    ctx.save();
    ctx.translate(pm.x, pm.y);
    ctx.strokeStyle = pm.hit ? `rgba(255, 90, 31, ${alpha})` : `rgba(100, 116, 139, ${alpha})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -18);
    ctx.stroke();
    ctx.font = "700 11px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = pm.hit ? `rgba(255, 90, 31, ${alpha})` : `rgba(71, 85, 105, ${alpha})`;
    ctx.fillText(pm.hit ? "HIT!" : "NO HIT", 0, -23);
    ctx.restore();
  }

  // Investigated location rings (Phase 7: Search Mechanism)
  for (const spot of state.searchedSpots) {
    spot.age += dt;
    const expand = Math.min(1, spot.age * 3);
    const radius = 10 + expand * 16;
    const colorMap = {
      detected: "rgba(255, 90, 31, 0.72)",
      warm: "rgba(245, 158, 11, 0.58)",
      cool: "rgba(56, 189, 248, 0.5)",
      clear: "rgba(100, 116, 139, 0.35)",
    };
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = colorMap[spot.status] || colorMap.clear;
    ctx.lineWidth = 2;
    ctx.setLineDash(spot.status === "clear" ? [4, 4] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Floating feedback callouts
  for (let i = state.feedbackPopups.length - 1; i >= 0; i--) {
    const fb = state.feedbackPopups[i];
    fb.timer -= dt;
    fb.y -= 24 * dt;
    if (fb.timer <= 0) {
      state.feedbackPopups.splice(i, 1);
      continue;
    }
    const alpha = Math.min(1, fb.timer / 0.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "800 12px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = fb.color;
    ctx.fillText(fb.text, fb.x, fb.y);
    ctx.restore();
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  state.time += dt;

  drawSky();
  drawMountains();
  drawTracks();
  drawEnvironmentObjects();
  drawSurvivors();
  drawBeaconPulse();
  updateAndDrawSearchTools(dt);
  drawRescuer(dt);
  if (state.mode === "playing") updateSearchHUD();
  updateAndDrawSnow(dt);

  requestAnimationFrame(loop);
}

resizeCanvas();
requestAnimationFrame(loop);
