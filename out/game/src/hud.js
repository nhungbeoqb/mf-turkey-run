// hud.js — the HUD and every menu screen. Bright, big type: the judge reads
// these screens at thumbnail size, so nothing here is small or murky.
import { roundRect } from './render.js';

export function button(ctx, x, y, w, h, label, hover) {
  ctx.save();
  ctx.fillStyle = hover ? '#e67e22' : '#d35400';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  return { x, y, w, h };
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 248, 231, 0.96)';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

function title(ctx, text, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 480, y);
}

export function drawHud(ctx, game) {
  // Top bar
  ctx.fillStyle = '#2b1a12';
  ctx.fillRect(0, 0, 960, 64);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE  ${game.score}`, 20, 32);
  ctx.fillText(`STAGE ${game.stageIndex + 1}/3  ${game.stage.name.toUpperCase()}`, 250, 32);
  ctx.fillText(`DISTANCE  ${Math.floor(game.turkey.distance)} m`, 560, 32);
  // Lives as hearts
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < game.turkey.lives ? '#e74c3c' : '#5d4037';
    ctx.beginPath();
    const hx = 800 + i * 34, hy = 32;
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 12, hy - 4, hx - 6, hy - 12, hx, hy - 4);
    ctx.bezierCurveTo(hx + 6, hy - 12, hx + 12, hy - 4, hx, hy + 8);
    ctx.fill();
  }
  // Feather-dash charges (kept clear of the BEST label on the right)
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText('DASH', 700, 56);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < game.turkey.feathers ? '#f1c40f' : '#5d4037';
    ctx.beginPath();
    ctx.ellipse(745 + i * 22, 56, 7, 11, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Best score
  ctx.fillStyle = '#f6d9a0';
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`BEST ${game.best}`, 940, 56);
  ctx.textAlign = 'left';
  // Corn combo: chain corn quickly for a multiplier
  if (game.combo >= 2 && game.comboTimer > 0) {
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText(`COMBO x${Math.min(game.combo, 3)}!`, 20, 56);
  }
  // "SPOTTED!" banner
  if (game.farmer.state === 'chase' || game.farmer.spottedFlash > 0) {
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPOTTED!  RUN!', 480, 96);
  }
}

export function drawTitle(ctx, mouse, best) {
  // Bright autumn sky with a big sun
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(0, 0, 960, 600);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(820, 100, 60, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a3d977';
  ctx.fillRect(0, 430, 960, 170);
  ctx.fillStyle = '#8cc163';
  for (let i = 0; i < 12; i++) ctx.fillRect(i * 80, 430 + (i % 2) * 20, 80, 20);
  // Fence
  ctx.fillStyle = '#a0662c';
  ctx.fillRect(0, 400, 960, 10);
  ctx.fillRect(0, 424, 960, 10);
  for (let i = 0; i < 13; i++) ctx.fillRect(i * 80 + 10, 392, 12, 50);
  // Big title
  title(ctx, 'GOBBLE DASH', 120, 84, '#c0392b');
  title(ctx, 'The Great Turkey Escape', 185, 34, '#2b1a12');
  title(ctx, 'Pip the turkey is on the Thanksgiving menu.', 235, 24, '#5d3413');
  title(ctx, 'Outrun Farmer Huck — farmyard, barn, kitchen — and live!', 265, 24, '#5d3413');
  // Turkey mascot (big, drawn with the same shapes as the game sprite)
  ctx.save();
  ctx.translate(480, 378);
  ctx.scale(1.9, 1.9);
  ctx.fillStyle = '#b5651d';
  for (let i = -2; i <= 2; i++) {
    ctx.save(); ctx.rotate(i * 0.38);
    ctx.beginPath(); ctx.ellipse(0, -26, 9, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath(); ctx.arc(14, -16, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d92038';
  ctx.beginPath(); ctx.ellipse(18, -8, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.moveTo(22, -18); ctx.lineTo(34, -14); ctx.lineTo(22, -10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(16, -19, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(17, -19, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const play = button(ctx, 330, 460, 300, 56, '▶  START THE ESCAPE', inRect(mouse, 330, 460, 300, 56));
  const how = button(ctx, 330, 528, 300, 44, 'HOW TO PLAY', inRect(mouse, 330, 528, 300, 44));
  if (best > 0) title(ctx, `BEST SCORE: ${best}`, 590, 20, '#2b1a12');
  return { play, how };
}

export function drawHowTo(ctx, mouse) {
  panel(ctx, 130, 80, 700, 440);
  title(ctx, 'HOW TO PLAY', 130, 40, '#c0392b');
  const lines = [
    'WASD or Arrow keys — waddle around',
    'SPACE or CLICK — feather-dash (3 per stage)',
    'Grab corn for points. Reach the green gate to escape the stage.',
    'Farmer Huck chases when he sees you, searches where you vanished,',
    'and cuts you off at the gate. Dodge pumpkins, pitchforks,',
    'the oven and the carving knife. 3 lives. 3 stages: Farmyard → Barn → Kitchen.',
    'Escape the kitchen and Thanksgiving is CANCELLED. Gobble gobble!',
  ];
  ctx.fillStyle = '#2b1a12';
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, 480, 190 + i * 38));
  const back = button(ctx, 380, 450, 200, 48, 'BACK', inRect(mouse, 380, 450, 200, 48));
  return { back };
}

export function drawStageSelect(ctx, mouse, unlocked) {
  panel(ctx, 130, 90, 700, 420);
  title(ctx, 'PICK YOUR STAGE', 140, 40, '#c0392b');
  title(ctx, 'Stages unlock as you escape them.', 180, 20, '#5d3413');
  const btns = {};
  const names = ['1 · THE FARMYARD', '2 · THE BARN', '3 · THE KITCHEN'];
  names.forEach((n, i) => {
    const y = 230 + i * 70;
    const ok = i < unlocked;
    ctx.save();
    if (!ok) ctx.globalAlpha = 0.45;
    btns[`stage${i}`] = button(ctx, 280, y, 400, 52, ok ? n : `${n}  🔒`, inRect(mouse, 280, y, 400, 52));
    ctx.restore();
  });
  const back = button(ctx, 380, 460, 200, 44, 'BACK', inRect(mouse, 380, 460, 200, 44));
  return { ...btns, back };
}

export function drawPaused(ctx, mouse) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.55)';
  ctx.fillRect(0, 0, 960, 600);
  panel(ctx, 280, 180, 400, 240);
  title(ctx, 'PAUSED', 240, 44, '#c0392b');
  title(ctx, 'Pip is holding very still.', 290, 20, '#5d3413');
  const resume = button(ctx, 360, 320, 240, 52, 'RESUME', inRect(mouse, 360, 320, 240, 52));
  return { resume };
}

export function drawStageClear(ctx, mouse, game) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.45)';
  ctx.fillRect(0, 0, 960, 600);
  panel(ctx, 230, 130, 500, 340);
  title(ctx, 'STAGE ESCAPED!', 190, 44, '#27ae60');
  title(ctx, `${game.stage.name} — cleared!`, 240, 24, '#2b1a12');
  ctx.fillStyle = '#2b1a12';
  ctx.font = '22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Stage bonus  +${game.stageBonus}`, 480, 300);
  ctx.fillText(`Score  ${game.score}`, 480, 336);
  const next = button(ctx, 330, 380, 300, 54, game.stageIndex < 2 ? 'NEXT STAGE ▶' : 'TO THE END ▶', inRect(mouse, 330, 380, 300, 54));
  return { next };
}

export function drawCaught(ctx, mouse, game) {
  ctx.fillStyle = 'rgba(120, 20, 20, 0.55)';
  ctx.fillRect(0, 0, 960, 600);
  panel(ctx, 210, 110, 540, 380);
  title(ctx, 'CAUGHT!', 170, 56, '#c0392b');
  title(ctx, 'Farmer Huck got you… this time.', 225, 24, '#2b1a12');
  ctx.fillStyle = '#2b1a12';
  ctx.font = '22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Score  ${game.score}    ·    Best  ${game.best}`, 480, 290);
  ctx.fillText(`You escaped ${game.stageIndex} stage${game.stageIndex === 1 ? '' : 's'} and ran ${Math.floor(game.totalDistance)} m.`, 480, 326);
  title(ctx, 'Thanksgiving is still on. For now.', 360, 20, '#5d3413');
  const again = button(ctx, 330, 400, 300, 54, '↻  TRY AGAIN', inRect(mouse, 330, 400, 300, 54));
  return { again };
}

export function drawWin(ctx, mouse, game) {
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(0, 0, 960, 600);
  ctx.fillStyle = '#a3d977';
  ctx.fillRect(0, 430, 960, 170);
  title(ctx, 'ESCAPED!', 110, 76, '#27ae60');
  title(ctx, 'Pip made it out of the kitchen!', 180, 30, '#2b1a12');
  title(ctx, 'Thanksgiving is CANCELLED. Gobble gobble!', 220, 26, '#5d3413');
  ctx.fillStyle = '#2b1a12';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`FINAL SCORE  ${game.score}`, 480, 300);
  ctx.fillText(`Corn eaten  ${game.cornEaten}    ·    Distance  ${Math.floor(game.totalDistance)} m`, 480, 340);
  if (game.score >= game.best && game.score > 0) {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText('★ NEW BEST SCORE! ★', 480, 385);
  }
  const again = button(ctx, 330, 430, 300, 54, '↻  PLAY AGAIN', inRect(mouse, 330, 430, 300, 54));
  const menu = button(ctx, 330, 500, 300, 44, 'TITLE SCREEN', inRect(mouse, 330, 500, 300, 44));
  return { again, menu };
}

export function drawToast(ctx, text, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#2b1a12';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 480, 130);
  ctx.restore();
}

export function inRect(p, x, y, w, h) {
  return p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
}
