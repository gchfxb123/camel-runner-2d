/* =========================
   基础设置
========================= */
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

/* =========================
   游戏变量
========================= */
let groundY;
let speed = 6;
let gravity = 0.8;
let score = 0;
let frame = 0;

/* =========================
   玩家（骆驼）
========================= */
const camel = {
  x: 150,
  y: 0,
  w: 90,
  h: 60,
  vy: 0,
  jumping: false,
  frame: 0
};

/* =========================
   障碍
========================= */
const obstacles = [];

/* =========================
   初始化
========================= */
function init() {
  groundY = canvas.height * 0.75;
  camel.y = groundY - camel.h;
}
init();

/* =========================
   输入（点击 / 触摸 跳）
========================= */
function jump() {
  if (!camel.jumping) {
    camel.vy = -16;
    camel.jumping = true;
  }
}

window.addEventListener("touchstart", jump);
window.addEventListener("mousedown", jump);

/* =========================
   生成障碍
========================= */
function spawnObstacle() {
  obstacles.push({
    x: canvas.width + Math.random() * 200,
    w: 40 + Math.random() * 20,
    h: 50 + Math.random() * 30
  });
}

/* =========================
   更新逻辑
========================= */
function update() {
  frame++;
  score += 0.1;

  // 难度递增
  if (frame % 600 === 0) speed += 0.5;

  // 骆驼物理
  camel.vy += gravity;
  camel.y += camel.vy;

  if (camel.y >= groundY - camel.h) {
    camel.y = groundY - camel.h;
    camel.vy = 0;
    camel.jumping = false;
  }

  // 动画帧
  camel.frame = (camel.frame + 0.2) % 4;

  // 障碍生成
  if (frame % 90 === 0) spawnObstacle();

  // 移动障碍
  for (let i = obstacles.length - 1; i >= 0; i--) {
    obstacles[i].x -= speed;
    if (obstacles[i].x + obstacles[i].w < 0) {
      obstacles.splice(i, 1);
    }
  }

  // 碰撞
  obstacles.forEach(o => {
    if (
      camel.x < o.x + o.w &&
      camel.x + camel.w > o.x &&
      camel.y < groundY &&
      camel.y + camel.h > groundY - o.h
    ) {
      location.reload(); // 失败直接重来
    }
  });
}

/* =========================
   绘制背景
========================= */
function drawBackground() {
  // 天空
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, "#87ceeb");
  sky.addColorStop(1, "#cceeff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, groundY);

  // 太阳
  ctx.fillStyle = "#f4c430";
  ctx.beginPath();
  ctx.arc(canvas.width - 120, 100, 50, 0, Math.PI * 2);
  ctx.fill();

  // 沙漠
  ctx.fillStyle = "#c2a46d";
  ctx.fillRect(0, groundY, canvas.width, canvas.height);
}

/* =========================
   绘制骆驼（动画）
========================= */
function drawCamel() {
  ctx.fillStyle = "#8b6b3e";

  // 身体
  ctx.fillRect(camel.x, camel.y + 20, 70, 30);

  // 驼峰
  ctx.beginPath();
  ctx.arc(camel.x + 25, camel.y + 20, 15, Math.PI, 0);
  ctx.fill();

  // 头
  ctx.fillRect(camel.x + 60, camel.y + 10, 20, 20);

  // 腿动画
  const legOffset = Math.sin(camel.frame) * 6;
  ctx.fillRect(camel.x + 10, camel.y + 50, 10, 20 + legOffset);
  ctx.fillRect(camel.x + 40, camel.y + 50, 10, 20 - legOffset);
}

/* =========================
   绘制障碍
========================= */
function drawObstacles() {
  ctx.fillStyle = "#2f4f2f";
  obstacles.forEach(o => {
    ctx.fillRect(o.x, groundY - o.h, o.w, o.h);
  });
}

/* =========================
   UI
========================= */
function drawUI() {
  ctx.fillStyle = "#fff";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + Math.floor(score), 20, 30);
}

/* =========================
   主循环（无暂停）
========================= */
function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  update();
  drawCamel();
  drawObstacles();
  drawUI();
  requestAnimationFrame(loop);
}

loop();
