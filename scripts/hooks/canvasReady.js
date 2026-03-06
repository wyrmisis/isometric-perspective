import {
  DEBUG_PRINT,
  MODULE_ID,
  parseCustomProjection,
  updateCustomProjection,
  updateIsometricConstants,
} from "../consts.js";
import {
  applyBackgroundTransformation,
  applyIsometricPerspective,
} from "../transform.js";

Hooks.on("canvasReady", async (canvas) => {
  const scene = canvas.scene;
  if (!scene) return;

  const isSceneIsometric = scene.getFlag(MODULE_ID, "isometricEnabled");
  const shouldTransformBackground =
    scene.getFlag(MODULE_ID, "isometricBackground") ?? false;
  let projectionType = scene.getFlag(MODULE_ID, "projectionType");

  // If no projection type is set, set the default
  if (!projectionType) {
    projectionType = DEFAULT_PROJECTION;
    await scene.setFlag(MODULE_ID, "projectionType", projectionType);
  }

  // logic to load and apply custom projection
  if (projectionType === "Custom Projection") {
    const customProjectionValue = scene.getFlag(MODULE_ID, "customProjection");
    if (customProjectionValue) {
      try {
        const parsedCustom = parseCustomProjection(customProjectionValue);
        updateCustomProjection(parsedCustom);
      } catch (error) {
        console.error("Error parsing custom projection:", error);
      }
    }
  }

  updateIsometricConstants(projectionType);
  applyIsometricPerspective(scene, isSceneIsometric);
  applyBackgroundTransformation(
    scene,
    isSceneIsometric,
    shouldTransformBackground,
  );

  // debug print
  if (DEBUG_PRINT) console.debug("Hooks.on canvasReady");
});
