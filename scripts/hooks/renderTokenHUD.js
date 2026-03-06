import { MODULE_ID } from "../consts.js";
import { adjustHUDPosition } from "../hud.js";

Hooks.on("renderTokenHUD", (hud, html) => {
  const scene = game.scenes.current;
  const isSceneIsometric = scene.getFlag(MODULE_ID, "isometricEnabled");
  const isometricWorldEnabled = game.settings.get(
    MODULE_ID,
    "worldIsometricFlag",
  );

  if (isometricWorldEnabled && isSceneIsometric) {
    requestAnimationFrame(() => adjustHUDPosition(hud, html));
  }
});
