// === Hooks ===================================================================
import "./hooks/init.settings.js";
import "./hooks/init.js";
import "./hooks/ready.js";

// --- Scenes ------------------------------------------------------------------
import "./hooks/renderSceneConfig.js";
import "./hooks/changeScene.js";
import "./hooks/updateScene.js";

// --- Canvas ------------------------------------------------------------------
import "./hooks/canvasReady.js";
import "./hooks/canvasResize.js";

// --- Tokens ------------------------------------------------------------------
import "./hooks/createToken.js";
import "./hooks/updateToken.js";
import "./hooks/refreshToken.js";
import "./hooks/deleteToken.js";
import "./hooks/renderTokenHUD.js";
import "./hooks/renderTokenConfig.js";

// --- Tiles -------------------------------------------------------------------
import "./hooks/createTile.js";
import "./hooks/updateTile.js";
import "./hooks/refreshTile.js";
import "./hooks/renderTileHUD.js";
import "./hooks/renderTileConfig.js";
