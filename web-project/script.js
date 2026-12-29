const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const status = document.querySelector("#game-status");
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

if (!context) {
  throw new Error("Unable to initialize the game canvas.");
}

const player = {
  x: (GAME_WIDTH - 28) / 2,
  y: (GAME_HEIGHT - 28) / 2,
  size: 28,
  speed: 240,
};
const keys = new Set();
let previousTime = 0;

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const style = window.getComputedStyle(canvas);
  const pixelRatio = window.devicePixelRatio || 1;
  const contentWidth =
    bounds.width - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
  const contentHeight =
    bounds.height - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth);

  canvas.width = Math.round(contentWidth * pixelRatio);
  canvas.height = Math.round(contentHeight * pixelRatio);
  context.setTransform(
    canvas.width / GAME_WIDTH,
    0,
    0,
    canvas.height / GAME_HEIGHT,
    0,
    0
  );
}

function draw() {
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  context.strokeStyle = "#1e293b";
  context.lineWidth = 1;

  for (let x = 0.5; x < GAME_WIDTH; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, GAME_HEIGHT);
    context.stroke();
  }

  for (let y = 0.5; y < GAME_HEIGHT; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(GAME_WIDTH, y);
    context.stroke();
  }

  context.fillStyle = "#60a5fa";
  context.shadowColor = "rgb(96 165 250 / 45%)";
  context.shadowBlur = 18;
  context.beginPath();
  context.roundRect(player.x, player.y, player.size, player.size, 7);
  context.fill();
  context.shadowBlur = 0;
}

function update(time) {
  const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
  previousTime = time;

  const horizontal =
    Number(keys.has("arrowright") || keys.has("d")) -
    Number(keys.has("arrowleft") || keys.has("a"));
  const vertical =
    Number(keys.has("arrowdown") || keys.has("s")) -
    Number(keys.has("arrowup") || keys.has("w"));
  const length = Math.hypot(horizontal, vertical) || 1;

  player.x = Math.max(
    0,
    Math.min(GAME_WIDTH - player.size, player.x + (horizontal / length) * player.speed * delta)
  );
  player.y = Math.max(
    0,
    Math.min(GAME_HEIGHT - player.size, player.y + (vertical / length) * player.speed * delta)
  );

  draw();
  window.requestAnimationFrame(update);
}

const movementKeys = new Set([
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "w",
  "a",
  "s",
  "d",
]);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (document.activeElement === canvas && movementKeys.has(key)) {
    event.preventDefault();
    keys.add(key);
    status.textContent = "Playing";
  }
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => keys.clear());
window.addEventListener("resize", resizeCanvas);
new ResizeObserver(resizeCanvas).observe(canvas);
canvas.addEventListener("pointerdown", () => canvas.focus());

resizeCanvas();
window.requestAnimationFrame(update);
