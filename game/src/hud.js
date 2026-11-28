// HUD and screens: score, distance, lives, stage, combo, burn meter,
// spotted alerts, and the title / escaped / caught screens. All drawn on
// the canvas so every screenshot carries the game's state at a glance.
import { FIELD, STAGES } from './config.js';
import { FEEDBACK } from './feedback.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function heart(ctx, x, y, s, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = filled ? '#e84a5f' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-10, -4, -5, -12, 0, -6);
  ctx.bezierCurveTo(5, -12, 10, -4, 0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx, world, now) {
  const snap = {
    score: Math.floor(world.score),
    distanceM: Math.floor(world.distanceM),
    lives: world.lives,
    combo: world.combo,
  };
  // Top bar.
  ctx.fillStyle = 'rgba(30, 18, 6, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, 54);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${snap.score}`, 18, 35);
  if (snap.combo >= 2 && now < world.comboUntil) {
    ctx.fillStyle = '#ffd54a';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(`COMBO x${snap.combo}`, 190, 34);
  }
  // Distance progress: farmyard -> barn -> kitchen -> forest gate.
  const barX = 380;
  const barW = 520;
  const barY = 18;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(barX, barY, barW, 14);
  ctx.fillStyle = '#7ed957';
  ctx.fillRect(barX, barY, barW * Math.min(1, snap.distanceM / 3000), 14);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`${snap.distanceM} m`, barX + barW / 2 - 24, barY + 30);
  ctx.fillStyle = '#ffdf8a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('FARMYARD', barX, barY - 4);
  ctx.fillText('BARN', barX + barW * 0.34, barY - 4);
  ctx.fillText('KITCHEN', barX + barW * 0.67, barY - 4);
  ctx.fillText('FOREST', barX + barW - 44, barY - 4);
  // Lives.
  for (let i = 0; i < 3; i += 1) heart(ctx, 1060 + i * 34, 26, 1.4, i < snap.lives);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('LIVES', 1000, 32);
  // Stage label on a dark pill so it reads over bright clouds.
  const stage = STAGES[world.stageAnnounced < 0 ? 0 : world.stageAnnounced];
  ctx.fillStyle = 'rgba(30, 18, 6, 0.55)';
  ctx.fillRect(FIELD.width - 208, 62, 190, 30);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(stage.label.toUpperCase(), FIELD.width - 18, 84);
  ctx.textAlign = 'left';

  // Stage banner on entering a new stretch.
  if (now < world.stageBannerUntil && world.stageAnnounced >= 0) {
    const s = STAGES[world.stageAnnounced];
    const alpha = Math.min(1, (world.stageBannerUntil - now) * 2);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(30, 18, 6, 0.6)';
    ctx.fillRect(0, 250, FIELD.width, 74);
    ctx.fillStyle = '#ffdf8a';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.label, FIELD.width / 2, 300);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  // Burn meter near the oven.
  const turkey = world.turkey;
  if (turkey.burn > 0.05) {
    const bx = turkey.x - world.camX - 10;
    const by = turkey.y - 26;
    ctx.fillStyle = 'rgba(30, 18, 6, 0.7)';
    ctx.fillRect(bx, by, 76, 12);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(bx + 2, by + 2, 72 * turkey.burn, 8);
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('HEAT!', bx + 82, by + 11);
  }

  // Flash banners (SPOTTED! / OUCH! / ESCAPED!).
  for (const f of FEEDBACK.flashes) {
    const alpha = 1 - f.age / f.life;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = f.color;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, FIELD.width / 2, 150);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  // Floating score pops.
  for (const p of FEEDBACK.pops) {
    const alpha = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x - world.camX, p.y);
    ctx.restore();
    ctx.textAlign = 'left';
  }
}

export function drawTitleScreen(ctx, world, now, best) {
  ctx.fillStyle = 'rgba(30, 18, 6, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("GIBLET'S GREAT ESCAPE", FIELD.width / 2, 190);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('One turkey. One farmer. Thanksgiving morning at Maple Hollow Farm.', FIELD.width / 2, 232);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Run the farmyard, hide in the barn, dodge the oven and the carving knife —', FIELD.width / 2, 300);
  ctx.fillText('and reach the forest gate before Farmer Hank serves dinner.', FIELD.width / 2, 328);
  // Controls card.
  ctx.fillStyle = 'rgba(30, 18, 6, 0.6)';
  ctx.fillRect(FIELD.width / 2 - 330, 360, 660, 110);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('← → / A D  run      SPACE jump      ↓ hide in haystacks', FIELD.width / 2, 396);
  ctx.fillText('SHIFT dash      P pause      M mute      R restart', FIELD.width / 2, 430);
  ctx.fillStyle = '#ffd54a';
  ctx.font = 'bold 22px Georgia, serif';
  const blink = Math.sin(now * 4) > -0.2;
  if (blink) ctx.fillText('PRESS ENTER OR CLICK TO START', FIELD.width / 2, 520);
  if (best > 0) {
    ctx.fillStyle = '#fff3c4';
    ctx.font = '19px Georgia, serif';
    ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 556);
  }
  ctx.textAlign = 'left';
}

export function drawEndScreen(ctx, world, now) {
  const escaped = world.escaped;
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.72)' : 'rgba(60, 10, 5, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#7ed957' : '#ff8a5c';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', FIELD.width / 2, 200);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(
    escaped
      ? 'Giblet slips through the forest gate — Thanksgiving dinner is cancelled.'
      : 'Farmer Hank serves dinner after all... but Giblet will run again tomorrow.',
    FIELD.width / 2, 244,
  );
  // Stats card.
  ctx.fillStyle = 'rgba(30, 18, 6, 0.65)';
  ctx.fillRect(FIELD.width / 2 - 260, 280, 520, 150);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(`Score: ${Math.floor(world.score)}      Distance: ${Math.floor(world.distanceM)} m`, FIELD.width / 2, 322);
  ctx.fillText(`Corn: ${world.corn}      Feathers: ${world.feathers}      Best combo: x${world.bestCombo}`, FIELD.width / 2, 358);
  ctx.fillText(`Time: ${world.time.toFixed(1)} s      Lives left: ${world.lives}`, FIELD.width / 2, 394);
  ctx.fillStyle = '#ffd54a';
  ctx.font = 'bold 22px Georgia, serif';
  const blink = Math.sin(now * 4) > -0.2;
  if (blink) ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', FIELD.width / 2, 500);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(30, 18, 6, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Press P to keep running', FIELD.width / 2, FIELD.height / 2 + 40);
  ctx.textAlign = 'left';
}
