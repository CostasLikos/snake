const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const messageEl = document.getElementById('message');

const GRID = 20;
const COLS = canvas.width / GRID;
const ROWS = canvas.height / GRID;

const DIR = { UP: [0,-1], DOWN: [0,1], LEFT: [-1,0], RIGHT: [1,0] };

let snake, dir, next, food, score, best, running, loop;

best = 0;

function init() {
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  dir  = DIR.RIGHT;
  next = DIR.RIGHT;
  score = 0;
  scoreEl.textContent = 0;
  placeFood();
}

function placeFood() {
  let pos;
  do {
    pos = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
  } while (snake.some(s => s.x === pos.x && s.y === pos.y));
  food = pos;
}

function step() {
  dir = next;
  const head = { x: snake[0].x + dir[0], y: snake[0].y + dir[1] };

  // Wall collision
  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) return gameOver();
  // Self collision
  if (snake.some(s => s.x === head.x && s.y === head.y)) return gameOver();

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    if (score > best) { best = score; bestEl.textContent = best; }
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  // Background
  ctx.fillStyle = '#0f0f1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Grid dots
  ctx.fillStyle = '#ffffff08';
  for (let x = 0; x < COLS; x++)
    for (let y = 0; y < ROWS; y++)
      ctx.fillRect(x * GRID + GRID/2 - 1, y * GRID + GRID/2 - 1, 2, 2);

  // Food
  const fx = food.x * GRID + GRID / 2;
  const fy = food.y * GRID + GRID / 2;
  ctx.beginPath();
  ctx.arc(fx, fy, GRID / 2 - 2, 0, Math.PI * 2);
  ctx.fillStyle = '#e94560';
  ctx.fill();

  // Snake
  snake.forEach((seg, i) => {
    const alpha = 1 - (i / snake.length) * 0.5;
    ctx.fillStyle = i === 0 ? '#4ecca3' : `rgba(78,204,163,${alpha})`;
    const pad = i === 0 ? 1 : 2;
    ctx.beginPath();
    ctx.roundRect(seg.x * GRID + pad, seg.y * GRID + pad, GRID - pad*2, GRID - pad*2, 4);
    ctx.fill();
  });
}

function gameOver() {
  clearInterval(loop);
  running = false;
  // Flash effect
  ctx.fillStyle = '#e9456088';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px Segoe UI';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2 - 10);
  ctx.font = '16px Segoe UI';
  ctx.fillText(`Score: ${score}`, canvas.width/2, canvas.height/2 + 20);
  messageEl.textContent = 'Press SPACE or ENTER to restart';
}

function start() {
  if (running) return;
  running = true;
  messageEl.textContent = 'Arrow keys or WASD to move';
  init();
  draw();
  loop = setInterval(step, 120);
}

document.addEventListener('keydown', e => {
  if (!running) {
    if (e.code === 'Space' || e.code === 'Enter') start();
    return;
  }
  switch (e.key) {
    case 'ArrowUp':    case 'w': case 'W': if (dir !== DIR.DOWN)  next = DIR.UP;    break;
    case 'ArrowDown':  case 's': case 'S': if (dir !== DIR.UP)    next = DIR.DOWN;  break;
    case 'ArrowLeft':  case 'a': case 'A': if (dir !== DIR.RIGHT) next = DIR.LEFT;  break;
    case 'ArrowRight': case 'd': case 'D': if (dir !== DIR.LEFT)  next = DIR.RIGHT; break;
  }
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();
});

// Draw initial screen
init();
draw();
ctx.fillStyle = '#0f0f1a99';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#4ecca3';
ctx.font = 'bold 24px Segoe UI';
ctx.textAlign = 'center';
ctx.fillText('PRESS SPACE TO START', canvas.width/2, canvas.height/2);
