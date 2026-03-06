import { MODULE_ID } from "./consts.js";
import { PROJECTION_TYPES, DEFAULT_PROJECTION } from "./projection-types.js";
import { calculateDepthValue } from "./depth-calculations.js";

/* ==========================================================================
 * Setup
 * ========================================================================== */

/**
 * Register automatic depth sorting functionality for isometric scenes
 * Sets up hooks to automatically update token and tile depth values based on position
 */
export function registerSortingConfig() {
  // There isn't a sort method on v11. Needs another way to sort.
  if (game.version.startsWith("11")) return;

  // No sense doing something the user didn't ask for.
  const isometricWorldEnabled = game.settings.get(
    MODULE_ID,
    "worldIsometricFlag",
  );
  const enableAutoSorting = game.settings.get(MODULE_ID, "enableAutoSorting");
  if (!isometricWorldEnabled || !enableAutoSorting) return;

  // Everything looks good; let's register some hooks.
  registerSortingHooks();
}

/**
 * Register Foundry hooks for dynamic depth sorting
 */
function registerSortingHooks() {
  // === Canvas hooks ==========================================================
  Hooks.on("canvasReady", () => {
    applyDepthSortingToAll();
  });

  // === Token hooks ===========================================================
  Hooks.on("createToken", (tokenDocument) => {
    doDepthUpdate(canvas.tokens.get(tokenDocument.id));
  });
  Hooks.on("updateToken", async (tokenDocument, change) => {
    if (!("x" in change || "y" in change || "elevation" in change)) return;
    doDepthUpdate(canvas.tokens.get(tokenDocument.id));
  });

  // === Tile hooks ============================================================
  Hooks.on("createTile", (tileDocument) => {
    doDepthUpdate(canvas.tiles.get(tileDocument.id));
  });
  Hooks.on("updateTile", (tileDocument, change) => {
    if (!("x" in change || "y" in change || "elevation" in change)) return;
    doDepthUpdate(canvas.tiles.get(tileDocument.id));
  });
}

/* ==========================================================================
 * Calculations and Updates
 * ========================================================================== */

/**
 * Perform a depth sorting update on a placeable object
 *
 * @param {Token|Tile} placeable - The canvas object to update
 */
async function doDepthUpdate(placeable) {
  if (!placeable) return;

  const anim = CanvasAnimation.getAnimation(placeable.animationName);
  if (anim?.promise) await anim.promise;

  updateIsometricDepthSorting(
    placeable,
    placeable.scene?.getFlag(MODULE_ID, "isometricEnabled"),
  );
}

/**
 * Calculate the isometric elevation value for a canvas object
 * Takes into account the object's position, elevation, and projection type
 * Uses the center point for multi-space tokens/tiles for accurate depth sorting
 *
 * @param {Token|Tile} object - The canvas object (token or tile) to calculate elevation for
 * @returns {number} The calculated elevation value for depth sorting
 */
export function calculateIsometricElevation(object) {
  const doc = object.document;
  const currentProjection =
    game.scenes.current.getFlag(MODULE_ID, "projectionType") ??
    DEFAULT_PROJECTION;
  const ratio = PROJECTION_TYPES[currentProjection].ratio;
  const elevation = doc.elevation || 0;
  const isToken = object instanceof Token;
  const { x, y } = object.getCenterPoint
    ? object.getCenterPoint()
    : { x: doc.x, y: doc.y };

  // Normalize pixel coordinates to grid coordinates
  const gridSize = canvas.scene.grid.size;
  const gridX = x / gridSize;
  const gridY = y / gridSize;

  // Calculate scene dimensions in grid units for offset
  const sceneGridWidth = canvas.scene.width / gridSize;
  const sceneGridHeight = canvas.scene.height / gridSize;

  // Add offset to ensure positive values
  const offset = sceneGridWidth * ratio + sceneGridHeight;

  const result =
    calculateDepthValue(gridX, gridY, elevation, ratio, isToken) + offset;

  // Debug logging
  const debugEnabled = game.settings.get(MODULE_ID, "debug");
  if (debugEnabled) {
    console.debug(
      `isometric-perspective | Automatic Sorting | ${isToken ? "Token" : "Tile"} "${doc.name || doc.id}":`,
    );
    console.debug(
      `  Pixel: (${x.toFixed(0)}, ${y.toFixed(0)}), Grid: (${gridX.toFixed(1)}, ${gridY.toFixed(1)}), Elev: ${elevation}`,
    );
    console.debug(`  Depth: ${result.toFixed(2)} (higher = renders in front)`);
  }

  return result;
}

/**
 * Update the depth sorting properties for a single canvas object
 * Applies isometric depth sorting if enabled, otherwise resets to Foundry defaults
 *
 * @param {Token|Tile} object - The canvas object to update
 * @param {boolean} isSceneIsometric - Whether the current scene has isometric mode enabled
 */
export function updateIsometricDepthSorting(object, isSceneIsometric) {
  if (!object.mesh) return;

  const isometricWorldEnabled = game.settings.get(
    MODULE_ID,
    "worldIsometricFlag",
  );
  const autoSortingEnabled = game.settings.get(MODULE_ID, "enableAutoSorting");

  if (isometricWorldEnabled && isSceneIsometric && autoSortingEnabled) {
    object.mesh.elevation = calculateIsometricElevation(object);
    object.mesh.sortLayer = PrimaryCanvasGroup.SORT_LAYERS.TILES;
  } else {
    // Reset to standard Foundry behavior
    object.mesh.elevation = object.document.elevation || 0;

    // Restore default sortLayers
    if (object instanceof Token) {
      object.mesh.sortLayer = PrimaryCanvasGroup.SORT_LAYERS.TOKENS;
    } else if (object instanceof Tile) {
      object.mesh.sortLayer = PrimaryCanvasGroup.SORT_LAYERS.TILES;
    }
  }
}

/**
 * Apply depth sorting to all tokens and tiles on the current canvas
 * Updates all placeables and marks the primary canvas group for re-sorting
 */
export function applyDepthSortingToAll() {
  const scene = canvas.scene;
  const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");

  if (!scene || !canvas.ready) return;

  // Update all tokens
  canvas.tokens.placeables.forEach((token) => {
    updateIsometricDepthSorting(token, isSceneIsometric);
  });

  // Update all tiles
  canvas.tiles.placeables.forEach((tile) => {
    updateIsometricDepthSorting(tile, isSceneIsometric);
  });

  // Force a sort update on the primary canvas group
  if (canvas.primary) {
    canvas.primary.sortDirty = true;
  }
}
