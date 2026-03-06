import { DEBUG_PRINT, MODULE_ID } from "../consts.js";
import { applyIsometricTransformation } from "../transform.js";

Hooks.on("refreshToken", (token) => {
  const isSceneIsometric = token.scene.getFlag(MODULE_ID, "isometricEnabled");
  applyIsometricTransformation(token, isSceneIsometric);

  if (DEBUG_PRINT) console.debug("Hooks.on token.js refreshToken");
});
