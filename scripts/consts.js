import { PROJECTION_TYPES, DEFAULT_PROJECTION } from "./projection-types.js";

export { PROJECTION_TYPES, DEFAULT_PROJECTION };

export const MODULE_ID = "isometric-perspective";

export class IsometricPerspectiveSettings {
  static get DEBUG_PRINT() {
    try {
      return game.settings.get(MODULE_ID, "debug") ? true : false;
    } catch {
      return null;
    }
  }

  static get WORLD_ISO_FLAG() {
    try {
      return game.settings.get(MODULE_ID, "worldIsometricFlag") ? true : false;
    } catch {
      return null;
    }
  }

  static get FOUNDRY_VERSION() {
    try {
      if (!game?.version) return Number.NaN;
      return parseInt(game.version.split(".")[0]); // Extrai a versão principal
    } catch {
      return Number.NaN;
    }
  }
}

export const DEBUG_PRINT = IsometricPerspectiveSettings.DEBUG_PRINT;
export const WORLD_ISO_FLAG = IsometricPerspectiveSettings.WORLD_ISO_FLAG;
export const FOUNDRY_VERSION = IsometricPerspectiveSettings.FOUNDRY_VERSION;

// Custom projection settings
export let CUSTOM_PROJECTION = { ...PROJECTION_TYPES["Custom Projection"] };

// Current isometric constants
export let ISOMETRIC_CONST = { ...PROJECTION_TYPES[DEFAULT_PROJECTION] };

// Função para atualizar CUSTOM_PROJECTION
export function updateCustomProjection(newProjection) {
  CUSTOM_PROJECTION = { ...newProjection };
}

// Function to convert degrees to radians for all angle properties
function convertToRadians(projectionData) {
  const angleProps = [
    "rotation",
    "skewX",
    "skewY",
    "HudAngle",
    "reverseRotation",
    "reverseSkewX",
    "reverseSkewY",
  ];
  const result = { ...projectionData };

  angleProps.forEach((prop) => {
    result[prop] = (result[prop] * Math.PI) / 180;
  });

  return result;
}

export function updateIsometricConstants(projectionType) {
  let projection;

  if (projectionType === "Custom Projection") {
    projection = CUSTOM_PROJECTION;
  } else {
    projection =
      PROJECTION_TYPES[projectionType] || PROJECTION_TYPES[DEFAULT_PROJECTION];
  }

  ISOMETRIC_CONST = convertToRadians(projection);
}

export function parseCustomProjection(customInput) {
  const values = customInput.split(",").map((val) => parseFloat(val.trim()));

  if (values.length !== 8) {
    throw new Error(
      "Invalid custom projection input. Must be 8 comma-separated numbers.",
    );
  }

  return {
    rotation: values[0],
    skewX: values[1],
    skewY: values[2],
    HudAngle: values[3],
    reverseRotation: values[4],
    reverseSkewX: values[5],
    reverseSkewY: values[6],
    ratio: values[7], // You might want to let the user specify this or keep it constant
  };
}
