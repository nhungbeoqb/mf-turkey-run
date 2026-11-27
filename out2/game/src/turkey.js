// turkey.js — Pip the turkey: movement, feather-dash, lives, and her own drawing.
export class Turkey {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.r = 20;
    this.speed = 235; // px per second, a touch faster than the farmer
    this.lives = 3;
    this.invuln = 0; // seconds of post-hit shimmer
    this.dashCd = 0;
    this.dashTime = 0;
    this.dashDir = { x: 1, y: 0 };
    this.facing = 1; // 1 right, -1 left
    this.wobble = 0; // walk-cycle phase
    this.moving = false;
    this.distance = 0; // metres run this stage
    this.feathers = 3; // feather-dash charges, refilled each stage
  }

  reset(x, y) {
    this.x = x; this.y = y;
    this.invuln = 0; this.dashCd = 0; this.dashTime = 0;
    this.feathers = 3;
  }

  tryDash(dir) {
    if (this.dashCd > 0 || this.feathers <= 0 || this.dashTime > 0) return false;
    if (dir.x === 0 && dir.y === 0) dir = { x: this.facing, y: 0 };
    const len = Math.hypot(dir.x, dir.y) || 1;
    this.dashDir = { x: dir.x / len, y: dir.y / len };
    this.dashTime = 0.22;
    this.dashCd = 0.9;
    this.feathers--;
    return true;
  }

  update(dt, move, bounds, walls) {
    this.invuln = Math.max(0, this.invuln - dt);
    this.dashCd = Math.max(0, this.dashCd - dt);
    let vx = 0, vy = 0;
    if (this.dashTime > 0) {
      this.dashTime -= dt;
      vx = this.dashDir.x * 620;
      vy = this.dashDir.y * 620;
    } else if (move.x !== 0 || move.y !== 0) {
      vx = move.x * this.speed;
      vy = move.y * this.speed;
      if (move.x !== 0) this.facing = move.x > 0 ? 1 : -1;
    }
    this.moving = vx !== 0 || vy !== 0;
    if (this.moving) this.wobble += dt * 11;
    const nx = this.x + vx * dt;
    const ny = this.y + vy * dt;
    const step = this.tryMove(nx, ny, bounds, walls);
    this.distance += Math.hypot(step.dx, step.dy) / 40; // ~40 px = 1 metre
  }

  // Axis-separated movement so Pip slides along walls instead of sticking.
  tryMove(nx, ny, bounds, walls) {
    let dx = 0, dy = 0;
    if (!this.hitsWall(nx, this.y, bounds, walls)) { dx = nx - this.x; this.x = nx; }
    if (!this.hitsWall(this.x, ny, bounds, walls)) { dy = ny - this.y; this.y = ny; }
    return { dx, dy };
  }

  hitsWall(x, y, bounds, walls) {
    if (x - this.r < bounds.x || x + this.r > bounds.x + bounds.w) return true;
    if (y - this.r < bounds.y || y + this.r > bounds.y + bounds.h) return true;
    for (const w of walls) {
      if (x + this.r > w.x && x - this.r < w.x + w.w && y + this.r > w.y && y - this.r < w.y + w.h) return true;
    }
    return false;
  }

  hurt() {
    if (this.invuln > 0) return false;
    this.lives--;
    this.invuln = 2;
    return true;
  }

  // Draw Pip: plump brown body, fanned tail, red wattle, bright beak. Big and readable.
  draw(ctx) {
    const bob = this.moving ? Math.sin(this.wobble) * 2 : 0;
    const blink = this.invuln > 0 && Math.floor(this.invuln * 12) % 2 === 0;
    ctx.save();
    ctx.translate(this.x, this.y + bob);
    if (blink) ctx.globalAlpha = 0.35;
    // Tail fan
    ctx.fillStyle = '#b5651d';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.38);
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8b4513';
      ctx.beginPath();
      ctx.ellipse(0, -34, 4, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#b5651d';
    }
    // Body
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a0662c';
    ctx.beginPath();
    ctx.ellipse(0, 3, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing
    ctx.fillStyle = '#5d3413';
    ctx.beginPath();
    ctx.ellipse(-this.facing * 8, 2, 11, 8, -this.facing * 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.arc(this.facing * 14, -16, 11, 0, Math.PI * 2);
    ctx.fill();
    // Wattle + snood
    ctx.fillStyle = '#d92038';
    ctx.beginPath();
    ctx.ellipse(this.facing * 18, -8, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Beak
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(this.facing * 22, -18);
    ctx.lineTo(this.facing * 34, -14);
    ctx.lineTo(this.facing * 22, -10);
    ctx.closePath();
    ctx.fill();
    // Eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.facing * 16, -19, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(this.facing * 17, -19, 2, 0, Math.PI * 2);
    ctx.fill();
    // Feet
    ctx.strokeStyle = '#ff8c00';
    ctx.lineWidth = 3;
    const step = this.moving ? Math.sin(this.wobble) * 5 : 0;
    ctx.beginPath();
    ctx.moveTo(-6, 16); ctx.lineTo(-6 + step, 24);
    ctx.moveTo(6, 16); ctx.lineTo(6 - step, 24);
    ctx.stroke();
    ctx.restore();
  }
}
