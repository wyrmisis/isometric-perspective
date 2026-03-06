import {
  parseCustomProjection,
  updateCustomProjection,
  updateIsometricConstants,
} from "../consts.js";
import {
  applyBackgroundTransformation,
  applyIsometricPerspective,
} from "../transform.js";

Hooks.on("updateScene", (scene, changes) => {
  if (scene.id !== canvas.scene?.id) return;

  if (
    changes.img ||
    changes.background?.offsetX !== undefined ||
    changes.background?.offsetY !== undefined ||
    changes.flags?.[MODULE_ID]?.isometricEnabled !== undefined ||
    changes.flags?.[MODULE_ID]?.isometricBackground !== undefined ||
    changes.flags?.[MODULE_ID]?.projectionType !== undefined ||
    changes.grid !== undefined ||
    changes.gridType !== undefined ||
    changes.gridSize !== undefined
  ) {
    const isIsometric = scene.getFlag(MODULE_ID, "isometricEnabled");
    const shouldTransformBackground =
      scene.getFlag(MODULE_ID, "isometricBackground") ?? false;
    const projectionType =
      scene.getFlag(MODULE_ID, "projectionType") ?? DEFAULT_PROJECTION;

    // logic for custom projection
    if (projectionType === "Custom Projection") {
      const customProjectionValue = scene.getFlag(
        MODULE_ID,
        "customProjection",
      );
      if (customProjectionValue) {
        try {
          const parsedCustom = parseCustomProjection(customProjectionValue);
          updateCustomProjection(parsedCustom);
        } catch (error) {
          console.error("Error parsing custom projection:", error);
        }
      }
    }

    requestAnimationFrame(() => {
      updateIsometricConstants(projectionType);
      applyIsometricPerspective(scene, isIsometric);
      applyBackgroundTransformation(
        scene,
        isIsometric,
        shouldTransformBackground,
      );
    });
  }
});
