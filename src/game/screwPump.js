import { SCREW_CRANK_SPEED, SCREW_LIFT_RATE } from "./constants.js";

/**
 * Computes combined normalized crank input (-1..+1+impulse) for the active screw node.
 */
export function computeCrankInput(input, dt) {
  const keyDir = input.rotateDir || 0;
  const wheelTerm = input.wheelImpulse ? input.wheelImpulse / Math.max(dt, 0.016) : 0;
  const dragTerm = input.dragAngularDelta ? input.dragAngularDelta / (SCREW_CRANK_SPEED * Math.max(dt, 0.016)) : 0;

  // Clear one-frame impulses after reading
  input.wheelImpulse = 0;
  input.dragAngularDelta = 0;

  const combined = keyDir + wheelTerm + dragTerm;
  return Math.max(-2.2, Math.min(2.2, combined));
}

/**
 * Updates screw-pump rotation angles and lifts/lowers any water parcel riding the active screw.
 */
export function updateScrewPumps(state, dt, speedMultiplier = 1) {
  const crank = computeCrankInput(state.input, dt);
  const activeIndex = state.activeNodeIndex;

  for (let i = 0; i < state.screwNodes.length; i += 1) {
    const node = state.screwNodes[i];
    if (i === activeIndex && Math.abs(crank) > 0.001) {
      node.angularVelocity = crank * SCREW_CRANK_SPEED;
      state.stats.totalRotations += Math.abs(node.angularVelocity * dt);
    } else {
      // Smooth angular damping when released
      node.angularVelocity *= Math.max(0, 1 - dt * 10);
      if (Math.abs(node.angularVelocity) < 0.02) {
        node.angularVelocity = 0;
      }
    }
    node.angle += node.angularVelocity * dt;
  }

  const parcel = state.parcel;
  if (!parcel) {
    return;
  }

  const activeNode = state.screwNodes[activeIndex];
  const shuttleAtActive = Math.abs(state.shuttleWeft.x - activeNode.x) <= 6;

  // Transition from shuttle carriage onto a cistern-lift screw when cranking upward
  if (
    parcel.mode === "shuttle" &&
    shuttleAtActive &&
    activeNode.canLiftToCistern &&
    crank > 0.05
  ) {
    parcel.mode = "screw";
    parcel.nodeIndex = activeIndex;
    parcel.x = activeNode.x;
    parcel.y = state.weftRailY - 2;
    state.shuttleWeft.carryingParcel = false;
  }

  // Transition from shuttle carriage back down an intake screw if cranking downward
  if (
    parcel.mode === "shuttle" &&
    shuttleAtActive &&
    activeNode.isIntake &&
    crank < -0.05
  ) {
    parcel.mode = "screw";
    parcel.nodeIndex = activeIndex;
    parcel.x = activeNode.x;
    parcel.y = state.weftRailY + 2;
    state.shuttleWeft.carryingParcel = false;
  }

  if (parcel.mode !== "screw") {
    return;
  }

  const node = state.screwNodes[parcel.nodeIndex];
  if (!node || parcel.nodeIndex !== activeIndex) {
    return;
  }

  const deltaY = -crank * SCREW_LIFT_RATE * speedMultiplier * dt;
  parcel.y += deltaY;
  // Subtle helical wobble along screw flutes
  parcel.x = node.x + Math.sin(node.angle * 2 + parcel.y * 0.08) * 5;

  const minY = node.topY;
  const maxY = node.bottomY;

  if (parcel.y > maxY) {
    parcel.y = maxY;
  }

  // Dock onto the shuttle-weft rail if reaching weftRailY on an intake screw
  if (node.isIntake && parcel.y <= state.weftRailY) {
    parcel.y = state.weftRailY;
    parcel.x = node.x;
    if (Math.abs(state.shuttleWeft.x - node.x) <= 8) {
      parcel.mode = "shuttle";
      state.shuttleWeft.x = node.x;
      state.shuttleWeft.carryingParcel = true;
    } else {
      // Summon shuttle carriage to receive the parcel
      state.shuttleWeft.targetNodeIndex = parcel.nodeIndex;
    }
    return;
  }

  // If reversing a cistern screw back down to the shuttle-weft rail
  if (node.canLiftToCistern && !node.isIntake && parcel.y >= state.weftRailY) {
    parcel.y = state.weftRailY;
    parcel.x = node.x;
    if (Math.abs(state.shuttleWeft.x - node.x) <= 8) {
      parcel.mode = "shuttle";
      state.shuttleWeft.x = node.x;
      state.shuttleWeft.carryingParcel = true;
    }
    return;
  }

  if (parcel.y < minY) {
    parcel.y = minY;
  }
}
