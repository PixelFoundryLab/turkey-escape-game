// Backgrounds and props: farmyard, barn and kitchen scenes in one autumn
// palette. Parallax layers (sky, sun, hills, trees, fence) plus the props
// the player runs past: fences, haystacks, corn, feathers, the forest gate.
import { FIELD, STAGES } from './config.js';

export function drawSky(ctx, stage, now, camX) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(0.62, stage.sky[1]);
  grad.addColorStop(1, '#5d3a1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Low autumn sun.
  const sunX = 1050 - camX * 0.02;
  const sunY = 120;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
  glow.addColorStop(0.4, 'rgba(255, 200, 110, 0.45)');
  glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = '#ffdf8a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + now * 12 - camX * 0.08) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 6, 44, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 44, cy + 6, 40, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling hills.
  ctx.fillStyle = '#7a5a2e';
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY - 40);
  for (let x = 0; x <= FIELD.width; x += 80) {
    ctx.lineTo(x, FIELD.groundY - 40 - Math.sin((x + camX * 0.3) * 0.008) * 26 - 18);
  }
  ctx.lineTo(FIELD.width, FIELD.groundY);
  ctx.lineTo(0, FIELD.groundY);
  ctx.closePath();
  ctx.fill();

  // Distant trees (parallax).
  for (let i = 0; i < 7; i += 1) {
    const tx = ((i * 230 - camX * 0.35) % 1500 + 1500) % 1500 - 80;
    drawTree(ctx, tx, FIELD.groundY - 52, 0.8 + (i % 3) * 0.18, '#5d4423');
  }
}

export function drawTree(ctx, x, y, s, color) {
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(x - 4 * s, y - 34 * s, 8 * s, 34 * s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - 52 * s, 26 * s, 0, Math.PI * 2);
  ctx.arc(x - 20 * s, y - 38 * s, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 20 * s, y - 38 * s, 18 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c96f2a';
  ctx.beginPath();
  ctx.arc(x - 10 * s, y - 58 * s, 7 * s, 0, Math.PI * 2);
  ctx.arc(x + 12 * s, y - 46 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGround(ctx, stage, camX) {
  // Dirt ground with grass tufts. Drawn in world space: the visible strip
  // runs from the camera's left edge to its right edge.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(camX, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(camX, FIELD.groundY, FIELD.width, 6);
  ctx.strokeStyle = '#5d8a3c';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const gx = camX + ((i * 97) % 1400);
    const gy = FIELD.groundY + 14 + (i % 5) * 18;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 4, gy - 10);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 8, gy - 9);
    ctx.stroke();
  }
}

export function drawFence(ctx, fence) {
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(fence.x, fence.y, 6, fence.height);
  ctx.fillRect(fence.x + fence.width - 6, fence.y, 6, fence.height);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(fence.x - 8, fence.y + 8, fence.width + 16, 8);
  ctx.fillRect(fence.x - 8, fence.y + 30, fence.width + 16, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(fence.x - 8, fence.y + 8, fence.width + 16, 2);
}

export function drawHaystack(ctx, haystack, now) {
  const wobble = Math.sin(now * 6) * 3 * haystack.rustle;
  ctx.save();
  ctx.translate(haystack.x + haystack.width / 2 + wobble, haystack.y + haystack.height);
  const grad = ctx.createLinearGradient(0, -haystack.height, 0, 0);
  grad.addColorStop(0, '#e8c25a');
  grad.addColorStop(1, '#c99a2e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-haystack.width / 2, 0);
  ctx.quadraticCurveTo(-haystack.width / 2, -haystack.height, 0, -haystack.height);
  ctx.quadraticCurveTo(haystack.width / 2, -haystack.height, haystack.width / 2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a87a1e';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 18, -haystack.height + 12);
    ctx.quadraticCurveTo(i * 18 + 6, -haystack.height / 2, i * 14, -8);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCorn(ctx, pickup) {
  const bob = Math.sin(pickup.bob) * 3;
  const x = pickup.x + pickup.width / 2;
  const y = pickup.y + pickup.height / 2 + bob;
  ctx.fillStyle = '#f7d54a';
  ctx.beginPath();
  ctx.ellipse(x, y, 11, 15, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b93a';
  ctx.beginPath();
  ctx.ellipse(x, y, 7, 11, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d8a3c';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 8);
  ctx.quadraticCurveTo(x - 16, y + 8, x - 6, y + 12);
  ctx.lineTo(x - 2, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(x - 3, y - 5, 2, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFeatherPickup(ctx, pickup) {
  const bob = Math.sin(pickup.bob) * 4;
  const x = pickup.x + pickup.width / 2;
  const y = pickup.y + pickup.height / 2 + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#c98f4a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -6, 3, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5d3410';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, -14);
  ctx.stroke();
  ctx.restore();
  // Glow ring so the rare pickup reads at a glance.
  ctx.strokeStyle = 'rgba(255, 243, 196, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 24 + Math.sin(pickup.bob * 2) * 3, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawForestGate(ctx, x, groundY, now) {
  // The escape: a gap in the fence with autumn woods beyond.
  ctx.fillStyle = '#3d5a2a';
  ctx.fillRect(x - 10, groundY - 190, 150, 190);
  ctx.fillStyle = '#2a4420';
  for (let i = 0; i < 5; i += 1) {
    drawTree(ctx, x + 12 + i * 28, groundY - 40, 1.1, '#2a4420');
  }
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(x - 16, groundY - 170, 12, 170);
  ctx.fillRect(x + 128, groundY - 170, 12, 170);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 24, groundY - 176, 176, 14);
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', x + 66, groundY - 186);
  ctx.textAlign = 'left';
}

export function drawBarnBackdrop(ctx, camX) {
  // Big red barn silhouette on the horizon in the barn stretch.
  const bx = 620 - (camX * 0.5 % 1400);
  ctx.fillStyle = '#7e2f1e';
  ctx.fillRect(bx, FIELD.groundY - 190, 260, 190);
  ctx.beginPath();
  ctx.moveTo(bx - 12, FIELD.groundY - 190);
  ctx.lineTo(bx + 130, FIELD.groundY - 250);
  ctx.lineTo(bx + 272, FIELD.groundY - 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7e8c4';
  ctx.beginPath();
  ctx.moveTo(bx + 130, FIELD.groundY - 190);
  ctx.lineTo(bx + 130, FIELD.groundY - 120);
  ctx.lineTo(bx + 190, FIELD.groundY - 120);
  ctx.lineTo(bx + 190, FIELD.groundY - 190);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f7e8c4';
  ctx.lineWidth = 4;
  ctx.strokeRect(bx + 30, FIELD.groundY - 150, 60, 60);
}
