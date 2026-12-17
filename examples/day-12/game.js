const canvas = document.querySelector('#game');
const context = canvas.getContext('2d');
const restartButton = document.querySelector('#restart');
const highScoresList = document.querySelector('#high-scores');
const highScoresStorageKey = 'santa-game.high-scores';
const highScoreLimit = 5;

const sleighWidth = 60;
const sleighHeight = 40;
const speed = 240; // Canvas pixels per second.
const maxLife = 3;
const presentSize = 14;
const presentFallSpeed = 200; // Canvas pixels per second.
const birdWidth = 34;
const birdSpeed = 200; // Canvas pixels per second.
const birdInterval = 4; // Seconds of active play between arrivals.
const birdFlapRate = 4; // Wing beats per second.
const skySpeed = 24; // Canvas pixels per second.
const rooftopSpeed = 96; // Canvas pixels per second.
const skyWidth = canvas.width * 2;
const rooftopWidth = 640;
const chimneyWidth = 20;
const deliveryLabelDuration = 0.75; // Seconds.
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
let skyOffset;
let rooftopOffset;
let x;
let y;
let score;
let life;
let birdSpawnIn;
let lastTime;
let manuallyPaused;
let windowFocused = document.hasFocus();
const movementKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
const pressedKeys = new Set();
const presents = new Set();
const birds = new Set();
const deliveryLabels = new Set();
let savedHighScores = loadHighScores() ?? [];
let unsavedScores = [];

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

function canPlay() {
  return life > 0 && !manuallyPaused && windowFocused && !document.hidden;
}

function resetInputAndClock() {
  pressedKeys.clear();
  lastTime = undefined;
}

function rankHighScores(scores) {
  return scores
    .filter((value) => Number.isSafeInteger(value) && value > 0)
    .sort((a, b) => b - a)
    .slice(0, highScoreLimit);
}

function loadHighScores() {
  try {
    const savedScores = JSON.parse(window.localStorage.getItem(highScoresStorageKey));
    return Array.isArray(savedScores) ? rankHighScores(savedScores) : [];
  } catch (error) {
    // Invalid data can be replaced; inaccessible storage cannot be refreshed.
    return error instanceof SyntaxError ? [] : null;
  }
}

function renderHighScores(highScores) {
  const items = highScores.map((value) => {
    const item = document.createElement('li');
    item.textContent = String(value);
    return item;
  });
  highScoresList.replaceChildren(...items);
}

function recordHighScore() {
  if (score === 0) return;

  const freshHighScores = loadHighScores();
  savedHighScores = freshHighScores ?? savedHighScores;
  unsavedScores = rankHighScores([...unsavedScores, score]);
  const highScores = rankHighScores([...savedHighScores, ...unsavedScores]);
  if (freshHighScores !== null) {
    try {
      window.localStorage.setItem(highScoresStorageKey, JSON.stringify(highScores));
      savedHighScores = highScores;
      unsavedScores = [];
    } catch {
      // Keep unsaved scores on this page so the next save can retry them.
    }
  }
  renderHighScores(highScores);
}

function resetGame() {
  skyOffset = 0;
  rooftopOffset = 0;
  x = (canvas.width - sleighWidth) / 2;
  y = (canvas.height - sleighHeight) / 2;
  score = 0;
  life = maxLife;
  presents.clear();
  birds.clear();
  birdSpawnIn = birdInterval;
  deliveryLabels.clear();
  manuallyPaused = false;
  resetInputAndClock();
}

function restartGame() {
  recordHighScore();
  resetGame();
  canvas.focus();
}

restartButton.addEventListener('click', restartGame);

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if ((key === 'p' || key === 'r') && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    if (event.repeat) return;
    if (key === 'r') {
      restartGame();
    } else if (life > 0) {
      manuallyPaused = !manuallyPaused;
      resetInputAndClock();
    }
    return;
  }
  if (event.key === ' ') {
    if (event.target === restartButton) return;
    event.preventDefault();
    if (!event.repeat && canPlay()) {
      presents.add({ x: x + (sleighWidth - presentSize) / 2, y: y + sleighHeight });
    }
    return;
  }
  if (!movementKeys.has(event.key)) return;
  event.preventDefault();
  if (!event.repeat && canPlay()) pressedKeys.add(event.key);
});

window.addEventListener('keyup', (event) => pressedKeys.delete(event.key));
window.addEventListener('blur', () => {
  windowFocused = false;
  resetInputAndClock();
});
window.addEventListener('focus', () => { windowFocused = true; });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) resetInputAndClock();
});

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

function* scrollingRooftops() {
  // Repeat the row to fill the canvas even while one copy scrolls off the left edge.
  for (let tileX = -rooftopOffset; tileX < canvas.width; tileX += rooftopWidth) {
    for (const { x, width, eave, rise, wall, chimney } of rooftops) {
      const left = tileX + x;
      const eaveY = canvas.height - eave;
      const peakX = left + width / 2;
      const peakY = eaveY - rise;
      let chimneyBounds;
      if (chimney) {
        const chimneyLeft = left + width * 0.7;
        const chimneyRight = chimneyLeft + chimneyWidth;
        const slope = rise / (width / 2);
        chimneyBounds = {
          left: chimneyLeft,
          right: chimneyRight,
          top: peakY + 3,
          bottomRight: peakY + (chimneyRight - peakX) * slope,
          slope,
        };
      }
      yield { left, width, eave, eaveY, peakX, peakY, wall, chimney: chimneyBounds };
    }
  }
}

function drawRooftops(roofPositions) {
  context.lineWidth = 3;
  for (const { left, width, eave, eaveY, peakX, peakY, wall, chimney } of roofPositions) {
    drawFacade(left + 8, eaveY, width - 16, eave, wall);
    if (chimney) {
      context.fillStyle = wall.shaded;
      context.fillRect(chimney.left, chimney.top, chimneyWidth, eaveY - chimney.top);
    }

    context.fillStyle = '#35445e';
    context.beginPath();
    context.moveTo(left, eaveY);
    context.lineTo(peakX, peakY);
    context.lineTo(left + width, eaveY);
    context.fill();

    // Filling closes the triangle; the stroke only follows the snowy slopes.
    context.strokeStyle = '#717f98';
    context.stroke();
  }
}

function hitsChimney(present, chimney, elapsed) {
  const presentRight = present.x + presentSize;
  const chimneyStartLeft = chimney.left + rooftopSpeed * elapsed;
  // Find the earliest time the falling present and scrolling chimney can meet.
  const contactTime = Math.max(0, (chimneyStartLeft - presentRight) / rooftopSpeed,
    (chimney.top - present.y - presentSize) / presentFallSpeed);
  if (contactTime > elapsed) return false;

  const chimneyRight = chimney.right + rooftopSpeed * (elapsed - contactTime);
  // The roof conceals the part of the chimney below its slope. If the present
  // is already below that slope, it falls faster than the roofline descends.
  const exposedBottom = chimney.bottomRight - Math.max(0, chimneyRight - presentRight) * chimney.slope;
  return present.x <= chimneyRight && present.y + presentFallSpeed * contactTime <= exposedBottom;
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

function updateBirds(elapsed) {
  for (const bird of birds) {
    bird.x -= birdSpeed * elapsed;
    bird.age += elapsed;
    if (bird.x + birdWidth <= 0) birds.delete(bird);
  }

  birdSpawnIn -= elapsed;
  if (birdSpawnIn <= 0) {
    const age = -birdSpawnIn;
    const minY = 52;
    const maxY = canvas.height * 2 / 3;
    birds.add({
      x: canvas.width - birdSpeed * age,
      y: minY + Math.random() * (maxY - minY),
      age,
    });
    birdSpawnIn += birdInterval;
  }
}

function hitsSleigh({ x: birdX, y: birdY }) {
  // Use the bird's body so the flapping wings don't change its collision bounds.
  const birdTop = birdY - 8;
  const birdBottom = birdY + 7;
  return birdX < x + sleighWidth && birdX + birdWidth > x &&
    birdTop < y + sleighHeight && birdBottom > y;
}

function checkBirdHits() {
  for (const bird of birds) {
    if (!hitsSleigh(bird)) continue;
    birds.delete(bird);
    life--;
    if (life === 0) {
      resetInputAndClock();
      return;
    }
  }
}

function drawBird({ x, y, age }) {
  context.save();
  context.translate(x, y);

  // The pointed beak leads on the left; the forked tail trails on the right.
  context.fillStyle = '#472961';
  context.beginPath();
  context.moveTo(0, -2);
  context.lineTo(5, -5);
  context.quadraticCurveTo(8, -11, 14, -7);
  context.quadraticCurveTo(18, -2, 24, -2);
  context.lineTo(birdWidth, -6);
  context.lineTo(29, 2);
  context.lineTo(birdWidth, 4);
  context.lineTo(23, 5);
  context.quadraticCurveTo(11, 10, 6, 1);
  context.closePath();
  context.fill();

  const wingTip = Math.sin(age * birdFlapRate * Math.PI * 2) * 15;
  context.fillStyle = '#ba84e4';
  context.beginPath();
  context.moveTo(13, -1);
  context.quadraticCurveTo(14, wingTip * 0.75, 24, wingTip);
  context.quadraticCurveTo(22, 4, 17, 5);
  context.quadraticCurveTo(13, 5, 13, -1);
  context.fill();

  context.fillStyle = '#302041';
  context.fillRect(8, -5, 2, 2);
  context.restore();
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

function drawScoring() {
  context.save();
  context.font = 'bold 16px system-ui, sans-serif';
  context.lineWidth = 3;
  context.lineJoin = 'round';
  context.strokeStyle = '#0b1329';
  context.fillStyle = '#ffe29a';

  context.textAlign = 'center';
  context.textBaseline = 'bottom';
  for (const { x, y } of deliveryLabels) {
    context.strokeText('+1', x, y);
    context.fillText('+1', x, y);
  }

  context.textAlign = 'right';
  context.textBaseline = 'top';
  const label = `Score: ${score}`;
  context.strokeText(label, canvas.width - 12, 8);
  context.fillText(label, canvas.width - 12, 8);
  context.restore();
}

function drawLife() {
  context.save();
  context.font = 'bold 22px system-ui, sans-serif';
  context.textAlign = 'left';
  context.textBaseline = 'top';
  context.fillStyle = '#ff7384';
  context.fillText('♥'.repeat(life) + '♡'.repeat(maxLife - life), 12, 6);
  context.restore();
}

function drawGameOver() {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  context.save();
  context.fillStyle = 'rgba(11, 19, 41, 0.92)';
  context.fillRect(centerX - 160, centerY - 56, 320, 112);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = 'bold 36px system-ui, sans-serif';
  context.fillStyle = '#ffe29a';
  context.fillText('Game Over', centerX, centerY - 16);
  context.font = '16px system-ui, sans-serif';
  context.fillStyle = '#f0f3f8';
  context.fillText('Press R or choose Restart to play again', centerX, centerY + 24);
  context.restore();
}

function frame(time) {
  requestAnimationFrame(frame);
  if (!canPlay()) return;

  // Limit a long frame so the animation doesn't jump.
  const elapsed = Math.min((time - (lastTime ?? time)) / 1000, 0.05);
  lastTime = time;

  const horizontal = Number(pressedKeys.has('ArrowRight')) - Number(pressedKeys.has('ArrowLeft'));
  const vertical = Number(pressedKeys.has('ArrowDown')) - Number(pressedKeys.has('ArrowUp'));
  x = Math.max(0, Math.min(canvas.width - sleighWidth, x + horizontal * speed * elapsed));
  y = Math.max(0, Math.min(canvas.height - sleighHeight, y + vertical * speed * elapsed));

  skyOffset = (skyOffset + skySpeed * elapsed) % skyWidth;
  rooftopOffset = (rooftopOffset + rooftopSpeed * elapsed) % rooftopWidth;
  const roofPositions = [...scrollingRooftops()];
  const chimneys = roofPositions.map((roof) => roof.chimney).filter(Boolean);

  for (const label of deliveryLabels) {
    label.x -= rooftopSpeed * elapsed;
    label.remaining -= elapsed;
    if (label.remaining <= 0) deliveryLabels.delete(label);
  }

  for (const present of presents) {
    const chimney = chimneys.find((chimney) => hitsChimney(present, chimney, elapsed));
    if (chimney) {
      presents.delete(present);
      score++;
      deliveryLabels.add({ x: (chimney.left + chimney.right) / 2, y: chimney.top - 6, remaining: deliveryLabelDuration });
    } else {
      present.y += presentFallSpeed * elapsed;
      if (present.y >= canvas.height) presents.delete(present);
    }
  }

  updateBirds(elapsed);
  checkBirdHits();

  drawSky();
  drawRooftops(roofPositions);
  for (const present of presents) drawPresent(present);
  for (const bird of birds) drawBird(bird);
  drawSleigh(x, y);
  drawScoring();
  drawLife();
  if (life === 0) drawGameOver();
}

resetGame();
renderHighScores(savedHighScores);
requestAnimationFrame(frame);
