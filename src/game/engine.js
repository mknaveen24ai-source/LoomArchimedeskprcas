import { GAME_STATUS } from "./constants.js";
import { updateBarriers } from "./barriers.js";
import { evaluateParcelSprites, spawnParcel, updateParticles } from "./parcels.js";
import { updateScrewPumps } from "./screwPump.js";
import { updateShuttleWeft } from "./shuttleWeft.js";
import { createGameState } from "./state.js";
import { updateWarpThreads } from "./warpThreads.js";
import { getLevelConfig } from "../levels/index.js";

/**
 * Advances one simulation step on a game state object.
 * Returns an array of gameplay event strings for audio/telemetry hooks.
 */
export function stepGameState(state, rawDt) {
  const dt = Math.max(0, Math.min(0.05, rawDt));
  const events = [];

  updateParticles(state, dt);

  if (state.feedbackBanner.timer > 0) {
    state.feedbackBanner.timer = Math.max(0, state.feedbackBanner.timer - dt);
  }

  if (state.status !== GAME_STATUS.PLAYING) {
    return events;
  }

  state.elapsed += dt;

  // 1. Cycle Red -> Amber -> Cyan phase barriers
  const transitions = updateBarriers(state, dt);
  if (transitions.length > 0) {
    events.push("phase_shift");
  }

  // 2. Spawn parcel if queue is ready
  if (!state.parcel && state.deliveredCount < state.targetDeliveries && state.integrity > 0) {
    state.respawnTimer -= dt;
    if (state.respawnTimer <= 0) {
      spawnParcel(state);
      events.push("parcel_spawn");
    }
  }

  // 3. Move tangled warp threads and check snag collision
  const warpEvent = updateWarpThreads(state, dt);
  if (warpEvent) {
    events.push(warpEvent);
  }

  // 4. Check current barrier passability and cistern delivery before crank step
  const spriteOutcome = evaluateParcelSprites(state, dt);
  if (spriteOutcome.event) {
    events.push(spriteOutcome.event);
  }

  // 5. Rotate screw-pumps and shuttle-weft carriage
  updateScrewPumps(state, dt, spriteOutcome.speedMultiplier);
  updateShuttleWeft(state, dt);

  // 6. Post-move sprite collision check for snappy responsiveness
  const postOutcome = evaluateParcelSprites(state, 0);
  if (postOutcome.event) {
    events.push(postOutcome.event);
  }

  // 7. Evaluate Win / Lose states
  if (state.integrity <= 0) {
    state.status = GAME_STATUS.LOST;
    events.push("lost");
    return events;
  }

  if (state.deliveredCount >= state.targetDeliveries) {
    state.stats.levelTimes[state.level] = Number(state.elapsed.toFixed(2));
    if (state.level === 1) {
      state.status = GAME_STATUS.LEVEL_CLEAR;
      events.push("level_clear");
    } else {
      state.status = GAME_STATUS.WON;
      events.push("won");
    }
  }

  return events;
}

/**
 * Creates a stateful game session controller managing transitions and instant restart.
 */
export function createGameSession(options = {}) {
  const initialLevel = options.initialLevel ?? 1;
  const startOnTitle = options.startOnTitle ?? true;

  let state = createGameState(getLevelConfig(initialLevel), {
    status: startOnTitle ? GAME_STATUS.TITLE : GAME_STATUS.PLAYING
  });

  return {
    getState() {
      return state;
    },
    step(dt) {
      return stepGameState(state, dt);
    },
    restartLevel(levelId = state.level) {
      const carryScore = levelId === 1 ? 0 : state.score;
      state = createGameState(getLevelConfig(levelId), {
        status: GAME_STATUS.PLAYING,
        carryScore: levelId === 1 ? 0 : Math.max(0, carryScore),
        levelTimes: levelId === 1 ? {} : state.stats.levelTimes
      });
      return state;
    },
    startFromTitle() {
      state = createGameState(getLevelConfig(1), {
        status: GAME_STATUS.PLAYING
      });
      return state;
    },
    advanceToNextLevel() {
      const nextId = Math.min(2, state.level + 1);
      state = createGameState(getLevelConfig(nextId), {
        status: GAME_STATUS.PLAYING,
        carryScore: state.score,
        levelTimes: state.stats.levelTimes
      });
      return state;
    },
    handlePrimaryAction() {
      if (state.status === GAME_STATUS.TITLE) {
        return this.startFromTitle();
      }
      if (state.status === GAME_STATUS.LEVEL_CLEAR) {
        return this.advanceToNextLevel();
      }
      if (state.status === GAME_STATUS.LOST) {
        return this.restartLevel(state.level);
      }
      if (state.status === GAME_STATUS.WON) {
        return this.restartLevel(1);
      }
      return state;
    }
  };
}
