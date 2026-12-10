const canvas = document.querySelector('#game');
const context = canvas.getContext('2d');

const sleighWidth = 60;
const sleighHeight = 40;
const speed = 240; // Canvas pixels per second.
const presentSize = 14;
const presentFallSpeed = 200; // Canvas pixels per second.
const skySpeed = 24; // Canvas pixels per second.
const rooftopSpeed = 96; // Canvas pixels per second.
const skyWidth = canvas.width * 2;
const rooftopWidth = 640;
const redWall = { lit: '#823f54', shaded: '#602b32' };
const yellowWall = { lit: '#c9ab56', shaded: '#5e501f' };
const rooftops = [
  { x: 6, width: 92, eave: 44, rise: 31, wall: redWall, chimney: true },
  { x: 113, width: 126, eave: 53, rise: 38, wall: yellowWall },
  { x: 254, width: 76, eave: 42, rise: 24, wall: redWall },
  { x: 342, width: 106, eave: 61, rise: 33, wall: yellowWall, chimney: true },
  { x: 462, width: 78, eave: 40, rise: 34, wall: redWall },
  { x: 554, width: 78, eave: 49, rise: 26, wall: yellowWall, chimney: true },
];
const starColumns = 26;
const starRows = 8;
const stars = [];
let skyOffset = 0;
let rooftopOffset = 0;
let x = (canvas.width - sleighWidth) / 2;
let y = (canvas.height - sleighHeight) / 2;
let lastTime;
const movementKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
const pressedKeys = new Set();
const presents = new Set();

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
  if (event.key === ' ') {
    event.preventDefault();
    if (!event.repeat) {
      presents.add({ x: x + (sleighWidth - presentSize) / 2, y: y + sleighHeight });
    }
    return;
  }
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

function drawFacade(left, top, width, height, { lit, shaded }) {
  const paint = context.createLinearGradient(0, top, 0, top + 8);
  paint.addColorStop(0, lit);
  paint.addColorStop(1, shaded);
  context.fillStyle = paint;
  context.fillRect(left, top, width, height);

  context.fillStyle = 'rgba(0, 0, 0, 0.28)';
  for (let boardY = 7; boardY < height; boardY += 7) {
    context.fillRect(left, top + boardY, width, 1);
  }

  const windowCount = width >= 90 ? 3 : 2;
  const windowSpacing = width / (windowCount + 1);
  const windowTop = top + 10;
  for (let index = 1; index <= windowCount; index++) {
    const windowLeft = left + index * windowSpacing - 7;

    context.fillStyle = '#c2c6cb';
    context.fillRect(windowLeft, windowTop, 14, 18);
    context.fillRect(windowLeft - 2, windowTop + 16, 18, 2);

    context.fillStyle = '#ffe49c';
    context.fillRect(windowLeft + 2, windowTop + 2, 10, 14);

    context.fillStyle = '#7a6c66';
    context.fillRect(windowLeft + 6, windowTop + 2, 2, 14);
    context.fillRect(windowLeft + 2, windowTop + 8, 10, 2);
  }
}

function drawRooftops() {
  // Repeat the row to fill the canvas even while one copy scrolls off the left edge.
  context.lineWidth = 3;
  for (let tileX = -rooftopOffset; tileX < canvas.width; tileX += rooftopWidth) {
    for (const { x, width, eave, rise, wall, chimney } of rooftops) {
      const left = tileX + x;
      const eaveY = canvas.height - eave;
      const peakY = eaveY - rise;

      drawFacade(left + 8, eaveY, width - 16, eave, wall);
      if (chimney) {
        context.fillStyle = '#242f47';
        context.fillRect(left + width * 0.7, peakY + 3, 10, rise - 3);
      }

      context.fillStyle = '#35445e';
      context.beginPath();
      context.moveTo(left, eaveY);
      context.lineTo(left + width / 2, peakY);
      context.lineTo(left + width, eaveY);
      context.fill();

      // Filling closes the triangle; the stroke only follows the snowy slopes.
      context.strokeStyle = '#717f98';
      context.stroke();
    }
  }
}

function drawPresent({ x, y }) {
  context.fillStyle = 'rgba(155, 206, 251, 0.65)';
  context.fillRect(x + (presentSize - 2) / 2, y - 10, 2, 10);

  context.fillStyle = '#199445';
  context.fillRect(x, y, presentSize, presentSize);
  context.fillStyle = '#35bf63';
  context.fillRect(x, y, presentSize, 4);
  context.fillStyle = '#ffe29a';
  context.fillRect(x + (presentSize - 4) / 2, y, 4, presentSize);
  context.fillRect(x, y + 6, presentSize, 3);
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

  for (const present of presents) {
    present.y += presentFallSpeed * elapsed;
    if (present.y >= canvas.height) presents.delete(present);
  }

  skyOffset = (skyOffset + skySpeed * elapsed) % skyWidth;
  rooftopOffset = (rooftopOffset + rooftopSpeed * elapsed) % rooftopWidth;
  drawSky();
  drawRooftops();
  for (const present of presents) drawPresent(present);
  drawSleigh(x, y);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
