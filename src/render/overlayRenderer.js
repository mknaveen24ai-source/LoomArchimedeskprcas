import { CANVAS_HEIGHT, CANVAS_WIDTH, GAME_STATUS } from "../game/constants.js";
import { renderLoftBackground } from "./loftRenderer.js";
import { renderMechanisms } from "./mechanismRenderer.js";
import { renderHudAndHazards } from "./hudRenderer.js";

/**
 * Renders the full 2D single-screen canvas scene and any active modal overlay.
 */
export function renderScene(ctx, state) {
  renderLoftBackground(ctx, state);
  renderMechanisms(ctx, state);
  renderHudAndHazards(ctx, state);
  renderOverlayIfNeeded(ctx, state);
}

function renderOverlayIfNeeded(ctx, state) {
  if (state.status === GAME_STATUS.PLAYING) {
    return;
  }

  let title = "";
  let subtitle = "";
  let details = [];
  let cta = "";
  let accent = "#38d6e8";

  if (state.status === GAME_STATUS.TITLE) {
    title = "LOOM ARCHIMEDES";
    subtitle = "Tapestry Weaving Loft Action-Puzzle";
    details = [
      "Rotate Archimedes screw-pumps (W/S, Up/Down, Drag or Wheel) to lift water parcels.",
      "Slide the Shuttle-Weft carriage (A/D, Left/Right, or Click Node) across the loom beam.",
      "Time Red -> Amber -> Cyan phase barriers and avoid tangled warp threads in Level 2!"
    ];
    cta = "Click or Press SPACE / ENTER to Begin Loft I";
    accent = "#38d6e8";
  } else if (state.status === GAME_STATUS.LEVEL_CLEAR) {
    title = "LOFT I COMPLETE!";
    subtitle = "Two-Node Archimedes Array Mastered";
    details = [
      `Score: ${state.score}   ·   Loft I Time: ${state.elapsed.toFixed(1)}s`,
      "Next up: Loft II — High-Pressure Finale with active moving tangled warp threads!"
    ];
    cta = "Click or Press SPACE / ENTER for Loft II";
    accent = "#f5c76b";
  } else if (state.status === GAME_STATUS.WON) {
    title = "WEAVING LOFT VICTORY!";
    subtitle = "All Upper Cisterns Filled Across Both Lofts";
    const t1 = state.stats.levelTimes[1] ?? 0;
    const t2 = state.stats.levelTimes[2] ?? state.elapsed;
    details = [
      `Final Score: ${state.score}   ·   Spills: ${state.stats.spills}`,
      `Loft I: ${t1.toFixed(1)}s   ·   Loft II: ${t2.toFixed(1)}s`
    ];
    cta = "Click or Press SPACE / R to Play Again";
    accent = "#38d6e8";
  } else if (state.status === GAME_STATUS.LOST) {
    title = "LOOM INTEGRITY LOST";
    subtitle = "Too many water parcels spilled in the weaving loft";
    details = [
      `Parcels Delivered: ${state.deliveredCount} / ${state.targetDeliveries}   ·   Score: ${state.score}`,
      "Tip: Reverse the screw (S / Down) to pause safely below Red gates or moving warps."
    ];
    cta = "Click or Press R / SPACE to Instant Restart";
    accent = "#e84a5f";
  }

  ctx.save();
  ctx.fillStyle = "rgba(15, 10, 7, 0.72)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const boxW = 620;
  const boxH = 266;
  const bx = (CANVAS_WIDTH - boxW) / 2;
  const by = (CANVAS_HEIGHT - boxH) / 2;

  ctx.fillStyle = "#261a12";
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = "800 28px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, CANVAS_WIDTH / 2, by + 54);

  ctx.fillStyle = "#f5ebd6";
  ctx.font = "600 15px Trebuchet MS, sans-serif";
  ctx.fillText(subtitle, CANVAS_WIDTH / 2, by + 84);

  ctx.fillStyle = "#d4c3a8";
  ctx.font = "400 13px Trebuchet MS, sans-serif";
  details.forEach((line, idx) => {
    ctx.fillText(line, CANVAS_WIDTH / 2, by + 122 + idx * 24);
  });

  // Action button pill
  const btnW = 360;
  const btnH = 42;
  const btnX = (CANVAS_WIDTH - btnW) / 2;
  const btnY = by + boxH - 64;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(btnX, btnY, btnW, btnH, 9);
  ctx.fill();

  ctx.fillStyle = "#18100b";
  ctx.font = "800 14px Trebuchet MS, sans-serif";
  ctx.fillText(cta, CANVAS_WIDTH / 2, btnY + 26);

  ctx.restore();
}
