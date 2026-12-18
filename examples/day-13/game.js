const canvas = document.querySelector('#game');
const restartButton = document.querySelector('#restart');
const highScoresList = document.querySelector('#high-scores');

const sleighWidth = 60;
const sleighHeight = 40;
const sleighSpeed = 240; // Canvas pixels per second.
const maxLife = 3;
const presentSize = 14;
const presentFallSpeed = 200; // Canvas pixels per second.
const birdWidth = 34;
const birdSpeed = 200; // Canvas pixels per second.
const birdInterval = 4; // Seconds of active play between arrivals.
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

let gameWorld;

let lastTime;
let manuallyPaused;
let windowFocused = document.hasFocus();
const movementKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
const pressedKeys = new Set();

const highScores = createHighScores(highScoresList);
const drawGameWorld = createRenderer(canvas, { skyWidth, chimneyWidth, presentSize, birdWidth, maxLife });

function canPlay() {
  return gameWorld.life > 0 && !manuallyPaused && windowFocused && !document.hidden;
}

function resetInputAndClock() {
  pressedKeys.clear();
  lastTime = undefined;
}

function resetGame() {
  gameWorld = {
    sleigh: {
      x: (canvas.width - sleighWidth) / 2,
      y: (canvas.height - sleighHeight) / 2,
    },
    skyOffset: 0,
    rooftopOffset: 0,
    score: 0,
    life: maxLife,
    birdSpawnIn: birdInterval,
    presents: new Set(),
    birds: new Set(),
    deliveryLabels: new Set(),
  };
  manuallyPaused = false;
  resetInputAndClock();
}

function restartGame() {
  highScores.record(gameWorld.score);
  resetGame();
  canvas.focus();
}

function togglePause() {
  if (gameWorld.life === 0) return;
  manuallyPaused = !manuallyPaused;
  resetInputAndClock();
}

function dropPresent() {
  if (!canPlay()) return;
  const { sleigh, presents } = gameWorld;
  presents.add({
    x: sleigh.x + (sleighWidth - presentSize) / 2,
    y: sleigh.y + sleighHeight,
  });
}

function handleKeyDown(event) {
  const key = event.key.toLowerCase();
  if ((key === 'p' || key === 'r') && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    if (event.repeat) return;
    if (key === 'r') {
      restartGame();
    } else {
      togglePause();
    }
    return;
  }
  if (event.key === ' ') {
    if (event.target === restartButton) return;
    event.preventDefault();
    if (!event.repeat) dropPresent();
    return;
  }
  if (!movementKeys.has(event.key)) return;
  event.preventDefault();
  if (!event.repeat && canPlay()) pressedKeys.add(event.key);
}

function* scrollingRooftops(rooftopOffset) {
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

function updateBirds(world, elapsed) {
  for (const bird of world.birds) {
    bird.x -= birdSpeed * elapsed;
    bird.age += elapsed;
    if (bird.x + birdWidth <= 0) world.birds.delete(bird);
  }

  world.birdSpawnIn -= elapsed;
  if (world.birdSpawnIn <= 0) {
    const age = -world.birdSpawnIn;
    const minY = 52;
    const maxY = canvas.height * 2 / 3;
    world.birds.add({
      x: canvas.width - birdSpeed * age,
      y: minY + Math.random() * (maxY - minY),
      age,
    });
    world.birdSpawnIn += birdInterval;
  }
}

function hitsSleigh(bird, sleigh) {
  // Use the bird's body so the flapping wings don't change its collision bounds.
  const birdTop = bird.y - 8;
  const birdBottom = bird.y + 7;
  return bird.x < sleigh.x + sleighWidth && bird.x + birdWidth > sleigh.x &&
    birdTop < sleigh.y + sleighHeight && birdBottom > sleigh.y;
}

function checkBirdHits(world) {
  for (const bird of world.birds) {
    if (!hitsSleigh(bird, world.sleigh)) continue;
    world.birds.delete(bird);
    world.life--;
    if (world.life === 0) return;
  }
}

function moveSleigh(sleigh, pressedKeys, elapsed) {
  const horizontal = Number(pressedKeys.has('ArrowRight')) - Number(pressedKeys.has('ArrowLeft'));
  const vertical = Number(pressedKeys.has('ArrowDown')) - Number(pressedKeys.has('ArrowUp'));
  sleigh.x = Math.max(0, Math.min(canvas.width - sleighWidth, sleigh.x + horizontal * sleighSpeed * elapsed));
  sleigh.y = Math.max(0, Math.min(canvas.height - sleighHeight, sleigh.y + vertical * sleighSpeed * elapsed));
}

function updateDeliveryLabels(deliveryLabels, elapsed) {
  for (const label of deliveryLabels) {
    label.x -= rooftopSpeed * elapsed;
    label.remaining -= elapsed;
    if (label.remaining <= 0) deliveryLabels.delete(label);
  }
}

function updatePresents(world, chimneys, elapsed) {
  for (const present of world.presents) {
    const chimney = chimneys.find((chimney) => hitsChimney(present, chimney, elapsed));
    if (chimney) {
      world.presents.delete(present);
      world.score++;
      world.deliveryLabels.add({
        x: (chimney.left + chimney.right) / 2,
        y: chimney.top - 6,
        remaining: deliveryLabelDuration,
      });
    } else {
      present.y += presentFallSpeed * elapsed;
      if (present.y >= canvas.height) world.presents.delete(present);
    }
  }
}

function updateGameWorld(world, pressedKeys, elapsed) {
  moveSleigh(world.sleigh, pressedKeys, elapsed);

  world.skyOffset = (world.skyOffset + skySpeed * elapsed) % skyWidth;
  world.rooftopOffset = (world.rooftopOffset + rooftopSpeed * elapsed) % rooftopWidth;
  const roofPositions = [...scrollingRooftops(world.rooftopOffset)];
  const chimneys = roofPositions.map((roof) => roof.chimney).filter(Boolean);

  updateDeliveryLabels(world.deliveryLabels, elapsed);
  updatePresents(world, chimneys, elapsed);
  updateBirds(world, elapsed);
  checkBirdHits(world);
  return roofPositions;
}

function frame(time) {
  requestAnimationFrame(frame);
  if (!canPlay()) return;

  // Limit a long frame so the animation doesn't jump.
  const elapsed = Math.min((time - (lastTime ?? time)) / 1000, 0.05);
  lastTime = time;

  const roofPositions = updateGameWorld(gameWorld, pressedKeys, elapsed);
  if (gameWorld.life === 0) resetInputAndClock();
  drawGameWorld(gameWorld, roofPositions);
}

resetGame();

restartButton.addEventListener('click', restartGame);
window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', (event) => pressedKeys.delete(event.key));
window.addEventListener('blur', () => {
  windowFocused = false;
  resetInputAndClock();
});
window.addEventListener('focus', () => { windowFocused = true; });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) resetInputAndClock();
});

requestAnimationFrame(frame);
