import { ISOMETRIC_CONST } from "./consts.js";

export function adjustHUDPosition(hud, html) {
  let object = hud.object;
  let { x, y } = object.position;

  if (object instanceof Token) {
    const topCenter = calculateIsometricPosition(x, y);

    html.css({
      left: `${topCenter.x}px`,
      top: `${topCenter.y}px`,
      transform: "translate(33%, -50%)",
    });
  } else if (object instanceof Tile) {
    const topCenter = calculateIsometricPosition(x, y);

    html.css({
      left: `${topCenter.x}px`,
      top: `${topCenter.y}px`,
    });
  }
}

function calculateIsometricPosition(x, y) {
  const rotation = ISOMETRIC_CONST.HudAngle; // Radians!

  const isoX = (x + y) * Math.cos(rotation);
  const isoY = -1 * (x - y) * Math.sin(rotation);

  return { x: isoX, y: isoY };
}
