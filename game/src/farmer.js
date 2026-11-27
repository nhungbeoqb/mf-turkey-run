// farmer.js — Farmer Huck: chases, searches and corners. He is slower than Pip
// but never gives up, and he learns where the exit is.
export class Farmer {
  constructor(x, y, speed) {
    this.x = x; this.y = y;
    this.r = 22;
    this.baseSpeed = speed;
    this.state = 'patrol'; // patrol | chase | search | corner
    this.lastSeen = { x, y };
    this.searchTimer = 0;
    this.patrolTarget = { x, y };
    this.patrolWait = 0;
    this.wobble = 0;
    this.facing = 1;
    this.spottedFlash = 0; // seconds the "!" stays up after spotting Pip
  }

  reset(x, y, speed) {
    this.x = x; this.y = y;
    this.baseSpeed = speed;
    this.state = 'patrol';
    this.lastSeen = { x, y };
    this.searchTimer = 0;
    this.spottedFlash = 0;
  }

  canSee(turkey, walls, sight) {
    const dx = turkey.x - this.x, dy = turkey.y - this.y;
    const d = Math.hypot(dx, dy);
    if (d > sight) return false;
    // Line of sight: a wall between them blocks the view.
    for (const w of walls) {
      if (this.segmentHitsRect(this.x, this.y, turkey.x, turkey.y, w)) return false;
    }
    return true;
  }

  segmentHitsRect(x1, y1, x2, y2, r) {
    // Sample the segment; cheap and good enough for a handful of walls.
    for (let t = 0; t <= 1; t += 0.05) {
      const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
    }
    return false;
  }

  update(dt, turkey, walls, bounds, exit, sight) {
    this.spottedFlash = Math.max(0, this.spottedFlash - dt);
    const sees = this.canSee(turkey, walls, sight);
    if (sees) {
      if (this.state !== 'chase') this.spottedFlash = 1.2;
      this.state = 'chase';
      this.lastSeen = { x: turkey.x, y: turkey.y };
      this.searchTimer = 0;
    } else if (this.state === 'chase') {
      this.state = 'search';
      this.searchTimer = 3.5;
    }

    let target = null;
    let speed = this.baseSpeed;
    if (this.state === 'chase') {
      // Corner: if Pip is close to the exit, Huck runs to cut her off instead
      // of trailing behind her.
      const dExit = Math.hypot(turkey.x - exit.x, turkey.y - exit.y);
      if (dExit < 170) {
        this.state = 'corner';
        target = { x: exit.x, y: exit.y - 30 };
      } else {
        target = { x: turkey.x, y: turkey.y };
        speed = this.baseSpeed * 1.12;
      }
    } else if (this.state === 'corner') {
      target = { x: exit.x, y: exit.y - 30 };
      if (Math.hypot(this.x - exit.x, this.y - (exit.y - 30)) < 26) this.state = 'search';
      if (sees) this.state = 'chase';
    } else if (this.state === 'search') {
      this.searchTimer -= dt;
      target = this.lastSeen;
      if (Math.hypot(this.x - this.lastSeen.x, this.y - this.lastSeen.y) < 24) {
        // Sniff around the last-seen spot, then give up and patrol.
        this.lastSeen = {
          x: Math.max(bounds.x + 40, Math.min(bounds.x + bounds.w - 40, this.lastSeen.x + (Math.random() - 0.5) * 160)),
          y: Math.max(bounds.y + 40, Math.min(bounds.y + bounds.h - 40, this.lastSeen.y + (Math.random() - 0.5) * 160)),
        };
      }
      if (this.searchTimer <= 0) this.state = 'patrol';
    } else {
      // patrol: amble between random spots in the yard
      this.patrolWait -= dt;
      if (Math.hypot(this.x - this.patrolTarget.x, this.y - this.patrolTarget.y) < 20 || this.patrolWait <= 0) {
        this.patrolTarget = {
          x: bounds.x + 50 + Math.random() * (bounds.w - 100),
          y: bounds.y + 50 + Math.random() * (bounds.h - 100),
        };
        this.patrolWait = 4;
      }
      target = this.patrolTarget;
      speed = this.baseSpeed * 0.55;
    }

    if (target) {
      const dx = target.x - this.x, dy = target.y - this.y;
      const d = Math.hypot(dx, dy);
      if (d > 4) {
        this.x += (dx / d) * speed * dt;
        this.y += (dy / d) * speed * dt;
        if (dx !== 0) this.facing = dx > 0 ? 1 : -1;
        this.wobble += dt * 9;
      }
    }
    // Stay inside the yard and out of walls (simple push-out).
    this.x = Math.max(bounds.x + this.r, Math.min(bounds.x + bounds.w - this.r, this.x));
    this.y = Math.max(bounds.y + this.r, Math.min(bounds.y + bounds.h - this.r, this.y));
    for (const w of walls) {
      if (this.x + this.r > w.x && this.x - this.r < w.x + w.w && this.y + this.r > w.y && this.y - this.r < w.y + w.h) {
        this.x = w.x + w.w / 2 < this.x ? w.x + w.w + this.r : w.x - this.r;
      }
    }
  }

  catches(turkey) {
    return Math.hypot(this.x - turkey.x, this.y - turkey.y) < this.r + turkey.r - 8;
  }

  // Draw Huck: tall, overalls, straw hat, red shirt, angry moustache, pitchfork in hand.
  draw(ctx) {
    const bob = Math.sin(this.wobble) * 2;
    ctx.save();
    ctx.translate(this.x, this.y + bob);
    // Legs
    ctx.fillStyle = '#3b4a6b';
    ctx.fillRect(-11, 8, 9, 18);
    ctx.fillRect(3, 8, 9, 18);
    // Body: red shirt + blue overalls
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(0, -2, 20, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b4a6b';
    ctx.fillRect(-14, -4, 28, 16);
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(-14, -4, 28, 3);
    // Arms
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-18, -8); ctx.lineTo(-26, 6);
    ctx.moveTo(18, -8); ctx.lineTo(26, 6);
    ctx.stroke();
    // Pitchfork in the right hand
    ctx.strokeStyle = '#8b6f47';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, -18); ctx.lineTo(34, 22);
    ctx.stroke();
    ctx.strokeStyle = '#d9d9d9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, -18); ctx.lineTo(24, -30);
    ctx.moveTo(28, -18); ctx.lineTo(28, -31);
    ctx.moveTo(28, -18); ctx.lineTo(32, -30);
    ctx.stroke();
    // Head
    ctx.fillStyle = '#f2c184';
    ctx.beginPath();
    ctx.arc(0, -28, 13, 0, Math.PI * 2);
    ctx.fill();
    // Moustache
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(-10, -24, 20, 4);
    // Eyes (angry)
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-5 + this.facing * 2, -31, 2, 0, Math.PI * 2);
    ctx.arc(5 + this.facing * 2, -31, 2, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat
    ctx.fillStyle = '#e0a92e';
    ctx.beginPath();
    ctx.ellipse(0, -38, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-10, -48, 20, 11);
    ctx.fillStyle = '#a67c00';
    ctx.fillRect(-10, -40, 20, 3);
    // "!" when he spots Pip
    if (this.spottedFlash > 0) {
      ctx.fillStyle = '#e74c3c';
      ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, -58);
    }
    ctx.restore();
  }
}
