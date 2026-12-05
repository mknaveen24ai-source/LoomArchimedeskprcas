/**
 * Draws the horizontal shuttle-weft rail, Archimedes screw-pumps, crank hubs, water parcel, and particles.
 */
export function renderMechanisms(ctx, state) {
  drawWeftRail(ctx, state);

  for (let i = 0; i < state.screwNodes.length; i += 1) {
    drawScrewPump(ctx, state, state.screwNodes[i], i === state.activeNodeIndex, i + 1);
  }

  drawShuttleCarriage(ctx, state);
  drawCrankHubs(ctx, state);

  if (state.parcel) {
    drawWaterParcel(ctx, state.parcel);
  }

  drawParticles(ctx, state.particles);
}

function drawWeftRail(ctx, state) {
  const firstNode = state.screwNodes[0];
  const lastNode = state.screwNodes[state.screwNodes.length - 1];
  const y = state.weftRailY;
  const startX = firstNode.x - 28;
  const endX = lastNode.x + 28;

  ctx.save();
  // Woven rail beam
  ctx.fillStyle = "#533522";
  ctx.strokeStyle = "#c9974d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(startX, y - 10, endX - startX, 20, 8);
  ctx.fill();
  ctx.stroke();

  // Inner taut weft guide thread
  ctx.strokeStyle = "rgba(245, 235, 214, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(firstNode.x, y);
  ctx.lineTo(lastNode.x, y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rail label
  ctx.fillStyle = "rgba(245, 235, 214, 0.72)";
  ctx.font = "600 10px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SHUTTLE-WEFT RAIL", (firstNode.x + lastNode.x) / 2, y + 24);
  ctx.restore();
}

function drawScrewPump(ctx, state, node, isActive, displayNumber) {
  const shaftW = 42;
  const x = node.x - shaftW / 2;
  const topY = node.topY;
  const height = node.bottomY - node.topY;

  ctx.save();
  // Outer brass/glass screw sleeve
  ctx.fillStyle = isActive ? "rgba(38, 66, 74, 0.52)" : "rgba(29, 24, 21, 0.55)";
  ctx.strokeStyle = isActive ? "#38d6e8" : "#9c743f";
  ctx.lineWidth = isActive ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.roundRect(x, topY, shaftW, height, 10);
  ctx.fill();
  ctx.stroke();

  // Central auger rod
  ctx.fillStyle = "#8f6536";
  ctx.fillRect(node.x - 4, topY + 4, 8, height - 8);

  // Clip interior for animated helical Archimedes threads
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 2, topY + 2, shaftW - 4, height - 4, 8);
  ctx.clip();

  const pitch = 24;
  // Positive clockwise rotation visibly augers threads upward
  const phaseOffset = (((node.angle * 10) % pitch) + pitch) % pitch;
  ctx.strokeStyle = isActive ? "#f0c674" : "#b5894b";
  ctx.lineWidth = 4;

  for (let py = node.bottomY + pitch - phaseOffset; py >= topY - pitch; py -= pitch) {
    ctx.beginPath();
    ctx.moveTo(x + 4, py + 7);
    ctx.lineTo(x + shaftW - 4, py - 7);
    ctx.stroke();
  }
  ctx.restore();

  // Node badge label below/above shaft
  const labelY = node.isIntake ? node.bottomY + 38 : node.bottomY + 38;
  ctx.fillStyle = isActive ? "#38d6e8" : "#c9b597";
  ctx.font = "700 11px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`[${displayNumber}] ${node.label}`, node.x, labelY);
  ctx.restore();
}

function drawCrankHubs(ctx, state) {
  for (let i = 0; i < state.screwNodes.length; i += 1) {
    const node = state.screwNodes[i];
    const isActive = i === state.activeNodeIndex;
    const cy = state.weftRailY;
    const r = node.radius - 10;

    ctx.save();
    ctx.translate(node.x, cy);

    // Outer focus ring
    if (isActive) {
      ctx.strokeStyle = "rgba(56, 214, 232, 0.78)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rotating crank wheel
    ctx.rotate(node.angle);
    ctx.fillStyle = isActive ? "#3d2a1d" : "#2d1f16";
    ctx.strokeStyle = isActive ? "#f5c76b" : "#9b723c";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crank spokes
    ctx.strokeStyle = isActive ? "#f5c76b" : "#9b723c";
    ctx.lineWidth = 2;
    for (let s = 0; s < 4; s += 1) {
      const a = (Math.PI / 2) * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }

    // Center brass pin + handle knob
    ctx.fillStyle = isActive ? "#38d6e8" : "#c9974d";
    ctx.beginPath();
    ctx.arc(r - 4, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f5ebd6";
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawShuttleCarriage(ctx, state) {
  const { x, y, carryingParcel } = state.shuttleWeft;
  ctx.save();
  ctx.translate(x, y);

  // Boat-shaped weaver's shuttle carriage
  ctx.fillStyle = carryingParcel ? "#8a5a2b" : "#6c4521";
  ctx.strokeStyle = carryingParcel ? "#38d6e8" : "#d9aa63";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-18, -16, 0, -16);
  ctx.quadraticCurveTo(18, -16, 34, 0);
  ctx.quadraticCurveTo(18, 16, 0, 16);
  ctx.quadraticCurveTo(-18, 16, -34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner cradle slot
  ctx.fillStyle = "#26180f";
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWaterParcel(ctx, parcel) {
  ctx.save();
  const pulse = 1 + Math.sin(parcel.shimmerPhase) * 0.06;
  const r = parcel.radius * pulse;

  // Outer aura
  const aura = ctx.createRadialGradient(parcel.x, parcel.y, 2, parcel.x, parcel.y, r * 1.9);
  aura.addColorStop(0, "rgba(86, 236, 255, 0.55)");
  aura.addColorStop(1, "rgba(56, 214, 232, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(parcel.x, parcel.y, r * 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Liquid sphere body
  const sphereGrad = ctx.createRadialGradient(
    parcel.x - r * 0.35,
    parcel.y - r * 0.35,
    2,
    parcel.x,
    parcel.y,
    r
  );
  sphereGrad.addColorStop(0, "#d9fbff");
  sphereGrad.addColorStop(0.45, "#42ddf0");
  sphereGrad.addColorStop(1, "#0e7490");
  ctx.fillStyle = sphereGrad;
  ctx.strokeStyle = "#baf7ff";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(parcel.x, parcel.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Specular highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.arc(parcel.x - r * 0.32, parcel.y - r * 0.32, r * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
