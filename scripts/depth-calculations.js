/**
 * Pure depth calculation functions, extracted from their parent file
 * for ease of unit testing.
 *
 * @module depth-calculations
 * @see ./depth-sorting.js for usage
 */

/**
 * Tiny elevation boost for tokens to render in front of tiles
 * at the exact same position and elevation
 * @type {number}
 */
const TOKEN_ELEVATION_BOOST = 0.001;

/**
 * Pure function to calculate depth value from position and elevation
 *
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @param {number} elevation - Object elevation
 * @param {number} ratio - Isometric projection ratio
 * @param {boolean} isToken - Whether the object is a Token
 * @returns {number} - Calculated depth value for sorting
 */
export const calculateDepthValue = (x, y, elevation, ratio, isToken) =>
  -1 * (y - x * ratio + elevation * ratio) +
  (isToken ? TOKEN_ELEVATION_BOOST : 0);
