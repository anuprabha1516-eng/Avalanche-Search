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
const storyHudBtn = document.getElementById("story-hud-btn");
const backBtn = document.getElementById("back-btn");
const readyBanner = document.getElementById("ready-banner");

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
  keys: new Set(),
  rescuer: { x: 0.5, y: 0.78, speed: 220 },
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
    initSnowflakes();
  }
}

function initSnowflakes() {
  state.snowflakes = [];
  const count = 130;
  for (let i = 0; i < count; i++) {
    state.snowflakes.push({
      x: Math.random() * state.width,
      y: Math.random() * state.height,
      r: 1 + Math.random() * 2.6,
      vy: 38 + Math.random() * 68,
      vx: -25 - Math.random() * 30,
      alpha: 0.3 + Math.random() * 0.6,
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

function showStory() {
  state.mode = "story";
  state.storyIndex = 0;
  renderStory();
  introScreen.classList.add("hidden");
  gameHud.classList.add("hidden");
  readyBanner.classList.add("hidden");
  storyScreen.classList.remove("hidden");
}

function startGame() {
  state.mode = "playing";
  state.rescuer.x = state.width * 0.5;
  state.rescuer.y = state.height * 0.78;
  introScreen.classList.add("hidden");
  storyScreen.classList.add("hidden");
  gameHud.classList.remove("hidden");
  readyBanner.classList.remove("hidden");
}

function showIntro() {
  state.mode = "intro";
  introScreen.classList.remove("hidden");
  storyScreen.classList.add("hidden");
  gameHud.classList.add("hidden");
  readyBanner.classList.add("hidden");
}

startBtn.addEventListener("click", showStory);
skipStoryBtn.addEventListener("click", startGame);
storyHudBtn.addEventListener("click", showStory);
backBtn.addEventListener("click", showIntro);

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
    startGame();
  }
});

window.addEventListener("keydown", (e) => {
  state.keys.add(e.key.toLowerCase());
  if (e.key === "Enter" || e.key === " ") {
    if (state.mode === "intro") {
      e.preventDefault();
      showStory();
    } else if (state.mode === "story") {
      e.preventDefault();
      storyNextBtn.click();
    }
  }
});

window.addEventListener("keyup", (e) => {
  state.keys.delete(e.key.toLowerCase());
});

window.addEventListener("resize", resizeCanvas);

function drawSky() {
  const sky = ctx.createLinearGradient(0, 0, 0, state.height);
  sky.addColorStop(0, "#07111d");
  sky.addColorStop(0.45, "#12263a");
  sky.addColorStop(0.75, "#23405a");
  sky.addColorStop(1, "#dbe9f4");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, state.width, state.height);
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

function drawMountains() {
  // Distant peaks
  drawRidge(
    [
      [0, 0.54],
      [0.14, 0.36],
      [0.28, 0.48],
      [0.45, 0.28],
      [0.62, 0.46],
      [0.78, 0.31],
      [0.92, 0.44],
      [1, 0.38],
    ],
    "#183047"
  );

  // Mid peaks with snow shading
  drawRidge(
    [
      [0, 0.62],
      [0.18, 0.48],
      [0.36, 0.58],
      [0.54, 0.41],
      [0.72, 0.56],
      [0.88, 0.47],
      [1, 0.58],
    ],
    "#274663"
  );

  // Foreground avalanche slope
  const slopeGrad = ctx.createLinearGradient(0, state.height * 0.56, 0, state.height);
  slopeGrad.addColorStop(0, "#b8cfe0");
  slopeGrad.addColorStop(0.45, "#d8e6f0");
  slopeGrad.addColorStop(1, "#edf4f9");
  drawRidge(
    [
      [0, 0.66],
      [0.24, 0.6],
      [0.5, 0.64],
      [0.76, 0.57],
      [1, 0.63],
    ],
    slopeGrad
  );
}

function drawBeaconPulse() {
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

  if (state.mode === "intro") {
    ctx.beginPath();
    ctx.arc(bx, by, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#ff5a1f";
    ctx.fill();
  }
}

function drawRescuer(dt) {
  if (state.mode !== "playing") return;

  let dx = 0;
  let dy = 0;
  if (state.keys.has("arrowleft") || state.keys.has("a")) dx -= 1;
  if (state.keys.has("arrowright") || state.keys.has("d")) dx += 1;
  if (state.keys.has("arrowup") || state.keys.has("w")) dy -= 1;
  if (state.keys.has("arrowdown") || state.keys.has("s")) dy += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    state.rescuer.x += (dx / len) * state.rescuer.speed * dt;
    state.rescuer.y += (dy / len) * state.rescuer.speed * dt;
  }

  // Keep rescuer inside the snowfield bounds
  state.rescuer.x = Math.max(24, Math.min(state.width - 24, state.rescuer.x));
  state.rescuer.y = Math.max(state.height * 0.62, Math.min(state.height - 28, state.rescuer.y));

  const x = state.rescuer.x;
  const y = state.rescuer.y;

  // Shadow
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 14, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(11, 22, 34, 0.25)";
  ctx.fill();

  // Rescuer body (high-vis jacket)
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#ff5a1f";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  // Helmet / center marker
  ctx.beginPath();
  ctx.arc(x, y - 3, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#0b1622";
  ctx.fill();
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

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  state.time += dt;

  drawSky();
  drawMountains();
  drawBeaconPulse();
  drawRescuer(dt);
  updateAndDrawSnow(dt);

  requestAnimationFrame(loop);
}

resizeCanvas();
requestAnimationFrame(loop);
