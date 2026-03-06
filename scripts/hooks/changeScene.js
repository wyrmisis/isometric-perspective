// Reset on scene change
Hooks.on("changeScene", () => {
  resetOcclusionConfig();
});
