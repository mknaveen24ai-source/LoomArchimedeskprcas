import { PHASE_META, PHASE_ORDER } from "./constants.js";

/**
 * Evaluates a single barrier's phase state for its current phaseTime.
 */
export function evaluateBarrierPhase(barrier) {
  const durations = barrier.phaseDurations ?? {
    red: 2.2,
    amber: 1.5,
    cyan: 3.2
  };
  const totalCycle = PHASE_ORDER.reduce((sum, key) => sum + durations[key], 0);
  let t = ((barrier.phaseTime % totalCycle) + totalCycle) % totalCycle;

  let accumulated = 0;
  for (let i = 0; i < PHASE_ORDER.length; i += 1) {
    const phaseName = PHASE_ORDER[i];
    const dur = durations[phaseName];
    if (t < accumulated + dur) {
      const localTime = t - accumulated;
      const remaining = dur - localTime;
      barrier.phaseIndex = i;
      barrier.currentPhase = phaseName;
      barrier.phaseProgress = localTime / dur;
      // Warn players just before Cyan seals back into Red.
      barrier.warningSoon = phaseName === "cyan" && remaining <= 0.7;
      return barrier;
    }
    accumulated += dur;
  }

  barrier.phaseIndex = 0;
  barrier.currentPhase = "red";
  barrier.phaseProgress = 0;
  barrier.warningSoon = false;
  return barrier;
}

/**
 * Initializes barrier phase metadata from each barrier's initial offset.
 */
export function initBarriers(state) {
  for (const barrier of state.barriers) {
    evaluateBarrierPhase(barrier);
  }
}

/**
 * Advances all color-coded phase barriers by dt seconds.
 */
export function updateBarriers(state, dt) {
  const transitions = [];
  for (const barrier of state.barriers) {
    const prevPhase = barrier.currentPhase;
    barrier.phaseTime += dt;
    evaluateBarrierPhase(barrier);
    if (barrier.currentPhase !== prevPhase) {
      transitions.push({
        barrierId: barrier.id,
        from: prevPhase,
        to: barrier.currentPhase
      });
    }
  }
  return transitions;
}

/**
 * Returns metadata and passability for a barrier's active phase.
 */
export function getBarrierStatus(barrier) {
  const meta = PHASE_META[barrier.currentPhase] ?? PHASE_META.red;
  return {
    phase: barrier.currentPhase,
    passable: meta.passable,
    speedMultiplier: meta.speedMultiplier,
    color: meta.color,
    glow: meta.glow,
    label: meta.shortLabel,
    warningSoon: barrier.warningSoon
  };
}
