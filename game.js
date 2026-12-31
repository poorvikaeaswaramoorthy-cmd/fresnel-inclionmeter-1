"use strict";

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const angleReadout = document.getElementById("angleReadout");
const gameMessage = document.getElementById("gameMessage");
const resetButton = document.getElementById("resetButton");

const game = {
  angle: 0,
  pointerActive: false,
  lastFrameTime: 0
};

function setAngle(angle) {
  game.angle = Math.max(-45, Math.min(45, angle));
  angleReadout.textContent = `Angle: ${game.angle.toFixed(1)}°`;
  gameMessage.textContent = game.pointerActive
    ? "Observe the Fresnel rings as the angle changes."
    : "Move the pointer to begin.";
}

function drawGrid() {
  context.strokeStyle = "rgba(96, 146, 192, 0.12)";
  context.lineWidth = 1;

  for (let x = 0; x <= canvas.width; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, canvas.height);
    context.stroke();
  }

  for (let y = 0; y <= canvas.height; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y);
    context.stroke();
  }
}

function drawInstrument() {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = 155;
  const tilt = game.angle * Math.PI / 180;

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
}

function draw(timestamp) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawInstrument();
  game.lastFrameTime = timestamp;
  window.requestAnimationFrame(draw);
}

function updateAngleFromPointer(event) {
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
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    setAngle(game.angle - 2);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    setAngle(game.angle + 2);
  }
});

setAngle(0);
window.requestAnimationFrame(draw);
