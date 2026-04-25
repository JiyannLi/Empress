const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const bgm = document.getElementById("bgm");
const control = document.getElementById("musicControl");

let w, h;
let treeParticles = [];
let snowParticles = [];
let groundParticles = [];
let heartParticles = [];
let angle = 0;

function resize() {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
}

resize();
window.addEventListener("resize", resize);

control.addEventListener("click", () => {
  bgm.play();
  control.style.display = "none";
});

function project(x, y, z) {
  const depth = 900;

  // 防止粒子跑到相机后方导致 scale 异常
  z = Math.max(z, -depth + 50);

  const scale = depth / (depth + z);

  return {
    x: w / 2 + x * scale,
    y: h * 0.58 + y * scale,
    scale: Math.max(0.15, Math.min(scale, 3))
  };
}

function rotateY(x, z, a) {
  return {
    x: x * Math.cos(a) - z * Math.sin(a),
    z: x * Math.sin(a) + z * Math.cos(a)
  };
}

function drawGlowPoint(x, y, size, alpha) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(size)) return;
  if (size <= 0 || alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = Math.min(alpha, 1);
  ctx.fillStyle = "#ffd7e6";
  ctx.shadowColor = "#ffb6d5";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(x, y, Math.min(size, 8), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* 圣诞树粒子：螺旋上升形成树 */
class TreeParticle {
  constructor(i, total) {
    const t = i / total;

    this.height = -t * h * 0.58;
    this.radius = (1 - t) * w * 0.21 + 8;
    this.baseAngle = t * Math.PI * 16 + Math.random() * 0.8;

    this.yOffset = (Math.random() - 0.5) * 22;
    this.rOffset = (Math.random() - 0.5) * 36;

    this.size = Math.random() * 2.2 + 0.8;
    this.alpha = Math.random() * 0.5 + 0.45;
    this.twinkle = Math.random() * Math.PI * 2;
  }

  draw() {
    const a = this.baseAngle + angle * 1.2;
    const r = this.radius + this.rOffset;

    let x = Math.cos(a) * r;
    let z = Math.sin(a) * r;
    let y = this.height + this.yOffset;

    const rotated = rotateY(x, z, angle * 0.55);
    const p = project(rotated.x, y, rotated.z);

    const flicker = 0.65 + Math.sin(this.twinkle + angle * 6) * 0.25;
    drawGlowPoint(p.x, p.y, this.size * p.scale, this.alpha * flicker);
  }
}

/* 底部一圈圈起伏的粒子山 */
class GroundParticle {
  constructor() {
    this.ring = Math.random();
    this.theta = Math.random() * Math.PI * 2;

    this.radius = w * (0.14 + this.ring * 0.46);
    this.wave = Math.random() * Math.PI * 2;
    this.size = Math.random() * 1.7 + 0.6;
    this.alpha = Math.random() * 0.45 + 0.25;
  }

  draw() {
    const a = this.theta + angle * (0.25 + this.ring * 0.22);

    const x = Math.cos(a) * this.radius;
    const z = Math.sin(a) * this.radius * 0.68;

    const hill =
      Math.sin(a * 3 + angle * 2 + this.wave) * 18 +
      Math.sin(a * 7 + angle * 1.4) * 7;

    const y = h * 0.13 + hill;

    const rotated = rotateY(x, z, angle * 0.38);
    const p = project(rotated.x, y, rotated.z + 180);

    drawGlowPoint(p.x, p.y, this.size * p.scale, this.alpha);
  }
}

/* 满屏雪花/星尘，有空间纵深 */
class SnowParticle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = (Math.random() - 0.5) * w * 1.8;
    this.y = (Math.random() - 0.5) * h * 1.2;
    this.z = Math.random() * 900 - 100;

    this.size = Math.random() * 2.8 + 0.4;
    this.speed = Math.random() * 0.6 + 0.15;
    this.alpha = Math.random() * 0.55 + 0.2;
    this.theta = Math.random() * Math.PI * 2;
  }

  update() {
    this.y += this.speed;
    this.theta += 0.003;

    const swirl = rotateY(this.x, this.z, 0.0025);
    this.x = swirl.x;
    this.z = swirl.z;

    if (this.y > h * 0.72) {
      this.reset();
      this.y = -h * 0.58;
    }
  }

  draw() {
    const p = project(this.x, this.y - h * 0.45, this.z);
    drawGlowPoint(p.x, p.y, this.size * p.scale, this.alpha * p.scale);
  }
}

/* 顶部粒子爱心 */
class HeartParticle {
  constructor(i, total) {
    const t = (i / total) * Math.PI * 2;

    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);

    this.x = hx * 4.2 + (Math.random() - 0.5) * 4;
    this.y = -h * 0.46 - hy * 4.2 + (Math.random() - 0.5) * 4;
    this.z = (Math.random() - 0.5) * 30;
    this.size = Math.random() * 1.7 + 0.8;
    this.alpha = Math.random() * 0.55 + 0.45;
  }

  draw() {
    const rotated = rotateY(this.x, this.z, angle * 0.7);
    const p = project(rotated.x, this.y, rotated.z);

    drawGlowPoint(p.x, p.y, this.size * p.scale, this.alpha);
  }
}

function init() {
  treeParticles = [];
  groundParticles = [];
  snowParticles = [];
  heartParticles = [];

  for (let i = 0; i < 1900; i++) {
    treeParticles.push(new TreeParticle(i, 1700));
  }

  for (let i = 0; i < 1800; i++) {
    groundParticles.push(new GroundParticle());
  }

  for (let i = 0; i < 1600; i++) {
    snowParticles.push(new SnowParticle());
  }

  for (let i = 0; i < 420; i++) {
  heartParticles.push(new HeartParticle(i, 420));
}
}

function drawBackground() {
  const g = ctx.createRadialGradient(w / 2, h * 0.48, 10, w / 2, h * 0.5, w * 0.65);
  g.addColorStop(0, "rgba(255, 170, 210, 0.12)");
  g.addColorStop(0.35, "rgba(255, 110, 180, 0.05)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function animate() {
  angle += 0.006;

  drawBackground();

  snowParticles.forEach(p => {
    p.update();
    p.draw();
  });

  groundParticles.forEach(p => p.draw());
  treeParticles.forEach(p => p.draw());
  heartParticles.forEach(p => p.draw());

  requestAnimationFrame(animate);
}

init();
animate();