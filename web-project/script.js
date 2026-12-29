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

function drawTapestry(x, y, width, height, palette) {
  context.fillStyle = "#38251f";
  context.fillRect(x - 5, y - 5, width + 10, 7);
  context.fillStyle = "#d4a66f";
  context.fillRect(x, y, width, 5);

  context.save();
  context.beginPath();
  context.rect(x, y + 5, width, height);
  context.clip();
  context.fillStyle = palette[0];
  context.fillRect(x, y + 5, width, height);

  for (let stripe = 0; stripe < width; stripe += 18) {
    context.fillStyle = palette[Math.floor(stripe / 18) % palette.length];
    context.globalAlpha = 0.42;
    context.fillRect(x + stripe, y + 5, 7, height);
  }

  context.globalAlpha = 1;
  context.strokeStyle = palette[2];
  context.lineWidth = 3;
  for (let row = y + 22; row < y + height - 8; row += 24) {
    context.beginPath();
    context.moveTo(x + 8, row);
    context.lineTo(x + width - 8, row);
    context.stroke();
  }

  context.fillStyle = palette[3];
  context.beginPath();
  context.moveTo(x + width / 2, y + 22);
  context.lineTo(x + width * 0.72, y + height * 0.48);
  context.lineTo(x + width / 2, y + height - 18);
  context.lineTo(x + width * 0.28, y + height * 0.48);
  context.closePath();
  context.fill();
  context.strokeStyle = "#f0ca8a";
  context.lineWidth = 2;
  context.stroke();
  context.restore();

  context.strokeStyle = "#e4c08a";
  context.lineWidth = 2;
  for (let fringe = 0; fringe <= width; fringe += 10) {
    context.beginPath();
    context.moveTo(x + fringe, y + height + 5);
    context.lineTo(x + fringe - 2, y + height + 13);
    context.stroke();
  }
}

function drawWindow(x, y) {
  context.fillStyle = "#3b2822";
  context.fillRect(x - 8, y - 8, 126, 116);
  const light = context.createLinearGradient(x, y, x + 110, y + 95);
  light.addColorStop(0, "#ffe4a3");
  light.addColorStop(1, "#d98951");
  context.fillStyle = light;
  context.fillRect(x, y, 110, 100);
  context.fillStyle = "#9c6245";
  context.fillRect(x + 52, y, 6, 100);
  context.fillRect(x, y + 47, 110, 6);
  context.fillStyle = "rgb(255 235 188 / 22%)";
  context.beginPath();
  context.moveTo(x + 4, y + 4);
  context.lineTo(x + 47, y + 4);
  context.lineTo(x + 47, y + 44);
  context.closePath();
  context.fill();
  context.fillStyle = "#603a2d";
  context.fillRect(x - 12, y + 100, 134, 8);
}

function drawBackground() {
  const wall = context.createLinearGradient(0, 0, 0, 220);
  wall.addColorStop(0, "#4e3933");
  wall.addColorStop(1, "#9a7051");
  context.fillStyle = wall;
  context.fillRect(0, 0, GAME_WIDTH, 220);

  context.fillStyle = "#372721";
  context.fillRect(0, 0, GAME_WIDTH, 24);
  context.fillRect(0, 194, GAME_WIDTH, 20);
  context.fillStyle = "#674a38";
  context.fillRect(0, 24, GAME_WIDTH, 9);
  context.fillRect(0, 190, GAME_WIDTH, 6);

  context.strokeStyle = "rgb(255 220 165 / 10%)";
  context.lineWidth = 2;
  for (let x = 30; x < GAME_WIDTH; x += 64) {
    context.beginPath();
    context.moveTo(x, 34);
    context.lineTo(x, 185);
    context.stroke();
  }

  drawWindow(48, 62);
  drawTapestry(250, 48, 156, 132, ["#9b4538", "#d49755", "#2d645e", "#d8aa61"]);
  drawTapestry(555, 65, 126, 110, ["#315c58", "#bf794c", "#e0b56d", "#8c4140"]);

  context.fillStyle = "#563a2c";
  context.fillRect(742, 92, 170, 12);
  context.fillRect(752, 104, 8, 74);
  context.fillRect(894, 104, 8, 74);
  const spoolColors = ["#a94e3d", "#d29a4f", "#547c70", "#d8c08a", "#795177"];
  spoolColors.forEach((color, index) => {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(760 + index * 29, 82, 9, 15, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgb(255 231 186 / 45%)";
    context.fillRect(756 + index * 29, 78, 8, 3);
  });

  const floor = context.createLinearGradient(0, 210, 0, GAME_HEIGHT);
  floor.addColorStop(0, "#986746");
  floor.addColorStop(1, "#553c32");
  context.fillStyle = floor;
  context.fillRect(0, 210, GAME_WIDTH, GAME_HEIGHT - 210);

  for (let row = 226; row < GAME_HEIGHT; row += 48) {
    context.fillStyle = row % 96 === 34 ? "rgb(56 36 29 / 18%)" : "rgb(255 218 162 / 10%)";
    context.fillRect(0, row, GAME_WIDTH, 2);
    for (let x = (Math.floor(row / 48) % 2) * 92; x < GAME_WIDTH; x += 184) {
      context.fillRect(x, row - 46, 2, 48);
    }
  }

  context.fillStyle = "rgb(67 38 31 / 18%)";
  context.beginPath();
  context.ellipse(480, 405, 215, 105, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgb(235 194 132 / 48%)";
  context.lineWidth = 3;
  context.beginPath();
  context.ellipse(480, 405, 196, 88, 0, 0, Math.PI * 2);
  context.stroke();
  context.strokeStyle = "rgb(235 194 132 / 25%)";
  context.lineWidth = 1;
  context.beginPath();
  context.ellipse(480, 405, 178, 70, 0, 0, Math.PI * 2);
  context.stroke();
}

function draw() {
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawBackground();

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
