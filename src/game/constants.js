export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 600;

export const PHASE_ORDER = Object.freeze(["red", "amber", "cyan"]);

export const PHASE_META = Object.freeze({
  red: {
    label: "RED · SEALED",
    shortLabel: "SEALED",
    color: "#e84a5f",
    glow: "rgba(232, 74, 95, 0.45)",
    passable: false,
    speedMultiplier: 0
  },
  amber: {
    label: "AMBER · SHIFTING",
    shortLabel: "SHIFTING",
    color: "#f5a623",
    glow: "rgba(245, 166, 35, 0.45)",
    passable: true,
    speedMultiplier: 0.65
  },
  cyan: {
    label: "CYAN · OPEN",
    shortLabel: "OPEN",
    color: "#38d6e8",
    glow: "rgba(56, 214, 232, 0.5)",
    passable: true,
    speedMultiplier: 1.0
  }
});

export const GAME_STATUS = Object.freeze({
  TITLE: "title",
  PLAYING: "playing",
  LEVEL_CLEAR: "level_clear",
  WON: "won",
  LOST: "lost"
});

export const PARCEL_RADIUS = 13;
export const WEFT_RAIL_Y = 310;
export const SCREW_CRANK_SPEED = 4.6; // radians/sec at full input
export const SCREW_LIFT_RATE = 148; // px/sec at unit crank input
export const SHUTTLE_SLIDE_SPEED = 360; // px/sec along shuttle-weft rail
export const MAX_INTEGRITY = 3;
export const RESPAWN_DELAY = 0.45;
