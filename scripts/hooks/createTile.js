Hooks.on("createTile", (tileDocument) => {
  const tile = canvas.tiles.get(tileDocument.id);
  if (!tile) return;
  const scene = tile.scene;
  const isSceneIsometric = scene.getFlag(MODULE_ID, "isometricEnabled");
  requestAnimationFrame(() =>
    applyIsometricTransformation(tile, isSceneIsometric),
  );
});
