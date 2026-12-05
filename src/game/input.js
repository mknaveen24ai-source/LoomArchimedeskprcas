import { CANVAS_HEIGHT, CANVAS_WIDTH, GAME_STATUS } from "./constants.js";
import { pointInCircle, pointInRect } from "./collisions.js";
import { selectScrewNode, shiftShuttleNode } from "./shuttleWeft.js";

/**
 * Converts client pointer coordinates to logical 960x600 canvas coordinates.
 */
export function clientToCanvas(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_WIDTH / Math.max(rect.width, 1);
  const scaleY = CANVAS_HEIGHT / Math.max(rect.height, 1);
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY
  };
}

/**
 * Finds the screw node crank hub or shaft hit by pointer coordinates.
 */
export function hitTestScrewNode(state, x, y) {
  for (let i = 0; i < state.screwNodes.length; i += 1) {
    const node = state.screwNodes[i];
    const hubY = state.weftRailY;
    if (pointInCircle(x, y, node.x, hubY, node.radius + 14)) {
      return i;
    }
    if (pointInRect(x, y, node.x - 28, node.topY - 10, 56, node.bottomY - node.topY + 20)) {
      return i;
    }
  }
  return -1;
}

/**
 * Attaches keyboard, mouse drag, click, and wheel handlers to the game canvas.
 */
export function attachInputHandlers(canvas, getState, callbacks) {
  const heldKeys = new Set();
  const pointerState = {
    dragging: false,
    nodeIndex: -1,
    lastAngle: 0,
    lastY: 0,
    dragMode: "circular"
  };

  function syncHeldRotate() {
    const state = getState();
    const up = heldKeys.has("KeyW") || heldKeys.has("ArrowUp") || heldKeys.has("KeyE");
    const down = heldKeys.has("KeyS") || heldKeys.has("ArrowDown") || heldKeys.has("KeyQ");
    state.input.rotateDir = (up ? 1 : 0) - (down ? 1 : 0);
  }

  function onKeyDown(event) {
    const state = getState();
    const code = event.code;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(code)) {
      event.preventDefault();
    }

    if (code === "KeyR") {
      heldKeys.clear();
      callbacks.onRestart?.();
      return;
    }

    if (code === "KeyM") {
      callbacks.onToggleMute?.();
      return;
    }

    if (code === "Space" || code === "Enter") {
      if (state.status !== GAME_STATUS.PLAYING) {
        callbacks.onPrimaryAction?.();
        return;
      }
    }

    if (state.status !== GAME_STATUS.PLAYING) {
      return;
    }

    if (!event.repeat) {
      if (code === "KeyA" || code === "ArrowLeft") {
        shiftShuttleNode(state, -1);
      } else if (code === "KeyD" || code === "ArrowRight") {
        shiftShuttleNode(state, 1);
      } else if (code === "Tab") {
        const next = (state.activeNodeIndex + 1) % state.screwNodes.length;
        selectScrewNode(state, next);
      } else if (code === "Digit1") {
        selectScrewNode(state, 0);
      } else if (code === "Digit2") {
        selectScrewNode(state, 1);
      } else if (code === "Digit3") {
        selectScrewNode(state, 2);
      }
    }

    heldKeys.add(code);
    syncHeldRotate();
  }

  function onKeyUp(event) {
    heldKeys.delete(event.code);
    syncHeldRotate();
  }

  function onPointerDown(event) {
    const state = getState();
    const pos = clientToCanvas(canvas, event.clientX, event.clientY);

    if (state.status !== GAME_STATUS.PLAYING) {
      callbacks.onPrimaryAction?.();
      return;
    }

    // Check clicking directly along the shuttle-weft rail to select nearest node
    const hitIndex = hitTestScrewNode(state, pos.x, pos.y);
    if (hitIndex >= 0) {
      selectScrewNode(state, hitIndex);
      const node = state.screwNodes[hitIndex];
      const hubY = state.weftRailY;
      const distToHub = Math.hypot(pos.x - node.x, pos.y - hubY);
      pointerState.dragging = true;
      pointerState.nodeIndex = hitIndex;
      pointerState.lastAngle = Math.atan2(pos.y - hubY, pos.x - node.x);
      pointerState.lastY = pos.y;
      pointerState.dragMode = distToHub <= node.radius + 14 ? "circular" : "vertical";
      canvas.setPointerCapture?.(event.pointerId);
      return;
    }

    // Clicking near the shuttle-weft rail jumps to nearest screw node
    if (Math.abs(pos.y - state.weftRailY) <= 34) {
      let bestIdx = 0;
      let bestDist = Infinity;
      state.screwNodes.forEach((n, idx) => {
        const d = Math.abs(pos.x - n.x);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      selectScrewNode(state, bestIdx);
    }
  }

  function onPointerMove(event) {
    if (!pointerState.dragging) {
      return;
    }
    const state = getState();
    if (state.status !== GAME_STATUS.PLAYING) {
      return;
    }
    const node = state.screwNodes[pointerState.nodeIndex];
    if (!node) {
      return;
    }

    const pos = clientToCanvas(canvas, event.clientX, event.clientY);
    if (pointerState.dragMode === "circular") {
      const hubY = state.weftRailY;
      const angle = Math.atan2(pos.y - hubY, pos.x - node.x);
      let delta = angle - pointerState.lastAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      pointerState.lastAngle = angle;
      state.input.dragAngularDelta += delta * 2.2;
    } else {
      const dy = pointerState.lastY - pos.y;
      pointerState.lastY = pos.y;
      state.input.dragAngularDelta += dy * 0.085;
    }
  }

  function onPointerUp(event) {
    if (pointerState.dragging) {
      pointerState.dragging = false;
      canvas.releasePointerCapture?.(event.pointerId);
    }
  }

  function onWheel(event) {
    const state = getState();
    if (state.status !== GAME_STATUS.PLAYING) {
      return;
    }
    event.preventDefault();
    const pos = clientToCanvas(canvas, event.clientX, event.clientY);
    const hitIndex = hitTestScrewNode(state, pos.x, pos.y);
    if (hitIndex >= 0) {
      selectScrewNode(state, hitIndex);
    }
    // Scrolling up lifts clockwise (+), scrolling down reverses (-)
    const impulse = Math.sign(-event.deltaY) * 0.36;
    state.input.wheelImpulse += impulse;
  }

  function onBlur() {
    heldKeys.clear();
    const state = getState();
    state.input.rotateDir = 0;
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  return () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", onBlur);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerUp);
    canvas.removeEventListener("wheel", onWheel);
  };
}
