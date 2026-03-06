import { registerSortingConfig } from "../autosorting.js";
import { registerDynamicTileConfig } from "../dynamictile.js";
import { registerOcclusionConfig } from "../occlusion.js";

Hooks.on("init", () => {
  // ------------- Executa os hooks de funcionalidades adicionais do módulo -------------
  registerDynamicTileConfig();
  registerSortingConfig();
  registerOcclusionConfig();
});
