import { CANVAS_HEIGHT, CANVAS_WIDTH } from "../game/constants.js";

/**
 * Draws the atmospheric tapestry weaving loft interior, timber beams, hanging tapestries, and dye vat.
 */
export function renderLoftBackground(ctx, state) {
  // Warm plaster & cedar loft gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  bgGrad.addColorStop(0, "#241710");
  bgGrad.addColorStop(0.55, "#312016");
  bgGrad.addColorStop(1, "#1c130d");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle sunlit loft rays from high clerestory windows
  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    const rx = 140 + i * 290;
    const rayGrad = ctx.createLinearGradient(rx, 50, rx + 90, 520);
    rayGrad.addColorStop(0, "rgba(255, 219, 158, 0.08)");
    rayGrad.addColorStop(1, "rgba(255, 219, 158, 0)");
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(rx, 56);
    ctx.lineTo(rx + 96, 56);
    ctx.lineTo(rx + 210, 550);
    ctx.lineTo(rx + 45, 550);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Vertical background loom warp threads (decorative)
  ctx.save();
  ctx.strokeStyle = "rgba(220, 195, 152, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 44; x < CANVAS_WIDTH; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 68);
    ctx.lineTo(x, 540);
    ctx.stroke();
  }
  ctx.restore();

  // Hanging woven tapestry banners along back wall
  drawTapestryBanner(ctx, 64, 96, 78, 175, "#7d2e35", "#d49b4b");
  drawTapestryBanner(ctx, 822, 96, 78, 185, "#235a68", "#d49b4b");
  if (state.level === 2) {
    drawTapestryBanner(ctx, 308, 92, 68, 130, "#6c4823", "#e2b25d");
  }

  // Heavy loft timber floor & ceiling beams
  ctx.fillStyle = "#3f291b";
  ctx.fillRect(0, 62, CANVAS_WIDTH, 12);
  ctx.fillRect(0, 544, CANVAS_WIDTH, 56);

  ctx.strokeStyle = "#69452c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 74);
  ctx.lineTo(CANVAS_WIDTH, 74);
  ctx.moveTo(0, 544);
  ctx.lineTo(CANVAS_WIDTH, 544);
  ctx.stroke();

  // Timber support pillars
  const pillars = [24, 918];
  for (const px of pillars) {
    ctx.fillStyle = "#362216";
    ctx.fillRect(px, 74, 18, 470);
    ctx.strokeStyle = "#5c3b25";
    ctx.strokeRect(px, 74, 18, 470);
  }

  // Lower Dye-Vat Reservoir
  drawIntakeVat(ctx, state.intakeVat, state.elapsed);
}

function drawTapestryBanner(ctx, x, y, w, h, primary, trim) {
  ctx.save();
  // Dowel rod
  ctx.fillStyle = "#8a6139";
  ctx.fillRect(x - 6, y - 5, w + 12, 6);

  // Cloth body
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - 18);
  ctx.lineTo(x + w * 0.5, y + h);
  ctx.lineTo(x, y + h - 18);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = trim;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Geometric woven diamond motif
  ctx.strokeStyle = "rgba(245, 235, 214, 0.35)";
  ctx.lineWidth = 1.5;
  const cx = x + w / 2;
  for (let row = 0; row < 3; row += 1) {
    const cy = y + 36 + row * 40;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx + 16, cy);
    ctx.lineTo(cx, cy + 14);
    ctx.lineTo(cx - 16, cy);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawIntakeVat(ctx, vat, elapsed) {
  ctx.save();
  // Wooden basin walls
  ctx.fillStyle = "#4b301f";
  ctx.strokeStyle = "#b88b4a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(vat.x, vat.y, vat.width, vat.height, 10);
  ctx.fill();
  ctx.stroke();

  // Glowing cyan dye-water inside vat
  const waterGrad = ctx.createLinearGradient(0, vat.y + 12, 0, vat.y + vat.height);
  waterGrad.addColorStop(0, "rgba(56, 214, 232, 0.85)");
  waterGrad.addColorStop(1, "rgba(18, 96, 122, 0.95)");
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.roundRect(vat.x + 8, vat.y + 14, vat.width - 16, vat.height - 22, 6);
  ctx.fill();

  // Subtle water surface ripples
  ctx.strokeStyle = "rgba(210, 250, 255, 0.65)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = vat.x + 12; x <= vat.x + vat.width - 12; x += 8) {
    const waveY = vat.y + 17 + Math.sin(x * 0.08 + elapsed * 3.5) * 2.2;
    if (x === vat.x + 12) {
      ctx.moveTo(x, waveY);
    } else {
      ctx.lineTo(x, waveY);
    }
  }
  ctx.stroke();

  // Label
  ctx.fillStyle = "#f5ebd6";
  ctx.font = "600 11px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(vat.label, vat.x + vat.width / 2, vat.y + vat.height + 16);
  ctx.restore();
}
