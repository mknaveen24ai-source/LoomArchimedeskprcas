import { PARCEL_RADIUS, RESPAWN_DELAY } from "./constants.js";
import { getBarrierStatus } from "./barriers.js";
import { circleRectIntersect } from "./collisions.js";
import { setFeedback } from "./state.js";

/**
 * Emits decorative splash or spark particles for visual HUD/sprite feedback.
 */
export function emitParticles(state, x, y, color, count = 12) {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.2;
    const speed = 55 + ((i * 37) % 95);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      radius: 2.5 + (i % 3),
      color,
      life: 0.45 + (i % 4) * 0.08,
      maxLife: 0.7
    });
  }
}

/**
 * Updates active droplet/spark particles.
 */
export function updateParticles(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
    }
  }
}

/**
 * Spawns a fresh water parcel at the primary intake screw node.
 */
export function spawnParcel(state) {
  const intakeIndex = state.screwNodes.findIndex((n) => n.isIntake);
  const nodeIndex = intakeIndex >= 0 ? intakeIndex : 0;
  const intakeNode = state.screwNodes[nodeIndex];

  state.parcel = {
    x: intakeNode.x,
    y: intakeNode.bottomY - 6,
    radius: PARCEL_RADIUS,
    mode: "screw",
    nodeIndex,
    shimmerPhase: 0
  };
  state.shuttleWeft.carryingParcel = false;
  emitParticles(state, state.parcel.x, state.parcel.y, "#52e5f5", 8);
}

/**
 * Handles spilling/losing the current parcel due to a sealed barrier or tangled warp snag.
 */
export function spillParcel(state, reason, color = "#e84a5f") {
  if (!state.parcel) {
    return;
  }
  emitParticles(state, state.parcel.x, state.parcel.y, color, 16);
  state.parcel = null;
  state.shuttleWeft.carryingParcel = false;
  state.integrity = Math.max(0, state.integrity - 1);
  state.stats.spills += 1;
  state.respawnTimer = state.integrity > 0 ? RESPAWN_DELAY : 0;
  setFeedback(state, reason, "danger", 2.1);
}

/**
 * Evaluates barrier passability, barrier collisions, and upper cistern deliveries.
 * Returns { event, speedMultiplier }.
 */
export function evaluateParcelSprites(state, dt) {
  const parcel = state.parcel;
  if (!parcel) {
    return { event: null, speedMultiplier: 1 };
  }

  parcel.shimmerPhase += dt * 5;
  let speedMultiplier = 1;

  // Check color-coded phase barriers
  for (const barrier of state.barriers) {
    const hit = circleRectIntersect(
      parcel.x,
      parcel.y,
      parcel.radius - 2,
      barrier.x,
      barrier.y,
      barrier.width,
      barrier.height
    );

    if (!hit) {
      continue;
    }

    const status = getBarrierStatus(barrier);
    if (!status.passable) {
      spillParcel(state, "Spilled on RED sealed barrier!", "#e84a5f");
      return { event: "barrier_spill", speedMultiplier: 1 };
    }
    speedMultiplier = Math.min(speedMultiplier, status.speedMultiplier);
  }

  // Check upper cisterns
  for (const cistern of state.cisterns) {
    const catchX = cistern.x + 6;
    const catchY = cistern.y + 8;
    const catchW = cistern.width - 12;
    const catchH = cistern.height - 6;

    if (circleRectIntersect(parcel.x, parcel.y, parcel.radius, catchX, catchY, catchW, catchH)) {
      emitParticles(state, parcel.x, parcel.y, "#38d6e8", 18);
      cistern.filled += 1;
      state.deliveredCount += 1;
      state.score += 100 + state.integrity * 15;
      state.parcel = null;
      state.shuttleWeft.carryingParcel = false;
      state.respawnTimer = state.deliveredCount < state.targetDeliveries ? RESPAWN_DELAY : 0;
      setFeedback(
        state,
        `Parcel lifted to ${cistern.label}! (${state.deliveredCount}/${state.targetDeliveries})`,
        "success",
        1.9
      );
      return { event: "delivered", speedMultiplier };
    }
  }

  return { event: null, speedMultiplier };
}
