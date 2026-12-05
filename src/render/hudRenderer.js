import { CANVAS_WIDTH, PHASE_META, PHASE_ORDER } from "../game/constants.js";
import { getBarrierStatus } from "../game/barriers.js";
import { getWarpThreadSegment } from "../game/warpThreads.js";

/**
 * Renders upper cisterns, Red-Amber-Cyan phase barriers, tangled warp threads, and HUD feedback.
 */
export function renderHudAndHazards(ctx, state) {
  for (const cistern of state.cisterns) {
    drawCistern(ctx, cistern);
  }

  for (const barrier of state.barriers) {
    drawPhaseBarrier(ctx, barrier, state.elapsed);
  }

  for (const thread of state.warpThreads) {
    if (thread.active) {
      drawTangledWarpThread(ctx, thread, state.elapsed);
    }
  }

  drawTopHud(ctx, state);
  drawFeedbackBanner(ctx, state);
}

function drawCistern(ctx, cistern) {
  ctx.save();
  const fillRatio = Math.min(1, cistern.filled / Math.max(1, cistern.capacity));

  // Stone & copper cistern vessel
  ctx.fillStyle = "#2b2019";
  ctx.strokeStyle = "#d9aa63";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cistern.x, cistern.y, cistern.width, cistern.height, 8);
  ctx.fill();
  ctx.stroke();

  // Rising water fill level
  if (fillRatio > 0) {
    const innerH = (cistern.height - 10) * fillRatio;
    const fillY = cistern.y + cistern.height - 5 - innerH;
    const grad = ctx.createLinearGradient(0, fillY, 0, cistern.y + cistern.height);
    grad.addColorStop(0, "rgba(77, 234, 250, 0.9)");
    grad.addColorStop(1, "rgba(19, 118, 145, 0.95)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(cistern.x + 5, fillY, cistern.width - 10, innerH, 5);
    ctx.fill();
  }

  // Cistern bottom intake funnel
  ctx.fillStyle = "#5c3d25";
  ctx.fillRect(cistern.x + cistern.width / 2 - 22, cistern.y + cistern.height - 2, 44, 8);

  // Label & fill count
  ctx.fillStyle = "#f5ebd6";
  ctx.font = "700 11px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(cistern.label, cistern.x + cistern.width / 2, cistern.y - 6);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 13px Trebuchet MS, sans-serif";
  ctx.fillText(
    `${cistern.filled} / ${cistern.capacity}`,
    cistern.x + cistern.width / 2,
    cistern.y + cistern.height / 2 + 5
  );
  ctx.restore();
}

function drawPhaseBarrier(ctx, barrier, elapsed) {
  const status = getBarrierStatus(barrier);
  const meta = status.meta;
  const cx = barrier.x + barrier.width / 2;
  const cy = barrier.y + barrier.height / 2;

  ctx.save();
  // Glow halo
  ctx.shadowColor = meta.color;
  ctx.shadowBlur = barrier.warningSoon && Math.floor(elapsed * 10) % 2 === 0 ? 18 : 11;

  if (barrier.currentPhase === "red") {
    // Solid sealed woven barrier
    ctx.fillStyle = "rgba(232, 74, 95, 0.85)";
    ctx.strokeStyle = "#ffd6dc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(barrier.x, barrier.y, barrier.width, barrier.height, 6);
    ctx.fill();
    ctx.stroke();
  } else if (barrier.currentPhase === "amber") {
    // Caution shifting barrier
    ctx.fillStyle = "rgba(245, 166, 35, 0.32)";
    ctx.strokeStyle = "#f5a623";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.roundRect(barrier.x, barrier.y, barrier.width, barrier.height, 6);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // Open Cyan phase: parted side-gates
    ctx.fillStyle = "rgba(56, 214, 232, 0.16)";
    ctx.strokeStyle = barrier.warningSoon ? "#ff8a65" : "#38d6e8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(barrier.x, barrier.y, 18, barrier.height, 4);
    ctx.roundRect(barrier.x + barrier.width - 18, barrier.y, 18, barrier.height, 4);
    ctx.fill();
    ctx.stroke();
  }

  ctx.shadowBlur = 0;

  // Phase status label + circular countdown indicator to the right of barrier
  const dialX = barrier.x + barrier.width + 18;
  const dialY = cy;
  ctx.fillStyle = "#1b120d";
  ctx.beginPath();
  ctx.arc(dialX, dialY, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(dialX, dialY, 9, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = meta.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(
    dialX,
    dialY,
    9,
    -Math.PI / 2,
    -Math.PI / 2 + Math.PI * 2 * (1 - barrier.phaseProgress)
  );
  ctx.stroke();

  ctx.fillStyle = meta.color;
  ctx.font = "700 10px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(meta.shortLabel, cx, barrier.y + barrier.height + 13);
  ctx.restore();
}

function drawTangledWarpThread(ctx, thread, elapsed) {
  const seg = getWarpThreadSegment(thread);

  ctx.save();
  // Motion track guide so player can anticipate warp sweep
  ctx.strokeStyle = "rgba(255, 126, 95, 0.2)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(thread.baseX - (thread.ampX ?? 0), thread.baseY - (thread.ampY ?? 0));
  ctx.lineTo(thread.baseX + (thread.ampX ?? 0), thread.baseY + (thread.ampY ?? 0));
  ctx.stroke();
  ctx.setLineDash([]);

  // Tangled multi-strand warp thread hazard
  ctx.shadowColor = "#ff6b4a";
  ctx.shadowBlur = 10;
  ctx.strokeStyle = "#ff7e5f";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(seg.x1, seg.y1);
  ctx.lineTo(seg.x2, seg.y2);
  ctx.stroke();

  // Secondary snarled wave strand
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  const steps = 6;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const px = seg.x1 + (seg.x2 - seg.x1) * t;
    const py = seg.y1 + (seg.y2 - seg.y1) * t + Math.sin(t * Math.PI * 3 + elapsed * 8) * 5;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Center tangle knot
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#e84a5f";
  ctx.strokeStyle = "#ffe2b0";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(thread.x, thread.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTopHud(ctx, state) {
  ctx.save();
  // Translucent timber HUD bar
  ctx.fillStyle = "rgba(24, 16, 11, 0.88)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, 58);

  // Level & Warp status
  ctx.fillStyle = "#f5ebd6";
  ctx.font = "700 14px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(state.levelTitle, 18, 24);

  const activeWarps = state.warpThreads.filter((w) => w.active).length;
  ctx.fillStyle = activeWarps > 0 ? "#ff9e7d" : "#8be0c1";
  ctx.font = "600 11px Trebuchet MS, sans-serif";
  ctx.fillText(
    activeWarps > 0 ? `Tangled Warp Hazards: ${activeWarps} Active` : "Tangled Warp Threads: None (Intro)",
    18,
    43
  );

  // Parcels Delivered Pill
  drawHudPill(
    ctx,
    335,
    11,
    138,
    36,
    "PARCELS",
    `${state.deliveredCount} / ${state.targetDeliveries}`,
    "#38d6e8"
  );

  // Integrity Spools Pill
  const integrityText = "● ".repeat(state.integrity).trim() + (state.integrity === 0 ? "EMPTY" : "");
  drawHudPill(
    ctx,
    485,
    11,
    132,
    36,
    `INTEGRITY (${state.integrity}/${state.maxIntegrity})`,
    integrityText,
    state.integrity <= 1 ? "#e84a5f" : "#f5c76b"
  );

  // Score & Time Pill
  drawHudPill(
    ctx,
    629,
    11,
    125,
    36,
    "SCORE · TIME",
    `${state.score} · ${state.elapsed.toFixed(1)}s`,
    "#f5ebd6"
  );

  // Phase Cycle Mini Legend (Red -> Amber -> Cyan)
  const legendX = 770;
  ctx.fillStyle = "#c9b597";
  ctx.font = "700 9px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("BARRIER CYCLE", legendX, 18);

  PHASE_ORDER.forEach((phase, idx) => {
    const px = legendX + idx * 58;
    const py = 26;
    const meta = PHASE_META[phase];
    const isAnyCurrent = state.barriers.some((b) => b.currentPhase === phase);
    ctx.fillStyle = isAnyCurrent ? meta.color : "rgba(255,255,255,0.12)";
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(px, py, 52, 18, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isAnyCurrent ? "#1a120d" : "#e8dcc8";
    ctx.font = "700 9px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(phase.toUpperCase(), px + 26, py + 12);
  });

  ctx.restore();
}

function drawHudPill(ctx, x, y, w, h, label, value, valueColor) {
  ctx.save();
  ctx.fillStyle = "rgba(54, 37, 27, 0.9)";
  ctx.strokeStyle = "rgba(184, 139, 74, 0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#c9b597";
  ctx.font = "700 9px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + 13);

  ctx.fillStyle = valueColor;
  ctx.font = "700 13px Trebuchet MS, sans-serif";
  ctx.fillText(value, x + w / 2, y + 29);
  ctx.restore();
}

function drawFeedbackBanner(ctx, state) {
  const banner = state.feedbackBanner;
  if (!banner.text || banner.timer <= 0) {
    return;
  }

  const toneColors = {
    info: { bg: "rgba(33, 24, 18, 0.88)", border: "#d9aa63", text: "#f5ebd6" },
    success: { bg: "rgba(16, 62, 72, 0.92)", border: "#38d6e8", text: "#d9fbff" },
    danger: { bg: "rgba(82, 24, 32, 0.92)", border: "#e84a5f", text: "#ffe3e7" }
  };
  const palette = toneColors[banner.tone] ?? toneColors.info;

  ctx.save();
  ctx.globalAlpha = Math.min(1, banner.timer * 1.4);
  const w = 540;
  const h = 30;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = 556;

  ctx.fillStyle = palette.bg;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.text;
  ctx.font = "600 12px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(banner.text, CANVAS_WIDTH / 2, y + 19);
  ctx.restore();
}
