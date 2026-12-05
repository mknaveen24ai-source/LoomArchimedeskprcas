import test from "node:test";
import assert from "node:assert/strict";

import { initBarriers, updateBarriers, getBarrierStatus } from "../src/game/barriers.js";
import { circleRectIntersect, circleSegmentIntersect } from "../src/game/collisions.js";
import { createGameState } from "../src/game/state.js";
import { updateScrewPumps } from "../src/game/screwPump.js";
import { selectScrewNode, updateShuttleWeft } from "../src/game/shuttleWeft.js";
import { spawnParcel } from "../src/game/parcels.js";
import { LEVEL_1 } from "../src/levels/level1.js";

test("phase barrier cycles deterministically through red, amber, and cyan", () => {
  const barrier = {
    id: "test-barrier",
    phaseTime: 0,
    phaseIndex: 0,
    currentPhase: "red",
    phaseProgress: 0,
    warningSoon: false,
    phaseDurations: { red: 2.0, amber: 1.0, cyan: 3.0 }
  };
  const mockState = { barriers: [barrier] };
  initBarriers(mockState);

  updateBarriers(mockState, 0.5);
  assert.equal(barrier.currentPhase, "red");
  assert.equal(getBarrierStatus(barrier).passable, false);

  const amberTransitions = updateBarriers(mockState, 1.7); // total 2.2s -> amber
  assert.equal(amberTransitions.length, 1);
  assert.equal(barrier.currentPhase, "amber");
  assert.equal(getBarrierStatus(barrier).passable, true);
  assert.equal(getBarrierStatus(barrier).speedMultiplier, 0.65);

  updateBarriers(mockState, 1.2); // total 3.4s -> cyan
  assert.equal(barrier.currentPhase, "cyan");
  assert.equal(getBarrierStatus(barrier).passable, true);
  assert.equal(getBarrierStatus(barrier).speedMultiplier, 1.0);

  updateBarriers(mockState, 2.1); // total 5.5s -> near end of cyan -> warningSoon
  assert.equal(barrier.currentPhase, "cyan");
  assert.equal(barrier.warningSoon, true);

  updateBarriers(mockState, 0.6); // total 6.1s -> wraps back to red
  assert.equal(barrier.currentPhase, "red");
});

test("screw-pump rotation lifts and reverses parcel within bounds", () => {
  const state = createGameState(LEVEL_1);
  spawnParcel(state);
  const startY = state.parcel.y;

  state.input.rotateDir = 1;
  for (let i = 0; i < 15; i += 1) {
    updateScrewPumps(state, 0.04);
  }
  assert.ok(state.parcel.y < startY, "Clockwise cranking should lift water parcel upward");
  assert.ok(state.screwNodes[0].angle > 0, "Screw angle should advance clockwise");

  const liftedY = state.parcel.y;
  state.input.rotateDir = -1;
  for (let i = 0; i < 6; i += 1) {
    updateScrewPumps(state, 0.04);
  }
  assert.ok(state.parcel.y > liftedY, "Counter-clockwise cranking should lower parcel");
});

test("shuttle-weft carriage transfers parcel from intake node to cistern lift node", () => {
  const state = createGameState(LEVEL_1);
  spawnParcel(state);
  state.input.rotateDir = 1;

  // Lift parcel up to the weft rail
  for (let i = 0; i < 50; i += 1) {
    updateScrewPumps(state, 0.04);
    updateShuttleWeft(state, 0.04);
  }
  assert.equal(state.parcel.mode, "shuttle");
  assert.equal(state.shuttleWeft.carryingParcel, true);

  // Switch active node to Node 2 and glide across
  selectScrewNode(state, 1);
  for (let i = 0; i < 40; i += 1) {
    updateShuttleWeft(state, 0.04);
  }
  assert.equal(Math.round(state.shuttleWeft.x), state.screwNodes[1].x);
  assert.equal(state.parcel.nodeIndex, 1);
});

test("sprite collision helpers detect AABB and tangled warp segment hits", () => {
  assert.equal(circleRectIntersect(100, 100, 12, 95, 95, 40, 20), true);
  assert.equal(circleRectIntersect(50, 50, 10, 100, 100, 40, 20), false);

  assert.equal(circleSegmentIntersect(200, 200, 10, 180, 200, 220, 200, 6), true);
  assert.equal(circleSegmentIntersect(200, 240, 10, 180, 200, 220, 200, 6), false);
});
