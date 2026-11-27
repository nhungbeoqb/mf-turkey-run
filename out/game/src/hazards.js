// hazards.js — the dangers that are not the farmer: rolling pumpkins, pitchforks
// stuck in hay, the kitchen oven's hot floor and the runaway carving knife.
export class Pumpkin {
  constructor(x, y, vx, vy, bounds) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy; this.r = 16;
    this.bounds = bounds;
    this.spin = 0;
  }
  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.spin += dt * 6;
    if (this.x < this.bounds.x + this.r || this.x > this.bounds.x + this.bounds.w - this.r) this.vx *= -1;
    if (this.y < this.bounds.y + this.r || this.y > this.bounds.y + this.bounds.h - this.r) this.vy *= -1;
    this.x = Math.max(this.bounds.x + this.r, Math.min(this.bounds.x + this.bounds.w - this.r, this.x));
    this.y = Math.max(this.bounds.y + this.r, Math.min(this.bounds.y + this.bounds.h - this.r, this.y));
  }
  hits(turkey) { return Math.hypot(this.x - turkey.x, this.y - turkey.y) < this.r + turkey.r - 6; }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(Math.sin(this.spin) * 0.15);
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d35400';
    ctx.beginPath();
    ctx.ellipse(-6, 0, 6, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(6, 0, 6, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(-2, -18, 4, 8);
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.moveTo(-8, -4); ctx.lineTo(-4, -4); ctx.lineTo(-6, 0); ctx.closePath();
    ctx.moveTo(8, -4); ctx.lineTo(4, -4); ctx.lineTo(6, 0); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 6); ctx.quadraticCurveTo(0, 10, 6, 6);
    ctx.stroke();
    ctx.restore();
  }
}

export class Pitchfork {
  constructor(x, y) { this.x = x; this.y = y; this.r = 14; }
  hits(turkey) { return Math.hypot(this.x - turkey.x, this.y - turkey.y) < this.r + turkey.r - 6; }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.strokeStyle = '#8b6f47';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -8); ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -8); ctx.lineTo(-8, -20);
    ctx.moveTo(0, -8); ctx.lineTo(0, -22);
    ctx.moveTo(8, -8); ctx.lineTo(8, -20);
    ctx.moveTo(-10, -8); ctx.lineTo(10, -8);
    ctx.stroke();
    ctx.fillStyle = '#f4d03f';
    ctx.beginPath(); ctx.ellipse(0, 12, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export class Oven {
  // A hot zone: the oven door glows, the floor in front of it burns.
  constructor(x, y, w, h) { this.x = x; this.y = y; this.w = w; this.h = h; this.flicker = 0; }
  update(dt) { this.flicker += dt * 8; }
  hits(turkey) {
    return turkey.x + turkey.r > this.x && turkey.x - turkey.r < this.x + this.w &&
      turkey.y + turkey.r > this.y && turkey.y - turkey.r < this.y + this.h;
  }
  draw(ctx) {
    const glow = 0.55 + Math.sin(this.flicker) * 0.2;
    ctx.save();
    ctx.fillStyle = `rgba(231, 76, 60, ${glow * 0.35})`;
    ctx.fillRect(this.x - 6, this.y - 6, this.w + 12, this.h + 12);
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = '#ff6b35';
    ctx.fillRect(this.x + 8, this.y + 8, this.w - 16, this.h - 16);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(this.x + 14, this.y + 14, this.w - 28, 10);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', this.x + this.w / 2, this.y + this.h + 16);
    ctx.restore();
  }
}

export class CarvingKnife {
  // Patrols a straight line back and forth, blade first. Dodge the glint.
  // Drawn BIG with a dashed patrol path so the danger reads at a glance.
  constructor(x1, y1, x2, y2, speed) {
    this.x1 = x1; this.y1 = y1; this.x2 = x2; this.y2 = y2;
    this.t = 0; this.dir = 1; this.speed = speed;
    this.x = x1; this.y = y1; this.r = 22;
  }
  update(dt) {
    const len = Math.hypot(this.x2 - this.x1, this.y2 - this.y1);
    this.t += (this.dir * this.speed * dt) / len;
    if (this.t >= 1) { this.t = 1; this.dir = -1; }
    if (this.t <= 0) { this.t = 0; this.dir = 1; }
    this.x = this.x1 + (this.x2 - this.x1) * this.t;
    this.y = this.y1 + (this.y2 - this.y1) * this.t;
  }
  hits(turkey) { return Math.hypot(this.x - turkey.x, this.y - turkey.y) < this.r + turkey.r - 6; }
  draw(ctx) {
    const ang = Math.atan2((this.y2 - this.y1) * this.dir, (this.x2 - this.x1) * this.dir);
    // Patrol path
    ctx.save();
    ctx.strokeStyle = 'rgba(231, 76, 60, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 10]);
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    ctx.stroke();
    ctx.restore();
    // The knife itself: long steel blade, dark handle, white glint
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(ang);
    ctx.fillStyle = '#dfe6e9';
    ctx.beginPath();
    ctx.moveTo(52, -9); ctx.lineTo(-30, -9); ctx.lineTo(-44, 0); ctx.lineTo(-30, 9); ctx.lineTo(52, 9);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7f8c8d';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.fillRect(20, -6, 26, 3);
    ctx.fillStyle = '#5d3413';
    ctx.fillRect(-72, -8, 28, 16);
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(-72, -2, 28, 4);
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath(); ctx.arc(-72, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
