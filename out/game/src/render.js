// render.js — draws the world itself: bright autumn ground, fences, hay, tiles.
// Everything here is drawn from code, no images.
export function drawBackground(ctx, stage, bounds) {
  ctx.fillStyle = stage.sky;
  ctx.fillRect(0, 0, 960, 600);
  // Ground
  ctx.fillStyle = stage.ground;
  ctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
  // Checkerboard ground texture, bright and readable
  ctx.fillStyle = stage.groundDark;
  const cell = 46;
  for (let y = bounds.y; y < bounds.y + bounds.h; y += cell) {
    for (let x = bounds.x; x < bounds.x + bounds.w; x += cell) {
      if (((x - bounds.x) / cell + (y - bounds.y) / cell) % 2 === 0) {
        ctx.fillRect(x, y, cell, cell);
      }
    }
  }
  // Playfield border
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 5;
  ctx.strokeRect(bounds.x, bounds.y, bounds.w, bounds.h);
}

export function drawWalls(ctx, walls, stage) {
  for (const w of walls) {
    if (stage.id === 3) {
      // Kitchen counters: cream tile with a red stripe
      ctx.fillStyle = '#fff8e7';
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(w.x, w.y + w.h / 2 - 3, w.w, 6);
      ctx.strokeStyle = '#7a4a21';
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    } else if (stage.id === 2) {
      // Hay bales: golden blocks with straw lines
      ctx.fillStyle = '#e8b64c';
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeStyle = '#a67c00';
      ctx.lineWidth = 2;
      for (let i = 0; i < Math.max(w.w, w.h); i += 14) {
        ctx.beginPath();
        if (w.w > w.h) { ctx.moveTo(w.x + i, w.y); ctx.lineTo(w.x + i, w.y + w.h); }
        else { ctx.moveTo(w.x, w.y + i); ctx.lineTo(w.x + w.w, w.y + i); }
        ctx.stroke();
      }
      ctx.strokeStyle = '#8b5a2b';
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    } else {
      // Farmyard fences: wooden rails
      ctx.fillStyle = '#a0662c';
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(w.x, w.y + w.h / 2 - 2, w.w, 4);
      ctx.fillStyle = '#5d3413';
      const posts = Math.floor(Math.max(w.w, w.h) / 60) + 1;
      for (let i = 0; i < posts; i++) {
        if (w.w > w.h) ctx.fillRect(w.x + (i * w.w) / posts, w.y - 6, 10, w.h + 12);
        else ctx.fillRect(w.x - 6, w.y + (i * w.h) / posts, w.w + 12, 10);
      }
    }
  }
}

export function drawCorn(ctx, corn, t) {
  const bob = Math.sin(t * 4) * 3;
  ctx.save();
  ctx.translate(corn.x, corn.y + bob);
  ctx.fillStyle = '#f7d774';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(i * 6 - 1, -12, 2, 24);
  }
  ctx.fillStyle = '#27ae60';
  ctx.beginPath();
  ctx.moveTo(-8, 8); ctx.lineTo(-14, 20); ctx.lineTo(-2, 14); ctx.closePath();
  ctx.moveTo(8, 8); ctx.lineTo(14, 20); ctx.lineTo(2, 14); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawExit(ctx, exit, label, t, open) {
  const pulse = 1 + Math.sin(t * 5) * 0.08;
  ctx.save();
  ctx.translate(exit.x, exit.y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = open ? '#27ae60' : '#95a5a6';
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = open ? '#27ae60' : '#7f8c8d';
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('➜', 0, 1);
  ctx.restore();
  // Label above the gate, kept inside the canvas
  ctx.fillStyle = '#2b1a12';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, Math.min(exit.x, 855), exit.y - 48);
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife) * 0.7;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1 + (1 - p.life / p.maxLife)), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
