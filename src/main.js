import { CANVAS_HEIGHT, CANVAS_WIDTH } from "./game/constants.js";
import { createAudioController } from "./game/audio.js";
import { createGameSession } from "./game/engine.js";
import { attachInputHandlers } from "./game/input.js";
import { renderScene } from "./render/overlayRenderer.js";

function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = CANVAS_WIDTH * dpr;
  canvas.height = CANVAS_HEIGHT * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const session = createGameSession({ initialLevel: 1, startOnTitle: true });
  const audio = createAudioController();

  const btnLevel1 = document.getElementById("btn-level-1");
  const btnLevel2 = document.getElementById("btn-level-2");
  const btnMute = document.getElementById("btn-mute");
  const btnRestart = document.getElementById("btn-restart");

  function syncToolbarUi() {
    const state = session.getState();
    btnLevel1?.classList.toggle("is-active", state.level === 1);
    btnLevel2?.classList.toggle("is-active", state.level === 2);
    if (btnMute) {
      const muted = audio.isMuted();
      btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
      btnMute.setAttribute("aria-pressed", String(muted));
    }
  }

  function handleRestart(levelId) {
    session.restartLevel(levelId);
    syncToolbarUi();
    canvas.focus();
  }

  function handleToggleMute() {
    audio.toggleMute();
    syncToolbarUi();
  }

  btnLevel1?.addEventListener("click", () => handleRestart(1));
  btnLevel2?.addEventListener("click", () => handleRestart(2));
  btnRestart?.addEventListener("click", () => handleRestart());
  btnMute?.addEventListener("click", handleToggleMute);

  attachInputHandlers(canvas, () => session.getState(), {
    onRestart: () => handleRestart(),
    onToggleMute: handleToggleMute,
    onPrimaryAction: () => {
      session.handlePrimaryAction();
      syncToolbarUi();
    }
  });

  syncToolbarUi();

  let lastTimestamp = performance.now();
  function frame(now) {
    const dt = (now - lastTimestamp) / 1000;
    lastTimestamp = now;

    const events = session.step(dt);
    audio.handleEvents(events);
    renderScene(ctx, session.getState());
    syncToolbarUi();

    window.requestAnimationFrame(frame);
  }

  window.requestAnimationFrame(frame);
}

bootstrap();
