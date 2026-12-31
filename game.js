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
  level: "Beginner"
};

const levelRanges = {
  Beginner: 45,
  Explorer: 30,
  Expert: 15
};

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
  context.fillText("Tilt the platform by moving across the scene", 535, 190);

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

function draw(timestamp) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  drawSky();
  drawSea();
  drawRockPlatform();
  drawLighthouse();
  drawPlatformLabel();
  drawInstrument();
  drawSceneDetails();
  game.lastFrameTime = timestamp;
  window.requestAnimationFrame(draw);
}

function updateAngleFromPointer(event) {
  if (!game.started) return;

  const bounds = canvas.getBoundingClientRect();
  const normalizedX = (event.clientX - bounds.left) / bounds.width;
  setAngle((normalizedX - 0.5) * 90);
  game.pointerActive = true;
}

canvas.addEventListener("pointermove", updateAngleFromPointer);
canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture(event.pointerId);
  updateAngleFromPointer(event);
});

resetButton.addEventListener("click", () => {
  game.pointerActive = false;
  setAngle(0);
  canvas.focus();
});

canvas.setAttribute("tabindex", "0");
canvas.addEventListener("keydown", (event) => {
  if (!game.started) return;

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    setAngle(game.angle - 2);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    setAngle(game.angle + 2);
  }
});

function showMainMenu() {
  game.started = false;
  mainMenu.hidden = false;
  gameInstructions.hidden = true;
  instructionsModal.hidden = true;
  levelModal.hidden = true;
  exitModal.hidden = true;
  game.pointerActive = false;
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
  setAngle(0);
  canvas.focus();
}

function restartGame() {
  game.pointerActive = false;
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
