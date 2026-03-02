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
 * Configuration constants for isometric depth sorting
 * @type {Object}
 * @property {number} DEPTH_TO_ELEVATION_SCALE - How many grid squares of screen depth equal 1 elevation unit
 * @property {number} TOKEN_ELEVATION_BOOST - Tiny elevation boost for tokens to render in front of tiles
 * @property {boolean} DYNAMIC_SORTING - Enable dynamic re-sorting on token/tile movement
 */
export const ISO_DEPTH_CONFIG = Object.freeze({
  /**
   * How many grid squares of screen depth equal 1 elevation unit
   * Higher values = less depth influence, more elevation dominance
   * Lower values = more depth influence, can override small elevation differences
   * @type {number}
   */
  DEPTH_TO_ELEVATION_SCALE: 10,

  /**
   * Tiny elevation boost for tokens to render in front of tiles
   * at the exact same position and elevation
   * @type {number}
   */
  TOKEN_ELEVATION_BOOST: -0.001,

  /**
   * Enable dynamic re-sorting on token/tile movement
   * @type {boolean}
   */
  DYNAMIC_SORTING: true,
});

/**
 * Calculate the isometric elevation value for a canvas object
 * Takes into account the object's position, elevation, and projection type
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

  return calculateDepthValue(doc.x, doc.y, elevation, ratio, isToken);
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
    if (!ISO_DEPTH_CONFIG.DYNAMIC_SORTING) return;

    const token = canvas.tokens.get(tokenDocument.id);
    if (!token) return;

    const scene = token.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");

    updateIsometricDepthSorting(token, isSceneIsometric);
  });

  Hooks.on("updateToken", (tokenDocument, change) => {
    if (!ISO_DEPTH_CONFIG.DYNAMIC_SORTING) return;

    // Only update if position or elevation changed
    if (!("x" in change || "y" in change || "elevation" in change)) return;

    const token = canvas.tokens.get(tokenDocument.id);
    if (!token) return;

    const scene = token.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");

    updateIsometricDepthSorting(token, isSceneIsometric);
  });

  Hooks.on("createTile", (tileDocument) => {
    if (!ISO_DEPTH_CONFIG.DYNAMIC_SORTING) return;

    const tile = canvas.tiles.get(tileDocument.id);
    if (!tile) return;

    const scene = tile.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");

    updateIsometricDepthSorting(tile, isSceneIsometric);
  });

  Hooks.on("updateTile", (tileDocument, change, options, userId) => {
    if (!ISO_DEPTH_CONFIG.DYNAMIC_SORTING) return;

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
