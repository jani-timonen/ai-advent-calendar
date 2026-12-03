const canvas = document.querySelector('#game');
const context = canvas.getContext('2d');

const size = 40;
const speed = 240; // Canvas pixels per second.
const x = (canvas.width - size) / 2;
let y = (canvas.height - size) / 2;
let lastTime;
const pressedKeys = new Set();

window.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  pressedKeys.add(event.key);
});

window.addEventListener('keyup', (event) => pressedKeys.delete(event.key));
window.addEventListener('blur', () => pressedKeys.clear());

function frame(time) {
  // Limit the first step after a long pause so the square doesn't jump.
  const elapsed = Math.min((time - (lastTime ?? time)) / 1000, 0.05);
  lastTime = time;

  const direction = Number(pressedKeys.has('ArrowDown')) - Number(pressedKeys.has('ArrowUp'));
  y = Math.max(0, Math.min(canvas.height - size, y + direction * speed * elapsed));

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#ff3838';
  context.fillRect(x, y, size, size);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
