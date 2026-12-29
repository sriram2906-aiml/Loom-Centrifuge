const canvas = document.querySelector("#game-canvas");
let context = canvas.getContext("2d");
const status = document.querySelector("#game-status");
const levelLabel = document.querySelector("#level-label");
const currentLevelStat = document.querySelector("#current-level-stat");
const currentScoreDisplay = document.querySelector("#current-score");
const warpLivesDisplay = document.querySelector("#warp-lives");
const levelGoal = document.querySelector("#level-goal");
const levelHint = document.querySelector("#level-hint");
const weaveStatus = document.querySelector("#weave-status");
const oreStatus = document.querySelector("#ore-status");
const oreProgress = document.querySelector("#ore-progress");
const densityStatus = document.querySelector("#density-status");
const collectionStatus = document.querySelector("#collection-status");
const victoryScreen = document.querySelector("#level-victory");
const victoryScore = document.querySelector("#victory-score");
const replayButton = document.querySelector("#replay-level");
const victoryHubButton = document.querySelector("#victory-hub");
const victoryEyebrow = document.querySelector("#victory-eyebrow");
const victoryTitle = document.querySelector("#victory-title");
const victoryMessage = document.querySelector("#victory-message");
const dashStatus = document.querySelector("#dash-status");
const rotationStatus = document.querySelector("#rotation-status");
const spinToggleButton = document.querySelector("#spin-toggle");
const counterclockwiseButton = document.querySelector("#spin-counterclockwise");
const clockwiseButton = document.querySelector("#spin-clockwise");
const restartButton = document.querySelector("#restart-level");
const soundToggleButton = document.querySelector("#sound-toggle");
const feedbackStatus = document.querySelector("#feedback-status");
const gameHub = document.querySelector("#game-hub");
const openHubButton = document.querySelector("#open-hub");
const startLevelOneButton = document.querySelector("#hub-level-one");
const startLevelTwoButton = document.querySelector("#hub-level-two");
const continueHubButton = document.querySelector("#hub-continue");
const levelOneHubStatus = document.querySelector("#hub-level-one-status");
const levelTwoHubStatus = document.querySelector("#hub-level-two-status");
const hubCurrentLevel = document.querySelector("#hub-current-level");
const hubCurrentScore = document.querySelector("#hub-current-score");
const hubWarpLives = document.querySelector("#hub-warp-lives");
const defeatScreen = document.querySelector("#level-defeat");
const defeatLevel = document.querySelector("#defeat-level");
const defeatScore = document.querySelector("#defeat-score");
const retryButton = document.querySelector("#retry-level");
const defeatHubButton = document.querySelector("#defeat-hub");
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const PLAYER_START_X = 212;
const PLAYER_START_Y = 220;
const NODE_A = { x: 350, y: 338 };
const NODE_B = { x: 585, y: 338 };
const NODE_C = { x: 820, y: 338 };

if (!context) {
  throw new Error("Unable to initialize the game canvas.");
}

const backgroundCanvas = document.createElement("canvas");
backgroundCanvas.width = GAME_WIDTH;
backgroundCanvas.height = GAME_HEIGHT;
const backgroundContext = backgroundCanvas.getContext("2d");
if (!backgroundContext) {
  throw new Error("Unable to initialize the cached game background.");
}

const player = {
  x: PLAYER_START_X,
  y: PLAYER_START_Y,
  size: 28,
  speed: 240,
  dashTime: 0,
  dashCooldown: 0,
  dashDirectionX: 0,
  dashDirectionY: 0,
};
const mouseTarget = { x: 0, y: 0, active: false };
const PLAYER_DASH_SPEED = 960;
const PLAYER_DASH_DURATION = 0.14;
const PLAYER_DASH_COOLDOWN = 1;
const PLAYER_MOVE_STEP = 8;
const SCORE_PER_WARP_PASS = 50;
const SCORE_PER_SEPARATED_ORE = 100;
const LEVEL_COMPLETION_BONUS = 500;
const STARTING_WARP_LIVES = 3;
const WARP_STALL_DURATION = 3;
const ORE_COLLISION_SOUND_COOLDOWN = 180;
const MAX_DRUM_SPEED = Math.PI * 3;
const DRUM_ACCELERATION = 7.5;
const ORE_WALL_RADIUS = 42;
const ORE_GRAVITY = 36;
const ORE_WALL_RESTITUTION = 0.44;
const ORE_CONTACT_RESTITUTION = 0.42;
const ORE_CONTACT_FRICTION = 0.12;
const DENSITY_SPLIT = 0.65;
const ORE_SORTING_STRENGTH = 8;
const COLLECTOR_RING_RADIUS = 78;
const COLLECTOR_ENTRY_RADIUS = 68;
const ORE_EJECTION_SPEED = 180;
const TRANSFER_DURATION = 1.1;
const SHUTTLE_MIN_X = 38;
const SHUTTLE_MAX_X = 122;
const WARP_KNOT_X = 84;
const WARP_KNOT_RADIUS = 14;
const WEFT_COLORS = ["#d9aa5d", "#bf7050", "#7fa89b", "#d8c6a2"];
const NODE_LABELS = ["NODE A · SORT", "NODE B · REFINE", "NODE C · COLLECT"];
const LEVEL_SETTINGS = {
  1: {
    label: "LEVEL 1 · BEGINNER",
    goal:
      "Push the shuttle through 3 tangled-warp crossings, then route all 6 ore pieces through the sort, refine, and collector nodes.",
    hint: "Avoid three 3-second warp stalls; there is no overall timer. Keep holding L/J to push through each snag.",
    requiredWarpPasses: 3,
    maxWarpResistance: 0.62,
    separationSpinThreshold: 0.4,
    collectorSpinThreshold: 0.82,
    refinementDuration: 0.7,
    advancedSeparation: false,
    victoryTitle: "A masterful separation!",
    victoryMessage:
      "You untangled the warp and routed all 6 ore pieces through sorting and refining into Node C.",
  },
  2: {
    label: "LEVEL 2 · ADVANCED",
    goal:
      "Push through 5 stronger warp snags, sort all 3 dense and 3 light ores into their correct bands, then deliver all 6.",
    hint:
      "Advanced run: separate dense ore to the outer band and light ore to the inner band. Avoid three 3-second warp stalls.",
    requiredWarpPasses: 5,
    maxWarpResistance: 0.76,
    separationSpinThreshold: 0.55,
    collectorSpinThreshold: 0.94,
    refinementDuration: 1.15,
    advancedSeparation: true,
    denseOreRequired: 3,
    lightOreRequired: 3,
    victoryTitle: "Cascade champion!",
    victoryMessage:
      "You pushed through the advanced warp, sorted all 3 dense and 3 light ores, and delivered all 6 to Node C.",
  },
};
const SOLID_PROPS = [
  { x: 36, y: 260, width: 164, height: 174 },
  { x: NODE_A.x - 96, y: 250, width: 192, height: 194 },
  { x: NODE_B.x - 96, y: 250, width: 192, height: 194 },
  { x: NODE_C.x - 96, y: 250, width: 192, height: 194 },
  { x: 226, y: 431, width: 110, height: 74 },
];
const centrifuge = { angle: 0, speed: 0, targetSpeed: 0, direction: 1 };
const shuttle = {
  x: SHUTTLE_MIN_X,
  speed: 180,
  lastEdge: "left",
  snagged: false,
};
const wovenRows = [];
let currentLevel = 1;
let highestLevelUnlocked = 1;
let totalWovenRows = 0;
let collectedOreCount = 0;
let currentScore = 0;
let completionBonusAwarded = false;
let warpLives = STARTING_WARP_LIVES;
let shuttleStallTime = 0;
let stallPenaltyApplied = false;
let isRunDefeated = false;
let soundEnabled = true;
let audioContext = null;
let lastOreCollisionSoundAt = -Infinity;

const SOUND_EFFECTS = {
  start: [440, 660],
  restart: [330, 440, 660],
  spin: [220, 330],
  stop: [330, 220],
  crossing: [440, 587, 784],
  separation: [660],
  collision: [180],
  collect: [784],
  victory: [523, 659, 784, 1047],
  defeat: [392, 293, 196],
};

function getLevelSettings() {
  return LEVEL_SETTINGS[currentLevel];
}

function updateSoundButton() {
  soundToggleButton.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
  soundToggleButton.setAttribute("aria-pressed", String(soundEnabled));
}

function playSound(effect) {
  if (!soundEnabled) {
    return;
  }

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    soundEnabled = false;
    updateSoundButton();
    feedbackStatus.textContent = "Sound effects are not supported by this browser.";
    return;
  }

  if (!audioContext) {
    audioContext = new AudioContextConstructor();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  SOUND_EFFECTS[effect].forEach((frequency, index) => {
    const startTime = audioContext.currentTime + index * 0.085;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.11, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.15);
  });
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  updateSoundButton();
  feedbackStatus.textContent = soundEnabled ? "Sound effects on." : "Sound effects muted.";
  if (soundEnabled) {
    playSound("start");
  }
}

function getOreSeparationCounts() {
  const counts = {
    dense: { separated: 0, total: 0 },
    light: { separated: 0, total: 0 },
  };

  mixedOreSprite.fragments.forEach((fragment) => {
    const group = fragment.density >= DENSITY_SPLIT ? counts.dense : counts.light;
    group.total++;
    if (fragment.separated) {
      group.separated++;
    }
  });

  return counts;
}

function formatDensityStatus(counts) {
  return `Dense outer: ${counts.dense.separated}/${counts.dense.total} · Light inner: ${counts.light.separated}/${counts.light.total}`;
}

function isCurrentLevelComplete() {
  const settings = getLevelSettings();
  const densityCounts = getOreSeparationCounts();
  return (
    totalWovenRows >= settings.requiredWarpPasses &&
    (!settings.advancedSeparation ||
      (densityCounts.dense.separated >= settings.denseOreRequired &&
        densityCounts.light.separated >= settings.lightOreRequired)) &&
    collectedOreCount === mixedOreSprite.fragments.length
  );
}

function updateLevelPresentation() {
  const settings = getLevelSettings();
  levelLabel.textContent = settings.label;
  currentLevelStat.textContent = `Level ${currentLevel}`;
  levelGoal.textContent = settings.goal;
  levelHint.textContent = settings.hint;
  densityStatus.hidden = !settings.advancedSeparation;
  densityStatus.textContent = formatDensityStatus(getOreSeparationCounts());
  victoryEyebrow.textContent = `LEVEL ${currentLevel} CLEARED`;
  victoryTitle.textContent = settings.victoryTitle;
  victoryMessage.textContent = settings.victoryMessage;
  replayButton.textContent = currentLevel === 1 ? "Start Level 2" : "Replay Level 2";
  updateGameHubPresentation();
}

function updateScorePresentation() {
  const formattedScore = currentScore.toLocaleString();
  currentScoreDisplay.textContent = formattedScore;
  hubCurrentScore.textContent = formattedScore;
}

function updateLivesPresentation() {
  warpLivesDisplay.textContent = String(warpLives);
  hubWarpLives.textContent = String(warpLives);
}

function addScore(points) {
  currentScore += points;
  updateScorePresentation();
}

function updateGameHubPresentation() {
  const levelTwoUnlocked = highestLevelUnlocked >= 2;
  levelOneHubStatus.textContent = levelTwoUnlocked
    ? "Cleared · available to replay"
    : "Available · beginner training";
  levelTwoHubStatus.textContent = levelTwoUnlocked
    ? "Unlocked · advanced density separation"
    : "Locked · clear Level 1 first";
  startLevelTwoButton.disabled = !levelTwoUnlocked;
  startLevelTwoButton.textContent = levelTwoUnlocked ? "Start Level 2" : "Level 2 Locked";
  hubCurrentLevel.textContent = `Level ${currentLevel}`;
  hubWarpLives.textContent = String(warpLives);
  continueHubButton.textContent = isRunDefeated
    ? `Retry Level ${currentLevel}`
    : `Continue Level ${currentLevel}`;
}

function updateLevelCompletion() {
  if (!isCurrentLevelComplete()) {
    return false;
  }

  if (currentLevel === 1) {
    highestLevelUnlocked = Math.max(highestLevelUnlocked, 2);
    updateGameHubPresentation();
  }
  if (!completionBonusAwarded) {
    completionBonusAwarded = true;
    addScore(LEVEL_COMPLETION_BONUS);
  }
  levelHint.textContent =
    currentLevel === 2
      ? "Level 2 complete! Dense and light ore sorted correctly; all 6 pieces reached Node C."
      : "Level 1 complete! Warp cleared and all 6 ore pieces reached Node C.";
  victoryEyebrow.textContent = `LEVEL ${currentLevel} CLEARED`;
  victoryTitle.textContent = getLevelSettings().victoryTitle;
  victoryMessage.textContent = getLevelSettings().victoryMessage;
  victoryScore.textContent = currentScore.toLocaleString();
  replayButton.textContent = currentLevel === 1 ? "Start Level 2" : "Replay Level 2";
  if (victoryScreen.hidden) {
    feedbackStatus.textContent = `Level ${currentLevel} complete! Final score: ${currentScore.toLocaleString()}.`;
    playSound("victory");
    victoryScreen.hidden = false;
    replayButton.focus();
  }
  return true;
}

function showDefeatScreen() {
  isRunDefeated = true;
  keys.clear();
  mouseTarget.active = false;
  defeatLevel.textContent = String(currentLevel);
  defeatScore.textContent = currentScore.toLocaleString();
  status.textContent = "Run over · retry the level or return to the Game Hub";
  feedbackStatus.textContent = `Level ${currentLevel} ended. Restart to try again.`;
  playSound("defeat");
  defeatScreen.hidden = false;
  retryButton.focus();
  updateGameHubPresentation();
}

function updateWarpStall(delta) {
  if (!shuttle.snagged) {
    shuttleStallTime = 0;
    stallPenaltyApplied = false;
    return;
  }

  if (stallPenaltyApplied) {
    return;
  }

  shuttleStallTime += delta;
  if (shuttleStallTime < WARP_STALL_DURATION) {
    return;
  }

  stallPenaltyApplied = true;
  warpLives = Math.max(0, warpLives - 1);
  updateLivesPresentation();
  if (warpLives === 0) {
    showDefeatScreen();
    return;
  }

  levelHint.textContent =
    `Warp stall! ${warpLives} ${warpLives === 1 ? "life" : "lives"} left. Move out of the snag before trying again.`;
}

function intersectsAabb(first, second) {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function collidesWithProps(x, y) {
  const playerBounds = { x, y, width: player.size, height: player.size };
  return SOLID_PROPS.some((prop) => intersectsAabb(playerBounds, prop));
}

function movePlayer(horizontal, vertical) {
  const startingX = player.x;
  const startingY = player.y;
  const steps = Math.max(
    1,
    Math.ceil(Math.max(Math.abs(horizontal), Math.abs(vertical)) / PLAYER_MOVE_STEP)
  );
  const stepX = horizontal / steps;
  const stepY = vertical / steps;

  for (let step = 0; step < steps; step++) {
    const nextX = Math.max(0, Math.min(GAME_WIDTH - player.size, player.x + stepX));
    if (!collidesWithProps(nextX, player.y)) {
      player.x = nextX;
    }

    const nextY = Math.max(0, Math.min(GAME_HEIGHT - player.size, player.y + stepY));
    if (!collidesWithProps(player.x, nextY)) {
      player.y = nextY;
    }
  }

  return player.x !== startingX || player.y !== startingY;
}

const mixedOreSprite = {
  fragments: [
    {
      angle: -2.55,
      x: -7,
      y: -3,
      vx: 0,
      vy: 0,
      density: 0.86,
      size: 7,
      color: "#c8704d",
      highlight: "#f0b37b",
    },
    {
      angle: -1.55,
      x: 0,
      y: -8,
      vx: 0,
      vy: 0,
      density: 0.34,
      size: 6,
      color: "#7fa89b",
      highlight: "#c1dfc2",
    },
    {
      angle: -0.62,
      x: 7,
      y: -3,
      vx: 0,
      vy: 0,
      density: 0.96,
      size: 7,
      color: "#d7a752",
      highlight: "#f4d28a",
    },
    {
      angle: 0.28,
      x: -6,
      y: 5,
      vx: 0,
      vy: 0,
      density: 0.61,
      size: 6,
      color: "#698b83",
      highlight: "#b7d1b4",
    },
    {
      angle: 1.22,
      x: 2,
      y: 5,
      vx: 0,
      vy: 0,
      density: 0.24,
      size: 6,
      color: "#a6a18b",
      highlight: "#e5d6ad",
    },
    {
      angle: 2.2,
      x: 8,
      y: 5,
      vx: 0,
      vy: 0,
      density: 0.76,
      size: 7,
      color: "#ae6044",
      highlight: "#e9a874",
    },
  ],
};
mixedOreSprite.fragments.forEach((fragment, index) => {
  fragment.slotIndex = index;
  fragment.initialX = fragment.x;
  fragment.initialY = fragment.y;
  fragment.separationTime = 0;
  fragment.separated = false;
  fragment.scoreAwarded = false;
  fragment.ejecting = false;
  fragment.transferring = false;
  fragment.collected = false;
  fragment.collectorAngle = 0;
  fragment.ejectWorldX = 0;
  fragment.ejectWorldY = 0;
  fragment.transferStartX = 0;
  fragment.transferStartY = 0;
  fragment.transferProgress = 0;
  fragment.transferStage = "";
  fragment.refinementTime = 0;
});

function resetOreBatch() {
  mixedOreSprite.fragments.forEach((fragment) => {
    fragment.x = fragment.initialX;
    fragment.y = fragment.initialY;
    fragment.vx = 0;
    fragment.vy = 0;
    fragment.separationTime = 0;
    fragment.separated = false;
    fragment.scoreAwarded = false;
    fragment.ejecting = false;
    fragment.transferring = false;
    fragment.collected = false;
    fragment.collectorAngle = 0;
    fragment.ejectWorldX = 0;
    fragment.ejectWorldY = 0;
    fragment.transferStartX = 0;
    fragment.transferStartY = 0;
    fragment.transferProgress = 0;
    fragment.transferStage = "";
    fragment.refinementTime = 0;
  });
  collectedOreCount = 0;
  lastSeparatedCount = 0;
  oreStatus.textContent = `Separated ore: 0/${mixedOreSprite.fragments.length}`;
  oreProgress.value = 0;
  densityStatus.textContent = formatDensityStatus(getOreSeparationCounts());
  collectionStatus.textContent = `Node C received: 0/${mixedOreSprite.fragments.length}`;
  levelHint.textContent = `Fresh Level ${currentLevel} batch ready. Spin the rig with Space.`;
}

function restartCurrentLevel() {
  currentScore = 0;
  completionBonusAwarded = false;
  warpLives = STARTING_WARP_LIVES;
  shuttleStallTime = 0;
  stallPenaltyApplied = false;
  isRunDefeated = false;
  updateScorePresentation();
  updateLivesPresentation();
  totalWovenRows = 0;
  wovenRows.length = 0;
  weaveStatus.textContent = "Woven rows: 0";
  shuttle.x = SHUTTLE_MIN_X;
  shuttle.lastEdge = "left";
  shuttle.snagged = false;
  player.x = PLAYER_START_X;
  player.y = PLAYER_START_Y;
  player.dashTime = 0;
  player.dashCooldown = 0;
  player.dashDirectionX = 0;
  player.dashDirectionY = 0;
  dashStatus.textContent = "Dash ready";
  centrifuge.angle = 0;
  centrifuge.speed = 0;
  centrifuge.targetSpeed = 0;
  centrifuge.direction = 1;
  rotationStatus.textContent = "Spin direction: clockwise";
  mouseTarget.active = false;
  updateSpinButton();
  keys.clear();
  resetOreBatch();
  status.textContent = "Rig idle · press Space to spin all three nodes";
  feedbackStatus.textContent = `Level ${currentLevel} reset.`;
  updateLevelPresentation();
  victoryScreen.hidden = true;
  defeatScreen.hidden = true;
  canvas.focus();
}

function restartGame() {
  restartCurrentLevel();
  playSound("restart");
}

function startLevel(level) {
  if (level > highestLevelUnlocked) {
    return;
  }

  currentLevel = level;
  gameHub.hidden = true;
  restartCurrentLevel();
  feedbackStatus.textContent = `Level ${currentLevel} started.`;
  playSound("start");
}

function openGameHub() {
  keys.clear();
  mouseTarget.active = false;
  victoryScreen.hidden = true;
  defeatScreen.hidden = true;
  gameHub.hidden = false;
  updateGameHubPresentation();
  continueHubButton.focus();
}

function resumeFromGameHub() {
  gameHub.hidden = true;
  if (isRunDefeated) {
    startLevel(currentLevel);
  } else if (isCurrentLevelComplete()) {
    victoryScreen.hidden = false;
    replayButton.focus();
  } else {
    canvas.focus();
  }
}

function handleVictoryAction() {
  if (currentLevel === 1) {
    highestLevelUnlocked = Math.max(highestLevelUnlocked, 2);
    startLevel(2);
    return;
  }
  restartGame();
}

function updateSpinButton() {
  const isSpinning = centrifuge.targetSpeed > 0;
  spinToggleButton.textContent = isSpinning ? "Stop all nodes" : "Spin all nodes";
  spinToggleButton.setAttribute("aria-pressed", String(isSpinning));
}

function setSpinDirection(direction) {
  centrifuge.direction = direction;
  rotationStatus.textContent =
    direction < 0 ? "Spin direction: counter-clockwise" : "Spin direction: clockwise";
}

function toggleCentrifuge() {
  if (centrifuge.targetSpeed === 0) {
    const requiredWarpPasses = getLevelSettings().requiredWarpPasses;
    if (totalWovenRows < requiredWarpPasses) {
      const remainingPasses = requiredWarpPasses - totalWovenRows;
      levelHint.textContent =
        `Clear the tangled warp with ${remainingPasses} more shuttle crossing${remainingPasses === 1 ? "" : "s"}.`;
      return;
    }

    if (collectedOreCount === mixedOreSprite.fragments.length) {
      resetOreBatch();
    }

    centrifuge.targetSpeed = MAX_DRUM_SPEED;
    levelHint.textContent =
      "Rig running. Follow the ore through sorting, refining, and collection.";
    feedbackStatus.textContent = "Centrifuge spinning.";
    playSound("spin");
  } else {
    centrifuge.targetSpeed = 0;
    levelHint.textContent = isCurrentLevelComplete()
      ? `Level ${currentLevel} complete! Warp cleared and all 6 ore pieces reached Node C.`
      : "Rig paused. Press Space again to resume this batch.";
    feedbackStatus.textContent = "Centrifuge slowing down.";
    playSound("stop");
  }
  status.textContent =
    centrifuge.targetSpeed === 0 ? "Rig slowing down" : "Rig accelerating";
  updateSpinButton();
}

const keys = new Set();
let previousTime = 0;
let animationTime = 0;
let lastSeparatedCount = -1;

function getPlayerDirection() {
  const horizontal =
    Number(keys.has("arrowright") || keys.has("d")) -
    Number(keys.has("arrowleft") || keys.has("a"));
  const vertical =
    Number(keys.has("arrowdown") || keys.has("s")) -
    Number(keys.has("arrowup") || keys.has("w"));
  const length = Math.hypot(horizontal, vertical) || 1;

  return {
    x: horizontal / length,
    y: vertical / length,
    active: horizontal !== 0 || vertical !== 0,
  };
}

function startPlayerDash() {
  const direction = getPlayerDirection();
  if (!direction.active || player.dashCooldown > 0 || player.dashTime > 0) {
    return;
  }

  player.dashDirectionX = direction.x;
  player.dashDirectionY = direction.y;
  player.dashTime = PLAYER_DASH_DURATION;
  player.dashCooldown = PLAYER_DASH_COOLDOWN;
  dashStatus.textContent = "Dash recharging";
}

function updateMouseTarget(event) {
  const bounds = canvas.getBoundingClientRect();
  const style = window.getComputedStyle(canvas);
  const borderLeft = parseFloat(style.borderLeftWidth);
  const borderRight = parseFloat(style.borderRightWidth);
  const borderTop = parseFloat(style.borderTopWidth);
  const borderBottom = parseFloat(style.borderBottomWidth);
  const contentWidth = bounds.width - borderLeft - borderRight;
  const contentHeight = bounds.height - borderTop - borderBottom;

  mouseTarget.x = Math.max(
    0,
    Math.min(
      GAME_WIDTH - player.size,
      ((event.clientX - bounds.left - borderLeft) / contentWidth) * GAME_WIDTH -
        player.size / 2
    )
  );
  mouseTarget.y = Math.max(
    0,
    Math.min(
      GAME_HEIGHT - player.size,
      ((event.clientY - bounds.top - borderTop) / contentHeight) * GAME_HEIGHT -
        player.size / 2
    )
  );
  mouseTarget.active = true;
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const style = window.getComputedStyle(canvas);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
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
  draw();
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

function drawOreCollectorRing(x, y, radius) {
  const oreColors = ["#d9aa5d", "#8eb6a0", "#bf7050", "#d4c591"];

  context.save();
  context.strokeStyle = "#293536";
  context.lineWidth = 14;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.stroke();

  context.strokeStyle = "#c18a51";
  context.lineWidth = 7;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.stroke();

  context.strokeStyle = "#f0d39a";
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(x, y, radius + 5, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.arc(x, y, radius - 5, 0, Math.PI * 2);
  context.stroke();

  for (let segment = 0; segment < 12; segment++) {
    const angle = (segment / 12) * Math.PI * 2;
    const innerX = x + Math.cos(angle) * (radius - 6);
    const innerY = y + Math.sin(angle) * (radius - 6);
    const outerX = x + Math.cos(angle) * (radius + 6);
    const outerY = y + Math.sin(angle) * (radius + 6);

    context.strokeStyle = "#5c5142";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(innerX, innerY);
    context.lineTo(outerX, outerY);
    context.stroke();

    context.save();
    context.translate(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    context.rotate(angle);
    context.fillStyle = oreColors[segment % oreColors.length];
    context.beginPath();
    context.moveTo(0, -6);
    context.lineTo(4, -1);
    context.lineTo(2, 6);
    context.lineTo(-3, 3);
    context.closePath();
    context.fill();
    context.strokeStyle = "rgb(255 230 176 / 75%)";
    context.lineWidth = 1;
    context.stroke();
    context.restore();
  }
  context.restore();
}

function drawAngledBumperWell(x, y) {
  const rail = context.createLinearGradient(x - 90, y - 64, x + 90, y + 60);
  rail.addColorStop(0, "#d4c6a5");
  rail.addColorStop(0.45, "#64716a");
  rail.addColorStop(1, "#293a3a");

  context.save();
  for (const side of [-1, 1]) {
    context.fillStyle = rail;
    context.beginPath();
    context.moveTo(x + side * 88, y - 68);
    context.lineTo(x + side * 77, y - 64);
    context.lineTo(x + side * 63, y + 44);
    context.lineTo(x + side * 78, y + 57);
    context.lineTo(x + side * 91, y + 30);
    context.closePath();
    context.fill();
    context.strokeStyle = "#392f29";
    context.lineWidth = 2;
    context.stroke();

    context.strokeStyle = "#edc783";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x + side * 82, y - 52);
    context.lineTo(x + side * 69, y + 38);
    context.stroke();
  }

  context.lineCap = "round";
  context.strokeStyle = "#283636";
  context.lineWidth = 14;
  context.beginPath();
  context.arc(x, y, 87, Math.PI * 0.2, Math.PI * 0.8);
  context.stroke();
  context.strokeStyle = "#c18a51";
  context.lineWidth = 7;
  context.beginPath();
  context.arc(x, y, 87, Math.PI * 0.2, Math.PI * 0.8);
  context.stroke();
  context.strokeStyle = "#f0d39a";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(x, y, 82, Math.PI * 0.22, Math.PI * 0.78);
  context.stroke();
  context.restore();
}

function collectOreFragment(fragment) {
  fragment.transferring = false;
  fragment.ejecting = false;
  fragment.collected = true;
  fragment.vx = 0;
  fragment.vy = 0;
  fragment.collectorAngle =
    (fragment.slotIndex / mixedOreSprite.fragments.length) * Math.PI * 2;
  collectedOreCount++;
  collectionStatus.textContent =
    `Node C received: ${collectedOreCount}/${mixedOreSprite.fragments.length}`;
  feedbackStatus.textContent =
    `Ore delivered to Node C (${collectedOreCount}/${mixedOreSprite.fragments.length}).`;
  playSound("collect");
  updateLevelCompletion();
}

function beginOreTransfer(fragment) {
  fragment.ejecting = false;
  fragment.transferring = true;
  fragment.transferStartX = fragment.ejectWorldX;
  fragment.transferStartY = fragment.ejectWorldY;
  fragment.transferProgress = 0;
  fragment.transferStage = "to-refiner";
  fragment.refinementTime = 0;
}

function updateOrePhysics(delta) {
  const spinProgress = Math.min(1, centrifuge.speed / MAX_DRUM_SPEED);
  const gravity = ORE_GRAVITY * (1 - spinProgress * 0.8);
  const damping = Math.exp(-2.5 * delta);

  mixedOreSprite.fragments.forEach((fragment) => {
    if (fragment.collected) {
      return;
    }

    if (fragment.transferring) {
      if (fragment.transferStage === "refining") {
        fragment.refinementTime += delta;
        if (fragment.refinementTime >= getLevelSettings().refinementDuration) {
          fragment.transferStage = "to-collector";
          fragment.transferStartX = NODE_B.x + COLLECTOR_ENTRY_RADIUS;
          fragment.transferStartY = NODE_B.y - 6;
          fragment.transferProgress = 0;
        }
        return;
      }

      fragment.transferProgress = Math.min(
        1,
        fragment.transferProgress + delta / TRANSFER_DURATION
      );
      if (fragment.transferProgress === 1) {
        if (fragment.transferStage === "to-refiner") {
          fragment.transferStage = "refining";
          fragment.refinementTime = 0;
        } else {
          collectOreFragment(fragment);
        }
      }
      return;
    }

    if (
      !fragment.ejecting &&
      fragment.separated &&
      spinProgress >= getLevelSettings().collectorSpinThreshold
    ) {
      const worldX = Math.cos(centrifuge.angle) * fragment.x -
        Math.sin(centrifuge.angle) * fragment.y;
      const worldY = Math.sin(centrifuge.angle) * fragment.x +
        Math.cos(centrifuge.angle) * fragment.y;
      fragment.ejecting = true;
      fragment.ejectWorldX = NODE_A.x + worldX;
      fragment.ejectWorldY = NODE_A.y - 6 + worldY;
    }

    if (fragment.ejecting) {
      fragment.ejectWorldX += ORE_EJECTION_SPEED * delta;
      if (
        Math.hypot(
          fragment.ejectWorldX - NODE_A.x,
          fragment.ejectWorldY - (NODE_A.y - 6)
        ) >= COLLECTOR_ENTRY_RADIUS
      ) {
        beginOreTransfer(fragment);
      }
      return;
    }

    const radius = Math.hypot(fragment.x, fragment.y) || 0.001;
    const radialX = fragment.x / radius;
    const radialY = fragment.y / radius;
    const responseToSpin = 0.3 + fragment.density * 1.2;
    const centrifugalAcceleration =
      centrifuge.speed * centrifuge.speed * radius * 0.012 * responseToSpin;
    const targetRadius =
      fragment.density >= DENSITY_SPLIT ? 35 : 10 + fragment.density * 8;
    const sortingAcceleration =
      (targetRadius - radius) * ORE_SORTING_STRENGTH * spinProgress;

    fragment.vx += radialX * (centrifugalAcceleration + sortingAcceleration) * delta;
    fragment.vy +=
      (radialY * (centrifugalAcceleration + sortingAcceleration) + gravity) * delta;
    fragment.vx *= damping;
    fragment.vy *= damping;
    fragment.x += fragment.vx * delta;
    fragment.y += fragment.vy * delta;

    resolveOreWallCollision(fragment);
  });

  resolveOreCollisions();
  updateOreSeparation(delta, spinProgress);
}

function resolveOreWallCollision(fragment) {
  const radius = Math.hypot(fragment.x, fragment.y);
  const wallLimit = ORE_WALL_RADIUS - fragment.size * 0.45;
  if (radius <= wallLimit) {
    return;
  }

  const normalX = fragment.x / radius;
  const normalY = fragment.y / radius;
  fragment.x = normalX * wallLimit;
  fragment.y = normalY * wallLimit;

  const outwardSpeed = fragment.vx * normalX + fragment.vy * normalY;
  if (outwardSpeed > 0) {
    const bounce = (1 + ORE_WALL_RESTITUTION) * outwardSpeed;
    fragment.vx -= normalX * bounce;
    fragment.vy -= normalY * bounce;

    const tangentX = -normalY;
    const tangentY = normalX;
    const tangentialSpeed = fragment.vx * tangentX + fragment.vy * tangentY;
    fragment.vx -= tangentX * tangentialSpeed * ORE_CONTACT_FRICTION;
    fragment.vy -= tangentY * tangentialSpeed * ORE_CONTACT_FRICTION;
  }
}

function resolveOreCollisions() {
  const fragments = mixedOreSprite.fragments;
  for (let pass = 0; pass < 3; pass++) {
    for (let first = 0; first < fragments.length; first++) {
      for (let second = first + 1; second < fragments.length; second++) {
        const a = fragments[first];
        const b = fragments[second];
        if (
          a.ejecting ||
          a.transferring ||
          a.collected ||
          b.ejecting ||
          b.transferring ||
          b.collected
        ) {
          continue;
        }
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy);
        const minimumDistance = (a.size + b.size) * 0.72;
        if (distance >= minimumDistance) {
          continue;
        }

        const normalX = distance === 0 ? 1 : dx / distance;
        const normalY = distance === 0 ? 0 : dy / distance;
        const inverseMassA = 1 / ((0.2 + a.density) * (a.size / 6) ** 2);
        const inverseMassB = 1 / ((0.2 + b.density) * (b.size / 6) ** 2);
        const inverseMassSum = inverseMassA + inverseMassB;
        const overlap = (minimumDistance - distance) * 0.82;
        a.x -= normalX * overlap * (inverseMassA / inverseMassSum);
        a.y -= normalY * overlap * (inverseMassA / inverseMassSum);
        b.x += normalX * overlap * (inverseMassB / inverseMassSum);
        b.y += normalY * overlap * (inverseMassB / inverseMassSum);

        const relativeX = b.vx - a.vx;
        const relativeY = b.vy - a.vy;
        const normalSpeed = relativeX * normalX + relativeY * normalY;
        if (normalSpeed >= 0) {
          continue;
        }

        const impulse =
          (-(1 + ORE_CONTACT_RESTITUTION) * normalSpeed) / inverseMassSum;
        const collisionTime = performance.now();
        if (collisionTime - lastOreCollisionSoundAt >= ORE_COLLISION_SOUND_COOLDOWN) {
          lastOreCollisionSoundAt = collisionTime;
          playSound("collision");
        }
        a.vx -= normalX * impulse * inverseMassA;
        a.vy -= normalY * impulse * inverseMassA;
        b.vx += normalX * impulse * inverseMassB;
        b.vy += normalY * impulse * inverseMassB;

        const tangentX = -normalY;
        const tangentY = normalX;
        const tangentSpeed = relativeX * tangentX + relativeY * tangentY;
        const frictionImpulse = Math.max(
          -impulse * ORE_CONTACT_FRICTION,
          Math.min(impulse * ORE_CONTACT_FRICTION, -tangentSpeed / inverseMassSum)
        );
        a.vx -= tangentX * frictionImpulse * inverseMassA;
        a.vy -= tangentY * frictionImpulse * inverseMassA;
        b.vx += tangentX * frictionImpulse * inverseMassB;
        b.vy += tangentY * frictionImpulse * inverseMassB;
      }
    }
  }

  fragments.forEach((fragment) => {
    if (!fragment.ejecting && !fragment.transferring && !fragment.collected) {
      resolveOreWallCollision(fragment);
    }
  });
}

function updateOreSeparation(delta, spinProgress) {
  const fragments = mixedOreSprite.fragments;
  let separatedCount = 0;

  fragments.forEach((fragment) => {
    if (fragment.ejecting || fragment.transferring || fragment.collected) {
      if (fragment.separated) {
        separatedCount++;
      }
      return;
    }

    if (spinProgress < getLevelSettings().separationSpinThreshold) {
      fragment.separationTime = 0;
      fragment.separated = false;
      return;
    }

    const radius = Math.hypot(fragment.x, fragment.y);
    const targetRadius =
      fragment.density >= DENSITY_SPLIT ? 35 : 10 + fragment.density * 8;
    const normalX = radius > 0 ? fragment.x / radius : 0;
    const normalY = radius > 0 ? fragment.y / radius : 0;
    const radialSpeed = fragment.vx * normalX + fragment.vy * normalY;
    const settledInBand =
      Math.abs(radius - targetRadius) < 6 && Math.abs(radialSpeed) < 32;

    fragment.separationTime = settledInBand
      ? fragment.separationTime + delta
      : Math.max(0, fragment.separationTime - delta * 2);
    fragment.separated = fragment.separationTime >= 0.4;
    if (fragment.separated) {
      separatedCount++;
      if (!fragment.scoreAwarded) {
        fragment.scoreAwarded = true;
        addScore(SCORE_PER_SEPARATED_ORE);
        feedbackStatus.textContent = "Ore separated correctly (+100 points).";
        playSound("separation");
      }
    }
  });

  if (separatedCount !== lastSeparatedCount) {
    oreStatus.textContent = `Separated ore: ${separatedCount}/${fragments.length}`;
    oreProgress.value = separatedCount;
    lastSeparatedCount = separatedCount;
  }

  const densitySummary = formatDensityStatus(getOreSeparationCounts());
  if (densityStatus.textContent !== densitySummary) {
    densityStatus.textContent = densitySummary;
  }
}

function recordWeftRow(edge) {
  if (shuttle.lastEdge === edge) {
    return;
  }

  shuttle.lastEdge = edge;
  wovenRows.push(WEFT_COLORS[totalWovenRows % WEFT_COLORS.length]);
  totalWovenRows++;
  addScore(SCORE_PER_WARP_PASS);
  feedbackStatus.textContent = `Warp crossing cleared (+${SCORE_PER_WARP_PASS} points).`;
  playSound("crossing");
  if (wovenRows.length > 8) {
    wovenRows.shift();
  }
  weaveStatus.textContent = `Woven rows: ${totalWovenRows}`;
  if (updateLevelCompletion()) {
    return;
  }
  const requiredWarpPasses = getLevelSettings().requiredWarpPasses;
  if (totalWovenRows === requiredWarpPasses) {
    levelHint.textContent = "Warp cleared! Press Space to start the three-node cascade.";
  } else {
    const remainingPasses = requiredWarpPasses - totalWovenRows;
    levelHint.textContent =
      `Warp loosened (${totalWovenRows}/${requiredWarpPasses}). Push through ${remainingPasses} more crossing${remainingPasses === 1 ? "" : "s"}.`;
  }
}

function drawOreFragment(fragment, x, y) {
  const size = fragment.size;

  context.save();
  context.translate(x, y);
  context.rotate(fragment.angle);
  context.shadowColor = fragment.color;
  context.shadowBlur = fragment.separated ? 5 : 0;
  context.fillStyle = fragment.color;
  context.strokeStyle = "#392f29";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(-size * 0.8, -size * 0.2);
  context.lineTo(-size * 0.35, -size);
  context.lineTo(size * 0.55, -size * 0.65);
  context.lineTo(size, size * 0.1);
  context.lineTo(size * 0.25, size * 0.85);
  context.lineTo(-size * 0.65, size * 0.55);
  context.closePath();
  context.fill();
  context.stroke();

  context.fillStyle = fragment.highlight;
  context.beginPath();
  context.moveTo(-size * 0.35, -size);
  context.lineTo(size * 0.55, -size * 0.65);
  context.lineTo(size * 0.1, -size * 0.05);
  context.closePath();
  context.fill();
  context.restore();
}

function drawMixedOreSprite(x, y) {
  mixedOreSprite.fragments.forEach((fragment) => {
    if (!fragment.ejecting && !fragment.transferring && !fragment.collected) {
      drawOreFragment(fragment, x + fragment.x, y + fragment.y);
    }
  });
}

function drawCollectorContents(x, y, rotation, nodeIndex) {
  mixedOreSprite.fragments.forEach((fragment) => {
    if (nodeIndex === 0 && fragment.ejecting) {
      drawOreFragment(fragment, fragment.ejectWorldX, fragment.ejectWorldY);
    } else if (
      nodeIndex === 1 &&
      fragment.transferring &&
      fragment.transferStage === "refining"
    ) {
      const angle = animationTime * 2.5 + fragment.slotIndex;
      drawOreFragment(x + Math.cos(angle) * 24, y + Math.sin(angle) * 24);
    } else if (nodeIndex === 2 && fragment.collected) {
      drawOreFragment(
        fragment,
        x + Math.cos(fragment.collectorAngle) * COLLECTOR_RING_RADIUS,
        y + Math.sin(fragment.collectorAngle) * COLLECTOR_RING_RADIUS
      );
    }
  });
}

function drawTransferPipe(startNode, endNode) {
  const startX = startNode.x + 92;
  const endX = endNode.x - 92;
  const pipeY = startNode.y - 6;

  context.save();
  context.lineCap = "round";
  context.strokeStyle = "#283636";
  context.lineWidth = 20;
  context.beginPath();
  context.moveTo(startX, pipeY);
  context.lineTo(endX, pipeY);
  context.stroke();
  context.strokeStyle = "#bd8b55";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(startX, pipeY);
  context.lineTo(endX, pipeY);
  context.stroke();

  for (let x = startX + 16; x < endX - 8; x += 24) {
    context.fillStyle = "#e3c28e";
    context.beginPath();
    context.moveTo(x, pipeY - 5);
    context.lineTo(x + 7, pipeY);
    context.lineTo(x, pipeY + 5);
    context.closePath();
    context.fill();
  }
  context.restore();
}

function drawTransferContents() {
  mixedOreSprite.fragments.forEach((fragment) => {
    if (
      !fragment.transferring ||
      (fragment.transferStage !== "to-refiner" &&
        fragment.transferStage !== "to-collector")
    ) {
      return;
    }

    const destination =
      fragment.transferStage === "to-refiner" ? NODE_B : NODE_C;
    const endX = destination.x - COLLECTOR_ENTRY_RADIUS;
    const endY = destination.y - 6;
    const progress = fragment.transferProgress;
    drawOreFragment(
      fragment,
      fragment.transferStartX + (endX - fragment.transferStartX) * progress,
      fragment.transferStartY + (endY - fragment.transferStartY) * progress
    );
  });
}

function drawCentrifuge(x, y, rotation, spinProgress, nodeIndex, showOre) {
  context.save();
  context.fillStyle = "rgb(43 29 24 / 34%)";
  context.beginPath();
  context.ellipse(x, y + 105, 98, 14, 0, 0, Math.PI * 2);
  context.fill();

  const frame = context.createLinearGradient(x - 70, y + 48, x + 70, y + 92);
  frame.addColorStop(0, "#594438");
  frame.addColorStop(0.5, "#a17b58");
  frame.addColorStop(1, "#49382f");
  context.fillStyle = frame;
  context.fillRect(x - 59, y + 38, 17, 47);
  context.fillRect(x + 42, y + 38, 17, 47);
  context.fillRect(x - 88, y + 82, 176, 14);
  context.fillStyle = "#d1a878";
  context.fillRect(x - 78, y + 84, 156, 3);

  const housing = context.createLinearGradient(x - 90, y - 78, x + 90, y + 82);
  housing.addColorStop(0, "#d0c4a8");
  housing.addColorStop(0.32, "#777e76");
  housing.addColorStop(0.7, "#495a57");
  housing.addColorStop(1, "#293a3b");
  context.fillStyle = housing;
  context.beginPath();
  context.roundRect(x - 92, y - 82, 184, 162, 20);
  context.fill();
  context.strokeStyle = "#d8c6a2";
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = "#342c26";
  context.fillRect(x - 46, y - 106, 92, 18);
  context.fillStyle = "#f0d39a";
  context.font = "700 9px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(NODE_LABELS[nodeIndex], x, y - 97);

  const drumY = y - 6;
  drawAngledBumperWell(x, drumY);
  drawOreCollectorRing(x, drumY, COLLECTOR_RING_RADIUS);
  const drum = context.createRadialGradient(x - 14, drumY - 18, 8, x, drumY, 71);
  drum.addColorStop(0, "#71817b");
  drum.addColorStop(0.72, "#334a4a");
  drum.addColorStop(1, "#202e31");
  context.fillStyle = drum;
  context.beginPath();
  context.arc(x, drumY, 68, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#d8d0b8";
  context.lineWidth = 8;
  context.stroke();
  context.strokeStyle = "#9eac9d";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(x, drumY, 57, 0, Math.PI * 2);
  context.stroke();
  if (nodeIndex === 1 && spinProgress > 0.05) {
    context.strokeStyle = `rgba(217, 170, 93, ${0.25 + spinProgress * 0.65})`;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(x, drumY, 73, 0, Math.PI * 2);
    context.stroke();
  }

  context.save();
  context.beginPath();
  context.arc(x, drumY, 48, 0, Math.PI * 2);
  context.clip();
  context.translate(x, drumY);
  context.rotate(rotation);
  context.translate(-x, -drumY);
  const textile = context.createRadialGradient(x - 12, drumY - 14, 4, x, drumY, 48);
  textile.addColorStop(0, "#dda96a");
  textile.addColorStop(0.5, "#9d5944");
  textile.addColorStop(1, "#4b5e55");
  context.fillStyle = textile;
  context.fillRect(x - 48, drumY - 48, 96, 96);

  context.strokeStyle = "rgb(255 221 159 / 52%)";
  context.lineWidth = 2;
  for (let thread = -42; thread <= 42; thread += 10) {
    context.beginPath();
    context.moveTo(x + thread, drumY - 48);
    context.lineTo(x + thread, drumY + 48);
    context.stroke();
    context.beginPath();
    context.moveTo(x - 48, drumY + thread);
    context.lineTo(x + 48, drumY + thread);
    context.stroke();
  }
  if (showOre) {
    drawMixedOreSprite(x, drumY);
  }
  context.restore();

  context.fillStyle = "#d9d2bc";
  for (let hole = 0; hole < 16; hole++) {
    const angle = (hole / 16) * Math.PI * 2 + rotation;
    context.beginPath();
    context.arc(x + Math.cos(angle) * 55, drumY + Math.sin(angle) * 55, 2.3, 0, Math.PI * 2);
    context.fill();
  }

  context.fillStyle = "#b9c5b5";
  context.beginPath();
  context.arc(x, drumY, 14, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#33494a";
  context.beginPath();
  context.arc(x, drumY, 7, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#394644";
  context.beginPath();
  context.roundRect(x + 57, y - 70, 27, 38, 5);
  context.fill();
  context.strokeStyle = "#d7c6a1";
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = spinProgress > 0.05 ? "#e5aa5e" : "#9ed0a0";
  context.beginPath();
  context.arc(x + 70, y - 56, 6, 0, Math.PI * 2);
  context.fill();
  context.fillRect(x + 65, y - 43, 10, 3);

  context.fillStyle = "#cbbd9e";
  for (let bolt = 0; bolt < 8; bolt++) {
    const angle = (bolt / 8) * Math.PI * 2;
    context.beginPath();
    context.arc(x + Math.cos(angle) * 80, y - 2 + Math.sin(angle) * 68, 2.5, 0, Math.PI * 2);
    context.fill();
  }

  drawCollectorContents(x, drumY, rotation, nodeIndex);
  context.restore();
}

function drawLoom(x, y) {
  context.save();
  context.fillStyle = "rgb(43 29 24 / 32%)";
  context.beginPath();
  context.ellipse(x + 76, y + 176, 82, 12, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#573827";
  context.fillRect(x + 5, y + 18, 13, 151);
  context.fillRect(x + 134, y + 18, 13, 151);
  context.fillRect(x - 1, y + 12, 153, 15);
  context.fillRect(x + 8, y + 155, 136, 14);
  context.fillStyle = "#a77245";
  context.fillRect(x + 9, y + 15, 137, 5);
  context.fillRect(x + 10, y + 158, 132, 4);

  context.strokeStyle = "#754b32";
  context.lineWidth = 9;
  context.beginPath();
  context.moveTo(x + 14, y + 34);
  context.lineTo(x + 42, y + 157);
  context.moveTo(x + 140, y + 34);
  context.lineTo(x + 112, y + 157);
  context.stroke();

  context.strokeStyle = "rgb(247 224 185 / 78%)";
  context.lineWidth = 1;
  for (let thread = 0; thread < 15; thread++) {
    const threadX = x + 31 + thread * 7;
    context.beginPath();
    context.moveTo(threadX, y + 35);
    context.lineTo(threadX, y + 146);
    context.stroke();
  }

  context.fillStyle = "#2f625b";
  context.fillRect(x + 27, y + 67, 106, 68);
  context.save();
  context.beginPath();
  context.rect(x + 27, y + 67, 106, 68);
  context.clip();
  for (let stripe = 0; stripe < 106; stripe += 16) {
    context.fillStyle = stripe % 32 === 0 ? "#c27b4d" : "#d7b16e";
    context.globalAlpha = 0.9;
    context.fillRect(x + 27 + stripe, y + 67, 7, 68);
  }
  context.globalAlpha = 1;
  context.strokeStyle = "#f0d093";
  context.lineWidth = 2;
  for (let row = y + 76; row < y + 134; row += 12) {
    context.beginPath();
    context.moveTo(x + 30, row);
    context.lineTo(x + 130, row);
    context.stroke();
  }
  wovenRows.forEach((color, index) => {
    const row = y + 127 - index * 7;
    context.strokeStyle = color;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x + 30, row);
    context.lineTo(x + 130, row);
    context.stroke();
  });

  const shuttleActive = keys.has("j") || keys.has("l");
  if (totalWovenRows < getLevelSettings().requiredWarpPasses) {
    const warpTension = shuttle.snagged ? 14 : shuttleActive ? 9 : 3;
    const knotY = y + 101;
    const knotX = x + WARP_KNOT_X + Math.sin(animationTime * 2) * 2;
    context.lineCap = "round";
    context.lineWidth = shuttle.snagged ? 2.3 : 1.6;
    context.shadowBlur = shuttleActive ? 6 : 2;
    context.shadowColor = "#f2c878";
    for (let thread = 0; thread < 5; thread++) {
      const baseX = x + 70 + thread * 7;
      const crossingDirection = thread % 2 === 0 ? -1 : 1;
      context.strokeStyle = thread % 2 === 0 ? "#f1d08a" : "#d88955";
      context.beginPath();
      for (let step = 0; step <= 16; step++) {
        const progress = step / 16;
        const threadY = y + 68 + progress * 66;
        const knotStrength = Math.max(0, 1 - Math.abs(threadY - knotY) / 17);
        const crossing = crossingDirection * 11 * knotStrength;
        const sway =
          Math.sin(animationTime * 2.8 + thread * 1.2 + progress * 8) *
          warpTension *
          knotStrength;
        const threadX = baseX + crossing + sway;
        if (step === 0) {
          context.moveTo(threadX, threadY);
        } else {
          context.lineTo(threadX, threadY);
        }
      }
      context.stroke();
    }
    context.shadowBlur = 0;
    if (shuttle.snagged) {
      context.strokeStyle = "rgb(255 218 143 / 75%)";
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(knotX, knotY, 8, 0, Math.PI * 2);
      context.stroke();
    }
    context.fillStyle = "#f5d28b";
    context.beginPath();
    context.arc(knotX, knotY, shuttle.snagged ? 4 : shuttleActive ? 3 : 2, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  context.fillStyle = "#bc8551";
  context.fillRect(x + 21, y + 59, 118, 8);
  context.fillRect(x + 21, y + 135, 118, 8);
  context.fillStyle = "#e3c28e";
  for (let fringe = 0; fringe < 13; fringe++) {
    context.fillRect(x + 30 + fringe * 8, y + 143, 2, 8);
  }

  context.save();
  context.translate(x + shuttle.x, y + 101);
  context.fillStyle = "#573827";
  context.beginPath();
  context.moveTo(-12, 0);
  context.lineTo(-7, -5);
  context.lineTo(8, -5);
  context.lineTo(13, 0);
  context.lineTo(8, 5);
  context.lineTo(-7, 5);
  context.closePath();
  context.fill();
  context.strokeStyle = "#e3c28e";
  context.lineWidth = 1.5;
  context.stroke();
  context.fillStyle = "#d1a069";
  context.fillRect(-3, -1, 7, 2);
  context.restore();
  context.restore();
}

function drawYarnBasket(x, y) {
  context.save();
  context.fillStyle = "rgb(43 29 24 / 32%)";
  context.beginPath();
  context.ellipse(x + 54, y + 56, 61, 10, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#895437";
  context.beginPath();
  context.moveTo(x + 8, y + 17);
  context.lineTo(x + 100, y + 17);
  context.lineTo(x + 90, y + 57);
  context.quadraticCurveTo(x + 54, y + 69, x + 18, y + 57);
  context.closePath();
  context.fill();
  context.strokeStyle = "#d1a06b";
  context.lineWidth = 4;
  context.stroke();

  context.fillStyle = "#be8751";
  context.fillRect(x + 6, y + 14, 96, 8);
  context.strokeStyle = "rgb(239 194 135 / 70%)";
  context.lineWidth = 2;
  for (let row = y + 29; row < y + 56; row += 9) {
    context.beginPath();
    context.moveTo(x + 15, row);
    context.quadraticCurveTo(x + 54, row + 8, x + 94, row);
    context.stroke();
  }

  const yarn = [
    { x: 30, y: 17, color: "#b95742" },
    { x: 53, y: 10, color: "#dfad5f" },
    { x: 76, y: 18, color: "#527a70" },
  ];
  yarn.forEach((ball) => {
    context.fillStyle = ball.color;
    context.beginPath();
    context.ellipse(x + ball.x, y + ball.y, 15, 14, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgb(255 235 198 / 68%)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.ellipse(x + ball.x, y + ball.y, 6, 13, 0.45, 0, Math.PI * 2);
    context.stroke();
  });

  context.strokeStyle = "#dfad5f";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x + 53, y + 20);
  context.bezierCurveTo(x + 72, y + 41, x + 2, y + 48, x + 20, y + 73);
  context.stroke();
  context.restore();
}

function renderStaticBackground() {
  const activeContext = context;
  context = backgroundContext;
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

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

  context = activeContext;
}

function drawBackground() {
  context.drawImage(backgroundCanvas, 0, 0);
  const spinProgress = Math.min(1, centrifuge.speed / MAX_DRUM_SPEED);
  drawTransferPipe(NODE_A, NODE_B);
  drawTransferPipe(NODE_B, NODE_C);
  drawCentrifuge(NODE_A.x, NODE_A.y, centrifuge.angle, spinProgress, 0, true);
  drawCentrifuge(NODE_B.x, NODE_B.y, centrifuge.angle, spinProgress, 1, false);
  drawCentrifuge(NODE_C.x, NODE_C.y, centrifuge.angle, spinProgress, 2, false);
  drawTransferContents();
  drawLoom(40, 250);
  drawYarnBasket(226, 421);
}

function draw() {
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawBackground();

  if (mouseTarget.active) {
    const targetX = mouseTarget.x + player.size / 2;
    const targetY = mouseTarget.y + player.size / 2;
    context.strokeStyle = "rgb(245 210 139 / 80%)";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(targetX, targetY, 8, 0, Math.PI * 2);
    context.moveTo(targetX - 12, targetY);
    context.lineTo(targetX + 12, targetY);
    context.moveTo(targetX, targetY - 12);
    context.lineTo(targetX, targetY + 12);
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
  animationTime = time / 1000;

  if (!gameHub.hidden || !victoryScreen.hidden || !defeatScreen.hidden) {
    window.requestAnimationFrame(update);
    return;
  }

  const speedDifference = centrifuge.targetSpeed - centrifuge.speed;
  const speedChange = Math.min(Math.abs(speedDifference), DRUM_ACCELERATION * delta);
  centrifuge.speed += Math.sign(speedDifference) * speedChange;
  centrifuge.angle =
    (centrifuge.angle +
      centrifuge.speed * delta * centrifuge.direction +
      Math.PI * 2) %
    (Math.PI * 2);
  updateOrePhysics(delta);

  const shuttleDirection = Number(keys.has("l")) - Number(keys.has("j"));
  if (shuttleDirection !== 0) {
    const wasSnagged = shuttle.snagged;
    const requiredWarpPasses = getLevelSettings().requiredWarpPasses;
    const tangleActive = totalWovenRows < requiredWarpPasses;
    const knotX = WARP_KNOT_X + Math.sin(animationTime * 2) * 2;
    const proposedX = shuttle.x + shuttleDirection * shuttle.speed * delta;
    const nearKnot =
      tangleActive && Math.abs(proposedX - knotX) <= WARP_KNOT_RADIUS;
    const remainingPasses = requiredWarpPasses - totalWovenRows;
    const resistance = nearKnot
      ? 1 -
        (remainingPasses / requiredWarpPasses) * getLevelSettings().maxWarpResistance
      : 1;
    shuttle.x = Math.max(
      SHUTTLE_MIN_X,
      Math.min(
        SHUTTLE_MAX_X,
        shuttle.x + shuttleDirection * shuttle.speed * delta * resistance
      )
    );
    shuttle.snagged =
      tangleActive && Math.abs(shuttle.x - knotX) <= WARP_KNOT_RADIUS;
    if (shuttle.snagged && !wasSnagged) {
      levelHint.textContent =
        "The tangled warp is snagging the shuttle. Keep holding J/L to push through.";
    }
    if (shuttle.x === SHUTTLE_MIN_X) {
      recordWeftRow("left");
    } else if (shuttle.x === SHUTTLE_MAX_X) {
      recordWeftRow("right");
    }
  } else {
    const tangleActive =
      totalWovenRows < getLevelSettings().requiredWarpPasses;
    const knotX = WARP_KNOT_X + Math.sin(animationTime * 2) * 2;
    shuttle.snagged =
      tangleActive && Math.abs(shuttle.x - knotX) <= WARP_KNOT_RADIUS;
  }
  updateWarpStall(delta);
  if (isRunDefeated) {
    draw();
    window.requestAnimationFrame(update);
    return;
  }

  if (centrifuge.targetSpeed > 0 && centrifuge.speed === MAX_DRUM_SPEED) {
    if (status.textContent.trim() !== "Rig spinning · press Space to stop") {
      status.textContent = "Rig spinning · press Space to stop";
    }
  } else if (centrifuge.targetSpeed === 0 && centrifuge.speed === 0) {
    if (status.textContent.trim() !== "Rig idle · press Space to spin all three nodes") {
      status.textContent = "Rig idle · press Space to spin all three nodes";
    }
  }

  player.dashCooldown = Math.max(0, player.dashCooldown - delta);
  if (player.dashCooldown === 0 && dashStatus.textContent !== "Dash ready") {
    dashStatus.textContent = "Dash ready";
  }

  const direction = getPlayerDirection();
  const dashDelta = Math.min(delta, player.dashTime);
  if (dashDelta > 0) {
    movePlayer(
      player.dashDirectionX * PLAYER_DASH_SPEED * dashDelta,
      player.dashDirectionY * PLAYER_DASH_SPEED * dashDelta
    );
    player.dashTime -= dashDelta;
  }

  const normalDelta = delta - dashDelta;
  if (normalDelta > 0 && direction.active) {
    mouseTarget.active = false;
    movePlayer(
      direction.x * player.speed * normalDelta,
      direction.y * player.speed * normalDelta
    );
  } else if (normalDelta > 0 && mouseTarget.active) {
    const targetX = mouseTarget.x - player.x;
    const targetY = mouseTarget.y - player.y;
    const distance = Math.hypot(targetX, targetY);
    if (distance <= 1) {
      mouseTarget.active = false;
    } else {
      const travelDistance = Math.min(distance, player.speed * normalDelta);
      const moved = movePlayer(
        (targetX / distance) * travelDistance,
        (targetY / distance) * travelDistance
      );
      if (!moved || travelDistance === distance) {
        mouseTarget.active = false;
      }
    }
  }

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
  "j",
  "l",
]);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (
    key === "r" &&
    !event.repeat &&
    gameHub.hidden &&
    (document.activeElement === canvas ||
      !victoryScreen.hidden ||
      !defeatScreen.hidden)
  ) {
    event.preventDefault();
    restartGame();
    return;
  }
  if (
    !victoryScreen.hidden ||
    !defeatScreen.hidden ||
    document.activeElement !== canvas
  ) {
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();
    if (event.repeat) {
      return;
    }
    toggleCentrifuge();
  } else if (key === "q" || key === "e") {
    event.preventDefault();
    if (!event.repeat) {
      setSpinDirection(key === "q" ? -1 : 1);
    }
  } else if (key === "shift") {
    event.preventDefault();
    keys.add("shift");
    if (!event.repeat) {
      startPlayerDash();
    }
  } else if (movementKeys.has(key)) {
    event.preventDefault();
    keys.add(key);
    if (keys.has("shift")) {
      startPlayerDash();
    }
  }
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => {
  keys.clear();
  mouseTarget.active = false;
});
window.addEventListener("resize", resizeCanvas);
new ResizeObserver(resizeCanvas).observe(canvas);
canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  if (event.button !== 0) {
    return;
  }

  updateMouseTarget(event);
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", (event) => {
  if ((event.buttons & 1) === 1) {
    updateMouseTarget(event);
  }
});
replayButton.addEventListener("click", handleVictoryAction);
victoryHubButton.addEventListener("click", openGameHub);
restartButton.addEventListener("click", restartGame);
soundToggleButton.addEventListener("click", toggleSound);
retryButton.addEventListener("click", () => startLevel(currentLevel));
defeatHubButton.addEventListener("click", openGameHub);
openHubButton.addEventListener("click", openGameHub);
startLevelOneButton.addEventListener("click", () => startLevel(1));
startLevelTwoButton.addEventListener("click", () => startLevel(2));
continueHubButton.addEventListener("click", resumeFromGameHub);
gameHub.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    resumeFromGameHub();
  }
});
spinToggleButton.addEventListener("click", toggleCentrifuge);
counterclockwiseButton.addEventListener("click", () => setSpinDirection(-1));
clockwiseButton.addEventListener("click", () => setSpinDirection(1));

updateLevelPresentation();
updateLivesPresentation();
updateSoundButton();
updateSpinButton();
renderStaticBackground();
resizeCanvas();
startLevelOneButton.focus();
window.requestAnimationFrame(update);
