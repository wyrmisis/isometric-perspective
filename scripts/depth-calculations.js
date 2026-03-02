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
const TOKEN_ELEVATION_BOOST = -0.001;

/**
 * Pure function to calculate depth value from position and elevation
 *
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @param {number} elevation - Object elevation
 * @param {number} ratio - Projection ratio
 * @param {boolean} isToken - Whether the object is a token
 * @returns {number} - Calculated depth value for sorting
 */
export function calculateDepthValue(x, y, elevation, ratio, isToken) {
  // Core depth from position
  // Y contributes positively (moving down screen = toward viewer)
  // X is multiplied by ratio and subtracted (moving right = away from viewer)
  // This creates proper depth for isometric hex grid with bottom-left closest
  const positionDepth = y - x * ratio;

  // Add elevation (positive z = closer to camera/in front)
  const elevationDepth = elevation * ratio;

  // Token priority offset (negative = in front)
  const typeOffset = isToken ? -TOKEN_ELEVATION_BOOST : 0;

  return positionDepth + elevationDepth + typeOffset;
}
