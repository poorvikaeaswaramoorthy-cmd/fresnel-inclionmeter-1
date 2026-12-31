"use strict";

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const angleReadout = document.getElementById("angleReadout");
const gameMessage = document.getElementById("gameMessage");
const resetButton = document.getElementById("resetButton");
const mainMenu = document.getElementById("mainMenu");
const instructionsModal = document.getElementById("instructionsModal");
const levelModal = document.getElementById("levelModal");
const exitModal = document.getElementById("exitModal");
const gameInstructions = document.getElementById("gameInstructions");
const selectedLevelText = document.getElementById("selectedLevel");

const game = {
  angle: 0,
  pointerActive: false,
  lastFrameTime: 0,
  started: false,
  level: "Beginner",
  prismBalance: 0,
  assemblyOffset: 0,
  assemblyGrabbed: false,
  player: {
    x: 135,
    y: 365,
    width: 22,
    height: 42,
    speed: 180,
    facing: 1,
    moving: false
  }
};

const levelRanges = {
  Beginner: 45,
  Explorer: 30,
  Expert: 15
};

const movementKeys = new Set();
const platforms = [
  { x: 42, y: 350, width: 220, height: 190, type: "rock" },
  { x: 235, y: 420, width: 165, height: 28, type: "ledge" },
  { x: 350, y: 350, width: 155, height: 24, type: "ledge" },
  { x: 455, y: 282, width: 150, height: 24, type: "ledge" },
  { x: 575, y: 218, width: 135, height: 24, type: "ledge" },
  { x: 690, y: 158, width: 190, height: 24, type: "ledge" }
];

const staticObstacles = [
  { x: 280, y: 420, width: 48, height: 34, label: "Crate" },
  { x: 455, y: 316, width: 42, height: 34, label: "Rock" },
  { x: 735, y: 250, width: 36, height: 34, label: "Beacon box" }
];

function setAngle(angle) {
  const range = levelRanges[game.level];
  game.angle = Math.max(-range, Math.min(range, angle));
  angleReadout.textContent = `Angle: ${game.angle.toFixed(1)}°`;
  gameMessage.textContent = game.pointerActive
    ? "Observe the Fresnel rings as the angle changes."
    : "Move the pointer to begin.";
}

function drawSky() {
  const sky = context.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, "#081a33");
  sky.addColorStop(0.65, "#2a6681");
  sky.addColorStop(1, "#58a9bb");
  context.fillStyle = sky;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "rgba(255, 209, 102, 0.9)";
  context.beginPath();
  context.arc(820, 95, 34, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgba(255, 255, 255, 0.16)";
  for (const cloud of [
    [90, 85, 75],
    [350, 55, 55],
    [690, 125, 65]
  ]) {
    context.beginPath();
    context.arc(cloud[0], cloud[1], cloud[2] * 0.35, Math.PI, 0);
    context.arc(cloud[0] + cloud[2] * 0.45, cloud[1], cloud[2] * 0.28, Math.PI, 0);
    context.fill();
  }
}

function drawSea() {
  const sea = context.createLinearGradient(0, 335, 0, canvas.height);
  sea.addColorStop(0, "#1d7897");
  sea.addColorStop(1, "#062f52");
  context.fillStyle = sea;
  context.fillRect(0, 335, canvas.width, canvas.height - 335);

  context.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    context.strokeStyle = `rgba(175, 230, 238, ${0.45 - row * 0.06})`;
    context.beginPath();
    for (let x = 0; x <= canvas.width; x += 24) {
      const y = 355 + row * 34 + Math.sin(x * 0.025 + row) * 5;
      if (x === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }
}

function drawRockPlatform() {
  context.fillStyle = "#273746";
  context.beginPath();
  context.moveTo(35, 405);
  context.lineTo(75, 355);
  context.lineTo(120, 340);
  context.lineTo(175, 350);
  context.lineTo(230, 382);
  context.lineTo(275, 405);
  context.lineTo(250, 540);
  context.lineTo(55, 540);
  context.closePath();
  context.fill();

  context.fillStyle = "#60717c";
  context.beginPath();
  context.moveTo(52, 403);
  context.lineTo(94, 374);
  context.lineTo(130, 365);
  context.lineTo(180, 370);
  context.lineTo(220, 393);
  context.lineTo(250, 415);
  context.lineTo(78, 432);
  context.closePath();
  context.fill();

  context.fillStyle = "#9aaa93";
  context.beginPath();
  context.ellipse(135, 372, 90, 12, -0.02, 0, Math.PI * 2);
  context.fill();
}

function drawPlatformEnvironment() {
  platforms.slice(1).forEach((platform, index) => {
    context.fillStyle = "#3b5060";
    context.beginPath();
    context.roundRect(platform.x, platform.y, platform.width, platform.height, 8);
    context.fill();

    context.fillStyle = "#92a393";
    context.beginPath();
    context.roundRect(platform.x + 5, platform.y - 5, platform.width - 10, 10, 5);
    context.fill();

    context.fillStyle = "rgba(238, 246, 255, 0.45)";
    context.font = "700 11px system-ui";
    context.fillText(`SWITCHBACK ${index + 1}`, platform.x + 12, platform.y + 19);
  });

  context.strokeStyle = "rgba(255, 209, 102, 0.5)";
  context.lineWidth = 3;
  context.setLineDash([8, 7]);
  context.beginPath();
  context.moveTo(290, 440);
  context.lineTo(425, 360);
  context.lineTo(505, 294);
  context.lineTo(610, 230);
  context.lineTo(735, 170);
  context.stroke();
  context.setLineDash([]);

  staticObstacles.forEach((obstacle) => {
    context.fillStyle = "#26394b";
    context.beginPath();
    context.roundRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height, 5);
    context.fill();
    context.strokeStyle = "#ffd166";
    context.lineWidth = 2;
    context.stroke();

    context.fillStyle = "#ffd166";
    context.font = "700 10px system-ui";
    context.textAlign = "center";
    context.fillText(obstacle.label, obstacle.x + obstacle.width / 2, obstacle.y - 8);
  });
  context.textAlign = "left";
}

function drawLighthouse() {
  const towerTop = 130;
  const towerBottom = 370;
  const towerWidthTop = 46;
  const towerWidthBottom = 78;

  context.fillStyle = "#f1ead7";
  context.beginPath();
  context.moveTo(135 - towerWidthTop / 2, towerTop);
  context.lineTo(135 + towerWidthTop / 2, towerTop);
  context.lineTo(135 + towerWidthBottom / 2, towerBottom);
  context.lineTo(135 - towerWidthBottom / 2, towerBottom);
  context.closePath();
  context.fill();

  context.fillStyle = "#d84a3a";
  context.beginPath();
  context.moveTo(135 - towerWidthTop / 2, 190);
  context.lineTo(135 + towerWidthTop / 2, 190);
  context.lineTo(135 + 35, 245);
  context.lineTo(135 - 35, 245);
  context.closePath();
  context.fill();

  context.fillStyle = "#d84a3a";
  context.beginPath();
  context.moveTo(135 - 39, 305);
  context.lineTo(135 + 39, 305);
  context.lineTo(135 + 43, 340);
  context.lineTo(135 - 43, 340);
  context.closePath();
  context.fill();

  context.fillStyle = "#26394b";
  context.beginPath();
  context.arc(135, 280, 9, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#26394b";
  context.fillRect(96, 118, 78, 18);

  context.fillStyle = "#ffd166";
  context.fillRect(105, 92, 60, 27);
  context.strokeStyle = "#26394b";
  context.lineWidth = 4;
  context.strokeRect(105, 92, 60, 27);

  context.beginPath();
  context.moveTo(96, 92);
  context.lineTo(135, 66);
  context.lineTo(174, 92);
  context.closePath();
  context.fillStyle = "#26394b";
  context.fill();

  context.strokeStyle = "rgba(255, 209, 102, 0.4)";
  context.lineWidth = 12;
  context.beginPath();
  context.moveTo(165, 105);
  context.lineTo(230, 105);
  context.stroke();

  context.fillStyle = "#26394b";
  context.fillRect(91, 365, 88, 14);
}

function drawPlatformLabel() {
  context.fillStyle = "rgba(7, 17, 31, 0.72)";
  context.fillRect(28, 448, 225, 58);
  context.fillStyle = "#eef6ff";
  context.font = "700 16px system-ui";
  context.fillText("Lighthouse platform", 43, 473);
  context.fillStyle = "#b9cfdf";
  context.font = "14px system-ui";
  context.fillText("Observe the reflected light", 43, 493);
}

function drawInstrument() {
  const centerX = 675;
  const centerY = 285;
  const radius = 118;
  const tilt = game.angle * Math.PI / 180;

  context.fillStyle = "rgba(7, 17, 31, 0.62)";
  context.beginPath();
  context.roundRect(505, 128, 340, 325, 18);
  context.fill();
  context.strokeStyle = "rgba(66, 211, 255, 0.35)";
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = "#eef6ff";
  context.font = "700 18px system-ui";
  context.fillText("Fresnel inclinometer", 535, 166);
  context.fillStyle = "#9fb5cc";
  context.font = "14px system-ui";
  context.fillText("Drag the prism carriage to balance the beacon", 535, 190);

  const assemblyX = centerX;
  const assemblyY = 250;
  const assemblyTilt = game.angle * Math.PI / 180;

  context.save();
  context.translate(assemblyX, assemblyY);
  context.rotate(assemblyTilt);

  context.fillStyle = "#26394b";
  context.beginPath();
  context.roundRect(-148, 12, 296, 18, 9);
  context.fill();

  context.fillStyle = "#60717c";
  context.beginPath();
  context.roundRect(-70, 30, 140, 12, 6);
  context.fill();

  context.fillStyle = "#42d3ff";
  context.beginPath();
  context.moveTo(-46, -58);
  context.lineTo(-10, 2);
  context.lineTo(-46, 2);
  context.closePath();
  context.fill();
  context.strokeStyle = "#eef6ff";
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = "rgba(255, 209, 102, 0.78)";
  context.beginPath();
  context.moveTo(12, -58);
  context.lineTo(48, 2);
  context.lineTo(12, 2);
  context.closePath();
  context.fill();
  context.strokeStyle = "#eef6ff";
  context.stroke();

  context.fillStyle = "#ffd166";
  context.beginPath();
  context.arc(0, -18 + game.prismBalance, 13, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#26394b";
  context.lineWidth = 3;
  context.stroke();

  context.restore();

  context.fillStyle = "#26394b";
  context.beginPath();
  context.moveTo(centerX - 18, 286);
  context.lineTo(centerX + 18, 286);
  context.lineTo(centerX + 28, 315);
  context.lineTo(centerX - 28, 315);
  context.closePath();
  context.fill();

  context.fillStyle = "#ffd166";
  context.beginPath();
  context.arc(centerX + game.assemblyOffset, 278, 7, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#26394b";
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = "#9fb5cc";
  context.font = "12px system-ui";
  context.textAlign = "center";
  context.fillText("Adjustable prism carriage", centerX, 335);
  context.fillText(`Balance: ${Math.abs(game.prismBalance) < 3 ? "LEVEL" : game.prismBalance < 0 ? "LEFT" : "RIGHT"}`, centerX, 355);
  context.textAlign = "left";

  context.save();
  context.translate(centerX, centerY);
  context.rotate(tilt);

  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.fillStyle = "rgba(6, 19, 36, 0.92)";
  context.fill();
  context.strokeStyle = "#42d3ff";
  context.lineWidth = 5;
  context.stroke();

  for (let ring = 1; ring <= 5; ring += 1) {
    context.beginPath();
    context.arc(0, 0, ring * 26, 0, Math.PI * 2);
    context.strokeStyle = `rgba(66, 211, 255, ${0.75 - ring * 0.1})`;
    context.lineWidth = ring % 2 === 0 ? 2 : 1;
    context.stroke();
  }

  context.beginPath();
  context.moveTo(-radius - 18, 0);
  context.lineTo(radius + 18, 0);
  context.strokeStyle = "#ffd166";
  context.lineWidth = 3;
  context.stroke();

  context.restore();

  context.beginPath();
  context.moveTo(centerX - 8, centerY);
  context.lineTo(centerX + 8, centerY);
  context.moveTo(centerX, centerY - 8);
  context.lineTo(centerX, centerY + 8);
  context.strokeStyle = "#eef6ff";
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = "#ffd166";
  context.font = "700 17px system-ui";
  context.textAlign = "center";
  context.fillText(`${game.angle.toFixed(1)}°`, centerX, centerY + radius + 42);
  context.textAlign = "left";
}

function drawSceneDetails() {
  context.fillStyle = "rgba(7, 17, 31, 0.68)";
  context.fillRect(315, 405, 180, 58);
  context.fillStyle = "#eef6ff";
  context.font = "700 15px system-ui";
  context.fillText("Coastal observation point", 330, 430);
  context.fillStyle = "#b9cfdf";
  context.font = "13px system-ui";
  context.fillText("Sea level reference", 330, 449);

  context.fillStyle = "#ffd166";
  context.beginPath();
  context.arc(390, 365, 5, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(255, 209, 102, 0.55)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(390, 365);
  context.lineTo(390, 405);
  context.stroke();
}

function drawPlayer() {
  const player = game.player;
  const legSwing = player.moving ? Math.sin(performance.now() * 0.012) * 4 : 0;

  context.save();
  context.translate(player.x, player.y);
  context.scale(player.facing, 1);

  context.fillStyle = "rgba(3, 10, 20, 0.32)";
  context.beginPath();
  context.ellipse(0, 3, 16, 5, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#26394b";
  context.lineWidth = 5;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(-6, -10);
  context.lineTo(-7 + legSwing, 0);
  context.moveTo(6, -10);
  context.lineTo(7 - legSwing, 0);
  context.stroke();

  context.fillStyle = "#ffd166";
  context.beginPath();
  context.roundRect(-11, -31, 22, 23, 6);
  context.fill();

  context.fillStyle = "#d68b53";
  context.beginPath();
  context.arc(0, -36, 8, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#26394b";
  context.beginPath();
  context.arc(-3, -38, 1.5, 0, Math.PI * 2);
  context.arc(3, -38, 1.5, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#42d3ff";
  context.fillRect(-9, -29, 18, 4);
  context.restore();
}

function updatePlayer(deltaTime) {
  if (!game.started) {
    game.player.moving = false;
    return;
  }

  let horizontal = 0;
  let vertical = 0;
  if (movementKeys.has("ArrowLeft") || movementKeys.has("KeyA")) horizontal -= 1;
  if (movementKeys.has("ArrowRight") || movementKeys.has("KeyD")) horizontal += 1;
  if (movementKeys.has("ArrowUp") || movementKeys.has("KeyW")) vertical -= 1;
  if (movementKeys.has("ArrowDown") || movementKeys.has("KeyS")) vertical += 1;

  if (horizontal !== 0 && vertical !== 0) {
    const diagonalScale = Math.SQRT1_2;
    horizontal *= diagonalScale;
    vertical *= diagonalScale;
  }

  const player = game.player;
  const moveX = horizontal * player.speed * deltaTime;
  const moveY = vertical * player.speed * deltaTime;
  const nextX = Math.max(player.width / 2, Math.min(canvas.width - player.width / 2, player.x + moveX));
  const nextY = Math.max(270, Math.min(canvas.height - player.height / 2 - 8, player.y + moveY));

  const collidesWithObstacle = (x, y) => staticObstacles.some((obstacle) => {
    const left = x - player.width / 2;
    const right = x + player.width / 2;
    const top = y - player.height;
    const bottom = y + 3;
    return right > obstacle.x &&
      left < obstacle.x + obstacle.width &&
      bottom > obstacle.y &&
      top < obstacle.y + obstacle.height;
  });

  if (!collidesWithObstacle(nextX, player.y)) player.x = nextX;
  if (!collidesWithObstacle(player.x, nextY)) player.y = nextY;
  player.moving = horizontal !== 0 || vertical !== 0;
  if (horizontal !== 0) player.facing = horizontal > 0 ? 1 : -1;

  if (game.started) updateAssemblyFromKeyboard();
}

function draw(timestamp) {
  const deltaTime = game.lastFrameTime
    ? Math.min((timestamp - game.lastFrameTime) / 1000, 0.05)
    : 0;

  context.clearRect(0, 0, canvas.width, canvas.height);
  updatePlayer(deltaTime);
  drawSky();
  drawSea();
  drawRockPlatform();
  drawPlatformEnvironment();
  drawLighthouse();
  drawPlatformLabel();
  drawInstrument();
  drawSceneDetails();
  drawPlayer();
  game.lastFrameTime = timestamp;
  window.requestAnimationFrame(draw);
}

function updateAngleFromPointer(event) {
  if (!game.started) return;

  const bounds = canvas.getBoundingClientRect();
  const normalizedX = (event.clientX - bounds.left) / bounds.width;
  setAngle((normalizedX - 0.5) * 90);
  game.pointerActive = true;
  game.assemblyOffset = Math.max(-55, Math.min(55, (normalizedX - 0.5) * 110));
  game.prismBalance = game.assemblyOffset * 0.22;
}

function updateAssemblyFromKeyboard() {
  if (movementKeys.has("ArrowLeft") || movementKeys.has("KeyA")) {
    game.assemblyOffset = Math.max(-55, game.assemblyOffset - 1.5);
  }
  if (movementKeys.has("ArrowRight") || movementKeys.has("KeyD")) {
    game.assemblyOffset = Math.min(55, game.assemblyOffset + 1.5);
  }
  game.prismBalance = game.assemblyOffset * 0.22;
}

canvas.addEventListener("pointermove", updateAngleFromPointer);
canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture(event.pointerId);
  updateAngleFromPointer(event);
});

resetButton.addEventListener("click", () => {
  game.pointerActive = false;
  game.assemblyOffset = 0;
  game.prismBalance = 0;
  setAngle(0);
  canvas.focus();
});

canvas.setAttribute("tabindex", "0");
canvas.addEventListener("keydown", (event) => {
  if (!game.started) return;

  const movementKeyCodes = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS"];
  if (movementKeyCodes.includes(event.code)) {
    event.preventDefault();
    movementKeys.add(event.code);
  }
});

canvas.addEventListener("keyup", (event) => {
  movementKeys.delete(event.code);
});

window.addEventListener("blur", () => {
  movementKeys.clear();
});

function showMainMenu() {
  game.started = false;
  mainMenu.hidden = false;
  gameInstructions.hidden = true;
  instructionsModal.hidden = true;
  levelModal.hidden = true;
  exitModal.hidden = true;
  game.pointerActive = false;
  movementKeys.clear();
  game.assemblyOffset = 0;
  game.prismBalance = 0;
  game.player.x = 135;
  game.player.y = 365;
  game.player.moving = false;
  setAngle(0);
  gameMessage.textContent = "Choose an option to begin.";
}

function startGame() {
  game.started = true;
  mainMenu.hidden = true;
  instructionsModal.hidden = true;
  levelModal.hidden = true;
  exitModal.hidden = true;
  gameInstructions.hidden = false;
  game.player.x = 135;
  game.player.y = 365;
  game.player.moving = false;
  game.assemblyOffset = 0;
  game.prismBalance = 0;
  setAngle(0);
  canvas.focus();
}

function restartGame() {
  game.pointerActive = false;
  movementKeys.clear();
  startGame();
  gameMessage.textContent = "Game restarted. Move the pointer to begin.";
}

function exitGame() {
  game.started = false;
  game.pointerActive = false;
  mainMenu.hidden = true;
  exitModal.hidden = false;
  gameInstructions.hidden = true;
  gameMessage.textContent = "Session ended.";
}

document.getElementById("startButton").addEventListener("click", startGame);
document.getElementById("instructionsButton").addEventListener("click", () => {
  instructionsModal.hidden = false;
});
document.getElementById("closeInstructionsButton").addEventListener("click", () => {
  instructionsModal.hidden = true;
});
document.getElementById("levelButton").addEventListener("click", () => {
  levelModal.hidden = false;
});
document.getElementById("closeLevelButton").addEventListener("click", () => {
  levelModal.hidden = true;
});
document.getElementById("exitButton").addEventListener("click", exitGame);
document.getElementById("restartButton").addEventListener("click", restartGame);
document.getElementById("restartFromGameButton").addEventListener("click", restartGame);
document.getElementById("exitFromGameButton").addEventListener("click", exitGame);
document.getElementById("returnMenuButton").addEventListener("click", showMainMenu);

document.querySelectorAll("[data-level]").forEach((button) => {
  button.addEventListener("click", () => {
    game.level = button.dataset.level;
    selectedLevelText.textContent = `Selected level: ${game.level}`;
    document.querySelectorAll("[data-level]").forEach((option) => {
      option.classList.toggle("active", option === button);
    });
    levelModal.hidden = true;
  });
});

setAngle(0);
window.requestAnimationFrame(draw);
