const canvas = document.querySelector('#game');
const context = canvas.getContext('2d');

const sleighWidth = 60;
const sleighHeight = 40;
const speed = 240; // Canvas pixels per second.
const skySpeed = 24; // Canvas pixels per second.
const skyWidth = canvas.width * 2;
const starColumns = 26;
const starRows = 8;
const stars = [];
let skyOffset = 0;
let x = (canvas.width - sleighWidth) / 2;
let y = (canvas.height - sleighHeight) / 2;
let lastTime;
const movementKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
const pressedKeys = new Set();

// Spread the stars out, but vary their positions so they don't form a grid.
for (let column = 0; column < starColumns; column++) {
  const verticalOffset = Math.random() * canvas.height;
  for (let row = 0; row < starRows; row++) {
    stars.push({
      x: (column + 0.1 + Math.random() * 0.8) * skyWidth / starColumns,
      y: ((row + 0.1 + Math.random() * 0.8) * canvas.height / starRows + verticalOffset) % canvas.height,
      radius: 0.85 + Math.random() * 0.75,
    });
  }
}

window.addEventListener('keydown', (event) => {
  if (!movementKeys.has(event.key)) return;
  event.preventDefault();
  pressedKeys.add(event.key);
});

window.addEventListener('keyup', (event) => pressedKeys.delete(event.key));
window.addEventListener('blur', () => pressedKeys.clear());

function drawSky() {
  context.fillStyle = '#0b1329';
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = '#fff';
  context.beginPath();
  for (const { x, y, radius } of stars) {
    // Keep a star visible until the last part of the dot leaves the screen.
    const starX = (x - skyOffset + skyWidth + radius) % skyWidth - radius;
    if (starX - radius >= canvas.width) continue;
    context.moveTo(starX + radius, y);
    context.arc(starX, y, radius, 0, Math.PI * 2);
  }
  context.fill();
}

function drawSleigh(x, y) {
  context.save();
  context.translate(x, y);

  // Two supports and a runner that curves up at the front.
  context.fillStyle = '#d99a3f';
  context.fillRect(14, 25, 4, 13);
  context.fillRect(41, 25, 4, 13);
  context.strokeStyle = '#ffc667';
  context.lineWidth = 4;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(2, 38);
  context.lineTo(47, 38);
  context.quadraticCurveTo(55, 38, 58, 29);
  context.stroke();

  // The tall back drops into the seat, then rises again at the nose.
  context.fillStyle = '#ff3838';
  context.beginPath();
  context.moveTo(2, 0);
  context.lineTo(15, 0);
  context.quadraticCurveTo(19, 0, 21, 6);
  context.lineTo(24, 16);
  context.lineTo(39, 16);
  context.quadraticCurveTo(47, 16, 50, 8);
  context.lineTo(57, 8);
  context.quadraticCurveTo(55, 26, 44, 26);
  context.lineTo(13, 26);
  context.quadraticCurveTo(5, 26, 4, 19);
  context.closePath();
  context.fill();

  context.restore();
}

function frame(time) {
  // Limit the first step after a long pause so the animation doesn't jump.
  const elapsed = Math.min((time - (lastTime ?? time)) / 1000, 0.05);
  lastTime = time;

  const horizontal = Number(pressedKeys.has('ArrowRight')) - Number(pressedKeys.has('ArrowLeft'));
  const vertical = Number(pressedKeys.has('ArrowDown')) - Number(pressedKeys.has('ArrowUp'));
  x = Math.max(0, Math.min(canvas.width - sleighWidth, x + horizontal * speed * elapsed));
  y = Math.max(0, Math.min(canvas.height - sleighHeight, y + vertical * speed * elapsed));

  skyOffset = (skyOffset + skySpeed * elapsed) % skyWidth;
  drawSky();
  drawSleigh(x, y);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
