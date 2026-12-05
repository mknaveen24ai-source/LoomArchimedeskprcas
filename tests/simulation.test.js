import test from "node:test";
import assert from "node:assert/strict";

import { GAME_STATUS } from "../src/game/constants.js";
import { createGameSession } from "../src/game/engine.js";
import { getBarrierStatus } from "../src/game/barriers.js";
import { selectScrewNode } from "../src/game/shuttleWeft.js";
import { circleSegmentIntersect } from "../src/game/collisions.js";
import { getWarpThreadSegment } from "../src/game/warpThreads.js";

function advanceUntil(session, predicate, maxSteps = 800, dt = 0.04) {
  for (let i = 0; i < maxSteps; i += 1) {
    if (predicate(session.getState())) {
      return true;
    }
    session.step(dt);
  }
  return predicate(session.getState());
}

/**
 * Automated smart player bot for verifying Level 1 and Level 2 win paths.
 */
function playUntilStatus(session, targetStatus, maxSteps = 2600, dt = 0.04) {
  for (let step = 0; step < maxSteps; step += 1) {
    const state = session.getState();
    if (state.status === targetStatus) {
      return true;
    }

    const parcel = state.parcel;
    if (!parcel) {
      state.input.rotateDir = 0;
      session.step(dt);
      continue;
    }

    if (parcel.mode === "screw" && state.screwNodes[parcel.nodeIndex]?.isIntake) {
      selectScrewNode(state, parcel.nodeIndex);
      state.input.rotateDir = 1;
    } else if (parcel.mode === "shuttle") {
      // Pick first cistern node whose barrier is cyan/passable and bridge is clear
      const cisternIndices = state.screwNodes
        .map((n, idx) => (n.canLiftToCistern ? idx : -1))
        .filter((idx) => idx >= 0);

      let chosen = cisternIndices[0];
      for (const idx of cisternIndices) {
        const barrier = state.barriers[cisternIndices.indexOf(idx)];
        if (barrier && barrier.currentPhase === "cyan" && !barrier.warningSoon) {
          chosen = idx;
          break;
        }
      }

      // Only depart Node 1 when bridge warp is safely clear above the rail
      const bridgeThread = state.warpThreads.find((t) => t.active && t.id === "warp-bridge");
      const atIntakeNode = Math.abs(parcel.x - state.screwNodes[0].x) < 6;
      const bridgeClearToStart = !bridgeThread || bridgeThread.y < 272;

      if (atIntakeNode && !bridgeClearToStart) {
        selectScrewNode(state, 0);
        state.input.rotateDir = 0;
      } else {
        selectScrewNode(state, chosen);
        const barrierIdx = cisternIndices.indexOf(chosen);
        const barrier = state.barriers[barrierIdx];
        const safeToEnter = barrier ? barrier.currentPhase === "cyan" && !barrier.warningSoon : true;
        state.input.rotateDir = Math.abs(state.shuttleWeft.x - state.screwNodes[chosen].x) < 5 && safeToEnter ? 1 : 0;
      }
    } else if (parcel.mode === "screw") {
      // Climbing a cistern lift screw
      const cisternIndices = state.screwNodes
        .map((n, idx) => (n.canLiftToCistern ? idx : -1))
        .filter((idx) => idx >= 0);
      const barrierIdx = cisternIndices.indexOf(parcel.nodeIndex);
      const barrier = state.barriers[barrierIdx];

      const warpAhead = state.warpThreads.some((thread) => {
        if (!thread.active) return false;
        const sameColumn = Math.abs(thread.x - parcel.x) < 54;
        const inFront = parcel.y > thread.y - 12 && parcel.y < thread.y + 52;
        if (sameColumn && inFront) return true;
        const seg = getWarpThreadSegment(thread);
        return circleSegmentIntersect(
          parcel.x,
          parcel.y - 24,
          parcel.radius + 10,
          seg.x1,
          seg.y1,
          seg.x2,
          seg.y2,
          thread.thickness ?? 8
        );
      });

      const nearBarrier = barrier && parcel.y <= barrier.y + barrier.height + 36 && parcel.y >= barrier.y - 6;
      const barrierSafe = !barrier || (getBarrierStatus(barrier).passable && !barrier.warningSoon);

      if (warpAhead || (nearBarrier && !barrierSafe)) {
        state.input.rotateDir = -0.35; // gentle hold/reverse
      } else {
        state.input.rotateDir = 1;
      }
    }

    session.step(dt);
  }
  return session.getState().status === targetStatus;
}

test("Level 1 has two-node archimedes, zero active warp threads, and completes cleanly", () => {
  const session = createGameSession({ initialLevel: 1, startOnTitle: true });
  assert.equal(session.getState().status, GAME_STATUS.TITLE);

  session.handlePrimaryAction();
  const s1 = session.getState();
  assert.equal(s1.status, GAME_STATUS.PLAYING);
  assert.equal(s1.screwNodes.length, 2);
  assert.equal(s1.warpThreads.filter((w) => w.active).length, 0);

  const cleared = playUntilStatus(session, GAME_STATUS.LEVEL_CLEAR, 1800, 0.04);
  assert.equal(cleared, true, "Automated player should clear Level 1");
  assert.equal(session.getState().deliveredCount, 3);
});

test("Level 2 activates moving tangled warp threads and achieves full victory", () => {
  const session = createGameSession({ initialLevel: 1, startOnTitle: false });
  assert.equal(playUntilStatus(session, GAME_STATUS.LEVEL_CLEAR, 1800, 0.04), true);

  session.handlePrimaryAction();
  const s2 = session.getState();
  assert.equal(s2.level, 2);
  assert.equal(s2.status, GAME_STATUS.PLAYING);
  assert.equal(s2.screwNodes.length, 3);
  assert.ok(s2.warpThreads.filter((w) => w.active).length >= 3);

  const initialWarps = s2.warpThreads.map((w) => ({ x: w.x, y: w.y }));
  session.step(0.05);
  session.step(0.05);
  const moved = s2.warpThreads.some(
    (w, i) => Math.abs(w.x - initialWarps[i].x) > 0.01 || Math.abs(w.y - initialWarps[i].y) > 0.01
  );
  assert.equal(moved, true, "Tangled warp threads must actively move in Level 2");

  const won = playUntilStatus(session, GAME_STATUS.WON, 3200, 0.04);
  assert.equal(won, true, "Automated player should complete Level 2 Victory");
  assert.equal(session.getState().deliveredCount, 5);
});

test("Three spills trigger LOSE state and instant restart restores clean state", () => {
  const session = createGameSession({ initialLevel: 1, startOnTitle: false });
  const state = session.getState();

  // Force 3 spills by ramming parcel into RED sealed barrier
  for (let attempt = 0; attempt < 3; attempt += 1) {
    assert.equal(advanceUntil(session, (s) => Boolean(s.parcel), 30), true);
    const s = session.getState();
    // Place parcel directly at Node 2 below barrier while forcing barrier into RED
    s.barriers[0].phaseTime = 0.2;
    s.barriers[0].currentPhase = "red";
    s.activeNodeIndex = 1;
    s.shuttleWeft.x = s.screwNodes[1].x;
    s.shuttleWeft.targetNodeIndex = 1;
    s.parcel.mode = "screw";
    s.parcel.nodeIndex = 1;
    s.parcel.x = s.screwNodes[1].x;
    s.parcel.y = s.barriers[0].y + s.barriers[0].height + 2;
    s.input.rotateDir = 1;
    session.step(0.04);
  }

  assert.equal(session.getState().integrity, 0);
  assert.equal(session.getState().status, GAME_STATUS.LOST);

  // Instant restart
  const restarted = session.restartLevel(1);
  assert.equal(restarted.status, GAME_STATUS.PLAYING);
  assert.equal(restarted.integrity, 3);
  assert.equal(restarted.deliveredCount, 0);
  assert.equal(restarted.elapsed, 0);
  assert.equal(state !== restarted, true);
});
