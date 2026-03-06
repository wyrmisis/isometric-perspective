import { updateIsometricConstants } from "../consts.js";
import { applyBackgroundTransformation } from "../transform.js";

Hooks.on("canvasResize", (canvas) => {
  const scene = canvas.scene;
  if (!scene) return;

  const isSceneIsometric = scene.getFlag(MODULE_ID, "isometricEnabled");
  const shouldTransformBackground =
    scene.getFlag(MODULE_ID, "isometricBackground") ?? false;
  const projectionType =
    scene.getFlag(MODULE_ID, "projectionType") ?? DEFAULT_PROJECTION;

  updateIsometricConstants(projectionType);

  if (isSceneIsometric && shouldTransformBackground) {
    applyBackgroundTransformation(
      scene,
      isSceneIsometric,
      shouldTransformBackground,
    );
  }

  // debug print
  if (DEBUG_PRINT) console.debug("Hooks.on canvasResize");
});
