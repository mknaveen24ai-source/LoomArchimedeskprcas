import { SHUTTLE_SLIDE_SPEED } from "./constants.js";

/**
 * Selects a target screw-pump node and commands the shuttle-weft carriage toward it.
 */
export function selectScrewNode(state, nodeIndex) {
  if (nodeIndex < 0 || nodeIndex >= state.screwNodes.length) {
    return false;
  }
  state.activeNodeIndex = nodeIndex;
  state.shuttleWeft.targetNodeIndex = nodeIndex;
  return true;
}

/**
 * Shifts the active node and shuttle carriage left (-1) or right (+1).
 */
export function shiftShuttleNode(state, delta) {
  const nextIndex = Math.max(
    0,
    Math.min(state.screwNodes.length - 1, state.activeNodeIndex + delta)
  );
  return selectScrewNode(state, nextIndex);
}

/**
 * Updates the shuttle-weft carriage position along the weft rail and moves any carried parcel.
 */
export function updateShuttleWeft(state, dt) {
  const shuttle = state.shuttleWeft;
  shuttle.bobPhase += dt * 4.5;

  const targetNode = state.screwNodes[shuttle.targetNodeIndex];
  if (!targetNode) {
    return;
  }

  const dx = targetNode.x - shuttle.x;
  const maxStep = SHUTTLE_SLIDE_SPEED * dt;

  if (Math.abs(dx) <= maxStep) {
    shuttle.x = targetNode.x;
  } else {
    shuttle.x += Math.sign(dx) * maxStep;
  }

  const parcel = state.parcel;
  if (!parcel) {
    shuttle.carryingParcel = false;
    return;
  }

  // If parcel is waiting at top of an intake screw and shuttle just arrived, dock it
  if (
    parcel.mode === "screw" &&
    state.screwNodes[parcel.nodeIndex]?.isIntake &&
    Math.abs(parcel.y - state.weftRailY) <= 4 &&
    Math.abs(shuttle.x - state.screwNodes[parcel.nodeIndex].x) <= 6
  ) {
    parcel.mode = "shuttle";
    parcel.x = shuttle.x;
    parcel.y = state.weftRailY;
    shuttle.carryingParcel = true;
    return;
  }

  if (parcel.mode === "shuttle") {
    shuttle.carryingParcel = true;
    parcel.x = shuttle.x;
    parcel.y = state.weftRailY + Math.sin(shuttle.bobPhase) * 1.5;
    // Keep parcel's nodeIndex aligned with nearest/target node when docked
    if (Math.abs(shuttle.x - targetNode.x) <= 4) {
      parcel.nodeIndex = shuttle.targetNodeIndex;
    }
  } else {
    shuttle.carryingParcel = false;
  }
}
