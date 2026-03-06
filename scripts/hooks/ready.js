import { MODULE_ID } from "../consts.js";
import { WelcomeScreen } from "../applications/WelcomeScreen.js";

Hooks.once("ready", async function () {
  if (game.settings.get(MODULE_ID, "showWelcome")) {
    const welcome = new WelcomeScreen();
    welcome.render(true);
  }
});
