import { MODULE_ID } from "../consts.js";
import { applyIsometricTransformation } from "../transform.js";

Hooks.on("refreshTile", (tile) => {
  const scene = tile.scene;
  const isSceneIsometric = scene.getFlag(MODULE_ID, "isometricEnabled");
  applyIsometricTransformation(tile, isSceneIsometric);
});
