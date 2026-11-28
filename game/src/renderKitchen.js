// The farmhouse kitchen: warm wall, a window with evening light, a
// table set for Thanksgiving, the oven glowing, a knife block. The oven
// is the hazard; the table is the reason the turkey is running.
import { FIELD } from './config.js';

export function drawKitchenBackdrop(ctx, camX, now) {
  // Warm plaster wall.
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, '#c98a5a');
  grad.addColorStop(1, '#8a5a34');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Window with evening sky.
  const wx = 880 - (camX * 0.1 % 300);
  ctx.fillStyle = '#f7e8c4';
  ctx.fillRect(wx, 90, 190, 150);
  const sky = ctx.createLinearGradient(0, 100, 0, 230);
  sky.addColorStop(0, '#e88f4d');
  sky.addColorStop(1, '#7e3b22');
  ctx.fillStyle = sky;
  ctx.fillRect(wx + 10, 100, 170, 130);
  ctx.fillStyle = '#ffdf8a';
  ctx.beginPath();
  ctx.arc(wx + 140, 130, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f7e8c4';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(wx + 95, 100);
  ctx.lineTo(wx + 95, 230);
  ctx.moveTo(wx + 10, 165);
  ctx.lineTo(wx + 180, 165);
  ctx.stroke();
  // Hanging pots.
  ctx.strokeStyle = '#3a2a16';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const px = 150 + i * 90;
    ctx.beginPath();
    ctx.moveTo(px, 60);
    ctx.lineTo(px, 96);
    ctx.stroke();
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.arc(px, 112, 20, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(px - 20, 108, 40, 6);
  }
  // Checkered floor, scrolling with the camera.
  const tileOffset = camX % 64;
  for (let x = -64; x < FIELD.width + 64; x += 64) {
    for (let y = FIELD.groundY; y < FIELD.height; y += 56) {
      const col = Math.floor((x + tileOffset) / 64) + Math.floor(y / 56);
      ctx.fillStyle = (col % 2 === 0) ? '#6e4520' : '#5d3a1e';
      ctx.fillRect(x - tileOffset, y, 64, 56);
    }
  }
}

export function drawThanksgivingTable(ctx, x, groundY) {
  // The table the turkey is escaping FROM: roast, candles, plates.
  ctx.fillStyle = '#5d3410';
  ctx.fillRect(x, groundY - 96, 300, 14);
  ctx.fillRect(x + 16, groundY - 82, 14, 82);
  ctx.fillRect(x + 270, groundY - 82, 14, 82);
  ctx.fillStyle = '#f7e8c4';
  ctx.fillRect(x - 10, groundY - 104, 320, 10);
  // Roast bird (not Giblet — a suspiciously turkey-shaped roast).
  ctx.fillStyle = '#a06a32';
  ctx.beginPath();
  ctx.ellipse(x + 150, groundY - 116, 46, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(x + 150, groundY - 124, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Candles.
  for (const cx of [x + 40, x + 260]) {
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(cx, groundY - 136, 8, 30);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(cx + 4, groundY - 140, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Plates.
  ctx.fillStyle = '#e8e0d0';
  for (const px of [x + 80, x + 210]) {
    ctx.beginPath();
    ctx.ellipse(px, groundY - 106, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawOven(ctx, oven, now) {
  const puffing = now < oven.puffUntil;
  // Heat glow on the floor.
  const glowR = 130 + (puffing ? 50 : 0) + Math.sin(oven.glow) * 8;
  const glow = ctx.createRadialGradient(
    oven.x + oven.width / 2, oven.y + oven.height, 10,
    oven.x + oven.width / 2, oven.y + oven.height, glowR,
  );
  glow.addColorStop(0, 'rgba(255, 140, 40, 0.55)');
  glow.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(oven.x - glowR, oven.y + oven.height - glowR, glowR * 2, glowR);
  // Oven body.
  const body = ctx.createLinearGradient(oven.x, oven.y, oven.x, oven.y + oven.height);
  body.addColorStop(0, '#3a3a3a');
  body.addColorStop(1, '#1d1d1d');
  ctx.fillStyle = body;
  ctx.fillRect(oven.x, oven.y, oven.width, oven.height);
  ctx.fillStyle = '#555555';
  ctx.fillRect(oven.x, oven.y, oven.width, 16);
  // Door window: fire inside.
  const fire = ctx.createLinearGradient(0, oven.y + 60, 0, oven.y + 130);
  fire.addColorStop(0, '#ffb347');
  fire.addColorStop(0.5, '#ff7a2a');
  fire.addColorStop(1, '#d43d2a');
  ctx.fillStyle = fire;
  ctx.fillRect(oven.x + 20, oven.y + 56, oven.width - 40, 74);
  ctx.fillStyle = `rgba(255, 220, 120, ${0.5 + Math.sin(oven.glow * 2) * 0.3})`;
  ctx.beginPath();
  ctx.moveTo(oven.x + 40, oven.y + 128);
  ctx.quadraticCurveTo(oven.x + 55, oven.y + 70, oven.x + 70, oven.y + 128);
  ctx.quadraticCurveTo(oven.x + 85, oven.y + 80, oven.x + 100, oven.y + 128);
  ctx.quadraticCurveTo(oven.x + 115, oven.y + 90, oven.x + 130, oven.y + 128);
  ctx.closePath();
  ctx.fill();
  // Door handle + knobs.
  ctx.fillStyle = '#999999';
  ctx.fillRect(oven.x + 14, oven.y + 40, oven.width - 28, 8);
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(oven.x + 34 + i * 40, oven.y + 24, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Heat puffs when the door opens.
  if (puffing) {
    ctx.fillStyle = 'rgba(255, 180, 90, 0.35)';
    for (let i = 0; i < 5; i += 1) {
      const px = oven.x + oven.width / 2 + (i - 2) * 34;
      const py = oven.y + 40 - i * 8;
      ctx.beginPath();
      ctx.arc(px, py, 16 + i * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Warning sign.
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', oven.x + oven.width / 2, oven.y + oven.height + 22);
  ctx.textAlign = 'left';
}

export function drawKnifeBlock(ctx, x, groundY) {
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(x, groundY - 60, 60, 60);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.moveTo(x, groundY - 60);
  ctx.lineTo(x + 30, groundY - 84);
  ctx.lineTo(x + 60, groundY - 60);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    ctx.save();
    ctx.translate(x + 14 + i * 16, groundY - 66);
    ctx.rotate(-0.3);
    ctx.fillStyle = '#dfe6ee';
    ctx.fillRect(0, -26, 5, 26);
    ctx.fillStyle = '#3a2a16';
    ctx.fillRect(-1, 0, 7, 10);
    ctx.restore();
  }
}

export function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x + knife.width / 2, knife.y + knife.height / 2);
  ctx.rotate(knife.stuck ? -0.5 : knife.spin);
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-16, -4);
  ctx.lineTo(12, -2);
  ctx.lineTo(18, 0);
  ctx.lineTo(12, 2);
  ctx.lineTo(-16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(-24, -4, 9, 8);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(6, -1, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
