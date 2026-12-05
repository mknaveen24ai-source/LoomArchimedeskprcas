import { circleSegmentIntersect } from "./collisions.js";
import { spillParcel } from "./parcels.js";

/**
 * Computes endpoints of a moving tangled warp thread segment.
 */
export function getWarpThreadSegment(thread) {
  const half = thread.halfLength ?? 32;
  const angle = thread.angle ?? 0;
  const dx = Math.cos(angle) * half;
  const dy = Math.sin(angle) * half;
  return {
    x1: thread.x - dx,
    y1: thread.y - dy,
    x2: thread.x + dx,
    y2: thread.y + dy
  };
}

/**
 * Updates moving tangled warp thread positions and checks parcel snag collisions.
 */
export function updateWarpThreads(state, dt) {
  if (!state.warpThreads || state.warpThreads.length === 0) {
    return null;
  }

  for (const thread of state.warpThreads) {
    if (!thread.active) {
      continue;
    }
    thread.phase += (thread.speed ?? 1.6) * dt;
    thread.x = thread.baseX + Math.sin(thread.phase) * (thread.ampX ?? 0);
    thread.y = thread.baseY + Math.cos(thread.phase * (thread.yFreqRatio ?? 1)) * (thread.ampY ?? 0);
  }

  const parcel = state.parcel;
  if (!parcel) {
    return null;
  }

  for (const thread of state.warpThreads) {
    if (!thread.active) {
      continue;
    }
    const seg = getWarpThreadSegment(thread);
    const hit = circleSegmentIntersect(
      parcel.x,
      parcel.y,
      Math.max(4, parcel.radius - 3),
      seg.x1,
      seg.y1,
      seg.x2,
      seg.y2,
      thread.thickness ?? 8
    );

    if (hit) {
      spillParcel(state, "Snagged by tangled warp threads!", "#ff7e5f");
      return "warp_snag";
    }
  }

  return null;
}
