import { LEVEL_1 } from "./level1.js";
import { LEVEL_2 } from "./level2.js";

export const LEVELS = [LEVEL_1, LEVEL_2];

export function getLevelConfig(levelId) {
  return LEVELS.find((lvl) => lvl.id === levelId) ?? LEVEL_1;
}
