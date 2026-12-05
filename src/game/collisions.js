/**
 * Tests intersection between a circle sprite and an axis-aligned rectangle.
 */
export function circleRectIntersect(cx, cy, radius, rx, ry, rw, rh) {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= radius * radius;
}

/**
 * Computes shortest distance squared from a point to a line segment.
 */
export function pointSegmentDistanceSq(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy;
  if (lenSq === 0) {
    const dx = px - x1;
    const dy = py - y1;
    return dx * dx + dy * dy;
  }
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
  const projX = x1 + t * vx;
  const projY = y1 + t * vy;
  const dx = px - projX;
  const dy = py - projY;
  return dx * dx + dy * dy;
}

/**
 * Tests intersection between a circle sprite and a line segment (e.g. warp thread).
 */
export function circleSegmentIntersect(cx, cy, radius, x1, y1, x2, y2, thickness = 0) {
  const effectiveRadius = radius + thickness * 0.5;
  return pointSegmentDistanceSq(cx, cy, x1, y1, x2, y2) <= effectiveRadius * effectiveRadius;
}

/**
 * Tests whether a 2D point falls inside a circle.
 */
export function pointInCircle(px, py, cx, cy, radius) {
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= radius * radius;
}

/**
 * Tests whether a 2D point falls inside a rectangle.
 */
export function pointInRect(px, py, rx, ry, rw, rh) {
  return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
}
