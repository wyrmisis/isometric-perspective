import { MODULE_ID } from "../consts.js";
import { applyIsometricTransformation } from "../transform.js";

Hooks.on("updateTile", (tileDocument, change) => {
  const tile = canvas.tiles.get(tileDocument.id);
  if (!tile) return;
  const scene = tile.scene;
  const isSceneIsometric = scene.getFlag(MODULE_ID, "isometricEnabled");
  if (
    "x" in change ||
    "y" in change ||
    "width" in change ||
    "height" in change ||
    "texture" in change
  )
    requestAnimationFrame(() =>
      applyIsometricTransformation(tile, isSceneIsometric),
    );
});
