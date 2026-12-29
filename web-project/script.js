const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const status = document.querySelector("#game-status");

if (!context) {
  throw new Error("Unable to initialize the game canvas.");
}

const player = { x: 0, y: 0, size: 28, speed: 240 };
const keys = new Set();
let width = 0;
let height = 0;
let previousTime = 0;

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  width = bounds.width;
  height = bounds.height;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  player.x = Math.min(Math.max(player.x, 0), width - player.size);
  player.y = Math.min(Math.max(player.y, 0), height - player.size);
}

function draw() {
  context.clearRect(0, 0, width, height);
  context.strokeStyle = "#1e293b";
  context.lineWidth = 1;

  for (let x = 0.5; x < width; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }

  for (let y = 0.5; y < height; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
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
    Math.min(width - player.size, player.x + (horizontal / length) * player.speed * delta)
  );
  player.y = Math.max(
    0,
    Math.min(height - player.size, player.y + (vertical / length) * player.speed * delta)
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
canvas.addEventListener("pointerdown", () => canvas.focus());

resizeCanvas();
window.requestAnimationFrame(update);
