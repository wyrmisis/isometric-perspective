import { MODULE_ID } from "../consts.js";
import { applyIsometricTransformation } from "../transform.js";

Hooks.on("createToken", (tokenDocument) => {
  const token = canvas.tokens.get(tokenDocument.id);
  if (!token) return;
  const isSceneIsometric = token.scene.getFlag(MODULE_ID, "isometricEnabled");
  applyIsometricTransformation(token, isSceneIsometric);
  if (DEBUG_PRINT) console.debug("Hooks.on token.js createToken");
});
