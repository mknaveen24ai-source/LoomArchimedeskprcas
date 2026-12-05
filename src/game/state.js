import { GAME_STATUS, MAX_INTEGRITY, WEFT_RAIL_Y } from "./constants.js";
import { initBarriers } from "./barriers.js";

/**
 * Creates a fresh custom state object for a level configuration.
 */
export function createGameState(levelConfig, options = {}) {
  const startStatus = options.status ?? GAME_STATUS.PLAYING;
  const activeNodeIndex = levelConfig.initialNodeIndex ?? 0;
  const startNode = levelConfig.screwNodes[activeNodeIndex];

  const state = {
    level: levelConfig.id,
    levelTitle: levelConfig.title,
    levelSubtitle: levelConfig.subtitle,
    status: startStatus,
    elapsed: 0,
    score: options.carryScore ?? 0,
    deliveredCount: 0,
    targetDeliveries: levelConfig.targetDeliveries,
    integrity: MAX_INTEGRITY,
    maxIntegrity: MAX_INTEGRITY,
    activeNodeIndex,
    weftRailY: levelConfig.weftRailY ?? WEFT_RAIL_Y,
    screwNodes: levelConfig.screwNodes.map((node) => ({
      ...node,
      angle: 0,
      angularVelocity: 0
    })),
    shuttleWeft: {
      x: startNode.x,
      y: levelConfig.weftRailY ?? WEFT_RAIL_Y,
      targetNodeIndex: activeNodeIndex,
      carryingParcel: false,
      bobPhase: 0
    },
    barriers: levelConfig.barriers.map((barrier) => ({
      ...barrier,
      phaseTime: barrier.initialOffset ?? 0,
      phaseIndex: 0,
      currentPhase: "red",
      phaseProgress: 0,
      warningSoon: false
    })),
    warpThreads: levelConfig.warpThreads.map((thread) => ({
      ...thread,
      x: thread.baseX,
      y: thread.baseY,
      phase: thread.phaseOffset ?? 0
    })),
    cisterns: levelConfig.cisterns.map((cistern) => ({
      ...cistern,
      filled: 0
    })),
    intakeVat: {
      ...levelConfig.intakeVat
    },
    parcel: null,
    respawnTimer: 0.15,
    particles: [],
    feedbackBanner: {
      text: levelConfig.introHint ?? "",
      tone: "info",
      timer: 3.2
    },
    input: {
      rotateDir: 0, // +1 clockwise/lift, -1 counter-clockwise/lower
      wheelImpulse: 0,
      dragAngularDelta: 0,
      shuttleMoveDir: 0 // -1 left, +1 right
    },
    stats: {
      spills: 0,
      totalRotations: 0,
      levelTimes: options.levelTimes ? { ...options.levelTimes } : {}
    }
  };
  initBarriers(state);
  return state;
}

/**
 * Emits a brief HUD feedback banner message.
 */
export function setFeedback(state, text, tone = "info", duration = 2.0) {
  state.feedbackBanner.text = text;
  state.feedbackBanner.tone = tone;
  state.feedbackBanner.timer = duration;
}
