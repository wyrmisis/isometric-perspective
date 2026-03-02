/**
 * Depth-Based Sorting for Isometric Perspective
 * 
 * This module implements elevation-based interleaving of tokens and tiles
 * for proper depth rendering in isometric scenes.
 * 
 * Algorithm:
 * 1. Calculate screen depth from object position (x + y)
 * 2. Convert depth to pseudo-elevation offset
 * 3. Add to actual elevation: finalElevation = elevation + depthOffset + tokenBoost
 * 4. Set unified sortLayer to allow tokens/tiles to interleave
 * 
 * @module depth-sorting
 */

import { MODULE_ID } from './main.js';
import { PROJECTION_TYPES, DEFAULT_PROJECTION } from './consts.js';

// ========== CONFIGURATION ==========

/**
 * Depth sorting configuration constants
 * @constant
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
  TOKEN_ELEVATION_BOOST: 0.001,
  
  /**
   * Enable dynamic re-sorting on token/tile movement
   * @type {boolean}
   */
  DYNAMIC_SORTING: true
});

// ========== CORE FUNCTIONS ==========

/**
 * Calculate pseudo-elevation for an object based on its screen position
 * 
 * @param {Token|Tile} object - The placeable object to calculate depth for
 * @returns {number} - Adjusted elevation value for sorting
 */
export function calculateIsometricElevation(object) {
  /*
  const doc = object.document;
  const scene = canvas.scene;
  const gridSize = scene.grid.size;
  
  // Base elevation from document (actual height in the world)
  const baseElevation = doc.elevation || 0;
	const currentProjection = game.scenes.current.getFlag(MODULE_ID, 'projectionType') ?? DEFAULT_PROJECTION;

	
  // Calculate screen depth based on position
  // In isometric view, objects further down+right on screen are "closer to camera"
  // const screenDepth = (doc.x + doc.y) / gridSize;
  
	const screenDepth = (doc.y - doc.x) / PROJECTION_TYPES[currentProjection].ratio / gridSize;
  
	// const screenDepth = (doc.x * 0.25 + doc.y) / gridSize;

  // Convert screen depth to pseudo-elevation offset
  const depthOffset = screenDepth / ISO_DEPTH_CONFIG.DEPTH_TO_ELEVATION_SCALE;
  
  // Tokens get tiny boost to win tiebreakers against tiles
  const tokenBoost = (object instanceof Token) 
    ? ISO_DEPTH_CONFIG.TOKEN_ELEVATION_BOOST 
    : 0;
  
  return baseElevation + depthOffset + tokenBoost;
*/

  const doc = object.document;
       const currentProjection = game.scenes.current.getFlag(MODULE_ID, 'projectionType') ?? DEFAULT_PROJECTION;
       const ratio = PROJECTION_TYPES[currentProjection].ratio;
       
       // Core depth from position
       // Y contributes positively (moving down screen = toward viewer)
       // X is multiplied by ratio and subtracted (moving right = away from viewer)
       // This creates proper depth for isometric hex grid with bottom-left closest
       const positionDepth = doc.y - (doc.x * ratio);
       
       // Add elevation (positive z = closer to camera/in front)
       const elevation = doc.elevation || 0;
       const elevationDepth = elevation * ratio;
       
       // Token priority offset (negative = in front)
       const typeOffset = (object instanceof Token) ? -0.001 : 0;
       
       return positionDepth + elevationDepth + typeOffset;
}

/**
 * Update an object's mesh elevation and sortLayer for isometric depth sorting
 * 
 * @param {Token|Tile} object - The object to update
 * @param {boolean} isSceneIsometric - Whether the current scene is in isometric mode
 */
export function updateIsometricDepthSorting(object, isSceneIsometric) {
  if (!object.mesh) return;
  
  const isometricWorldEnabled = game.settings.get(MODULE_ID, "worldIsometricFlag");
  const depthSortingEnabled = game.settings.get(MODULE_ID, "enableDepthSorting");
  
  // Only apply depth sorting if both isometric mode and depth sorting are enabled
  if (isometricWorldEnabled && isSceneIsometric && depthSortingEnabled) {
    // Apply depth-based pseudo-elevation
		try {
    object.mesh.elevation = calculateIsometricElevation(object);
			} catch {
			console.error("oops")
		}
    
    // Use TILES sortLayer for both tokens and tiles to allow interleaving
    // Elevation (highest priority) will control the actual render order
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
 * Apply depth sorting to all tokens and tiles in the current scene
 * Called on scene load or when depth sorting is toggled
 */
export function applyDepthSortingToAll() {
  const scene = canvas.scene;
  const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");
  
  if (!scene || !canvas.ready) return;
  
  // Update all tokens
  canvas.tokens.placeables.forEach(token => {
    updateIsometricDepthSorting(token, isSceneIsometric);
  });
  
  // Update all tiles
  canvas.tiles.placeables.forEach(tile => {
    updateIsometricDepthSorting(tile, isSceneIsometric);
  });
  
  // Force a sort update on the primary canvas group
  if (canvas.primary) {
    canvas.primary.sortDirty = true;
  }
}

// ========== HOOK REGISTRATION ==========

/**
 * Register all hooks for depth sorting functionality
 * Call this once during module initialization
 */
export function registerDepthSortingHooks() {
  
  // Apply depth sorting when canvas is ready
  Hooks.on('canvasReady', () => {
    applyDepthSortingToAll();
  });
  
  // Update sorting when tokens are created
  Hooks.on('createToken', (tokenDocument) => {
    if (!ISO_DEPTH_CONFIG.DYNAMIC_SORTING) return;
    
    const token = canvas.tokens.get(tokenDocument.id);
    if (!token) return;
    
    const scene = token.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");
    
    updateIsometricDepthSorting(token, isSceneIsometric);
  });
  
  // Update sorting when tokens move or change elevation
  Hooks.on('updateToken', (tokenDocument, change, options, userId) => {
    if (!ISO_DEPTH_CONFIG.DYNAMIC_SORTING) return;
    
    // Only update if position or elevation changed
    if (!('x' in change || 'y' in change || 'elevation' in change)) return;
    
    const token = canvas.tokens.get(tokenDocument.id);
    if (!token) return;
    
    const scene = token.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");
    
    updateIsometricDepthSorting(token, isSceneIsometric);
  });
  
  // Update sorting when tiles are created
  Hooks.on('createTile', (tileDocument) => {
    if (!ISO_DEPTH_CONFIG.DYNAMIC_SORTING) return;
    
    const tile = canvas.tiles.get(tileDocument.id);
    if (!tile) return;
    
    const scene = tile.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");
    
    updateIsometricDepthSorting(tile, isSceneIsometric);
  });
  
  // Update sorting when tiles move or change elevation
  Hooks.on('updateTile', (tileDocument, change, options, userId) => {
    if (!ISO_DEPTH_CONFIG.DYNAMIC_SORTING) return;
    
    // Only update if position or elevation changed
    if (!('x' in change || 'y' in change || 'elevation' in change)) return;
    
    const tile = canvas.tiles.get(tileDocument.id);
    if (!tile) return;
    
    const scene = tile.scene;
    const isSceneIsometric = scene?.getFlag(MODULE_ID, "isometricEnabled");
    
    updateIsometricDepthSorting(tile, isSceneIsometric);
  });
}

/**
 * Register the depth sorting world setting
 * Call this during module init
 */
export function registerDepthSortingSettings() {
  game.settings.register(MODULE_ID, 'enableDepthSorting', {
    name: 'Enable Depth-Based Sorting',
    hint: 'Automatically sort tokens and tiles based on their screen position for proper depth rendering in isometric scenes. Tokens and tiles will interleave based on their position, with elevation taking priority.',
    scope: 'world',
    config: true,
    default: true,
    type: Boolean,
    requiresReload: true
  });
}

