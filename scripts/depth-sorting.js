/**
 * Depth sorting system for isometric perspective rendering
 * Handles automatic sorting of tokens and tiles based on their position and elevation
 * to create proper visual depth in isometric scenes
 *
 * @module depth-sorting
 */

import { MODULE_ID } from "./main.js";
import { PROJECTION_TYPES, DEFAULT_PROJECTION } from "./projection-types.js";
import { calculateDepthValue } from "./depth-calculations.js";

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

  // Use center point for multi-space objects (tokens/tiles that occupy
  // multiple grid spaces). This ensures proper depth sorting for large tokens
  const center = object.getCenterPoint
    ? object.getCenterPoint()
    : { x: doc.x, y: doc.y };

  return calculateDepthValue(center.x, center.y, elevation, ratio, isToken);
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
  const depthSortingEnabled = game.settings.get(
    MODULE_ID,
    "enableDepthSorting",
  );

  if (isometricWorldEnabled && isSceneIsometric && depthSortingEnabled) {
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

/**
 * Register Foundry hooks for dynamic depth sorting
 * Listens for canvas ready, token/tile creation and updates to maintain proper sorting
 */
export function registerDepthSortingHooks() {
  Hooks.on("canvasReady", () => {
    applyDepthSortingToAll();
  });

  Hooks.on("createToken", (tokenDocument) => {
    const token = canvas.tokens.get(tokenDocument.id);
    if (!token) return;

    const scene = token.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");

    updateIsometricDepthSorting(token, isSceneIsometric);
  });

  Hooks.on("updateToken", (tokenDocument, change) => {
    // Only update if position or elevation changed
    if (!("x" in change || "y" in change || "elevation" in change)) return;

    const token = canvas.tokens.get(tokenDocument.id);
    if (!token) return;

    const scene = token.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");

    updateIsometricDepthSorting(token, isSceneIsometric);
  });

  Hooks.on("createTile", (tileDocument) => {
    const tile = canvas.tiles.get(tileDocument.id);
    if (!tile) return;

    const scene = tile.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");

    updateIsometricDepthSorting(tile, isSceneIsometric);
  });

  Hooks.on("updateTile", (tileDocument, change, options, userId) => {
    // Only update if position or elevation changed
    if (!("x" in change || "y" in change || "elevation" in change)) return;

    const tile = canvas.tiles.get(tileDocument.id);
    if (!tile) return;

    const scene = tile.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");

    updateIsometricDepthSorting(tile, isSceneIsometric);
  });
}

/**
 * Register module settings for depth sorting configuration
 * Adds a world-level setting to enable/disable depth-based sorting
 */
export function registerDepthSortingSettings() {
  game.settings.register(MODULE_ID, "enableDepthSorting", {
    name: "Enable Depth-Based Sorting",
    hint: "Automatically sort tokens and tiles based on their screen position for proper depth rendering in isometric scenes. Tokens and tiles will interleave based on their position, with elevation taking priority.",
    scope: "world",
    config: true,
    default: true,
    type: Boolean,
    requiresReload: true,
  });
}
