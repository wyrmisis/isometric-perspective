import { MODULE_ID } from "../consts.js";

function updateAdjustOffsetButton(html) {
  const container = html.find(".offset-point")[0];
  createAdjustableButton({
    container,
    buttonSelector: "button.fine-adjust",
    inputs: [
      html.find('input[name="flags.isometric-perspective.offsetX"]')[0],
      html.find('input[name="flags.isometric-perspective.offsetY"]')[0],
    ],
    adjustmentScale: 0.1, // Larger scale for offset adjustments
    roundingPrecision: 0, // Whole numbers for offset values
  });
}

Hooks.on("renderTileConfig", async (app, html) => {
  const linkedWallIds = app.object.getFlag(MODULE_ID, "linkedWallIds") || [];
  const wallIdsString = Array.isArray(linkedWallIds)
    ? linkedWallIds.join(", ")
    : linkedWallIds;

  // Carrega o template HTML para a nova aba
  const tabHtml = await renderTemplate(
    "modules/isometric-perspective/templates/tile-config.html",
    {
      isoDisabled: app.object.getFlag(MODULE_ID, "isoTileDisabled") ?? 1,
      scale: app.object.getFlag(MODULE_ID, "scale") ?? 1,
      isFlipped: app.object.getFlag(MODULE_ID, "tokenFlipped") ?? false,
      offsetX: app.object.getFlag(MODULE_ID, "offsetX") ?? 0,
      offsetY: app.object.getFlag(MODULE_ID, "offsetY") ?? 0,
      linkedWallIds: wallIdsString,
      isOccluding: app.object.getFlag(MODULE_ID, "OccludingTile") ?? false,
    },
  );

  // Adiciona a nova aba ao menu
  const tabs = html.find(".tabs:not(.secondary-tabs)");
  tabs.append(
    `<a class="item" data-tab="isometric"><i class="fas fa-cube"></i> ${game.i18n.localize("isometric-perspective.tab_isometric_name")}</a>`,
  );

  // Adiciona o conteúdo da aba após a última aba existente
  const lastTab = html.find(".tab").last();
  lastTab.after(tabHtml);

  // Update the offset fine adjustment button
  updateAdjustOffsetButton(html);

  // Inicializa os valores dos controles
  const isoTileCheckbox = html.find(
    'input[name="flags.isometric-perspective.isoTileDisabled"]',
  );
  const flipCheckbox = html.find(
    'input[name="flags.isometric-perspective.tokenFlipped"]',
  );
  const linkedWallInput = html.find(
    'input[name="flags.isometric-perspective.linkedWallIds"]',
  );
  const occludingCheckbox = html.find(
    'input[name="flags.isometric-perspective.OccludingTile"]',
  );

  isoTileCheckbox.prop(
    "checked",
    app.object.getFlag(MODULE_ID, "isoTileDisabled"),
  );
  flipCheckbox.prop("checked", app.object.getFlag(MODULE_ID, "tokenFlipped"));
  linkedWallInput.val(wallIdsString);
  occludingCheckbox.prop(
    "checked",
    app.object.getFlag(MODULE_ID, "OccludingTile"),
  );

  // Adiciona listener para atualizar o valor exibido do slider
  html.find(".scale-slider").on("input", function () {
    html.find(".range-value").text(this.value);
  });

  // Handler para o formulário de submit
  html.find("form").on("submit", async () => {
    // Se o valor do checkbox é true, atualiza as flags com os novos valores
    if (
      html
        .find('input[name="flags.isometric-perspective.isoTileDisabled"]')
        .prop("checked")
    ) {
      await app.object.setFlag(MODULE_ID, "isoTileDisabled", true);
    } else {
      await app.object.unsetFlag(MODULE_ID, "isoTileDisabled");
    }

    if (
      html
        .find('input[name="flags.isometric-perspective.tokenFlipped"]')
        .prop("checked")
    ) {
      await app.object.setFlag(MODULE_ID, "tokenFlipped", true);
    } else {
      await app.object.unsetFlag(MODULE_ID, "tokenFlipped");
    }

    if (
      html
        .find('input[name="flags.isometric-perspective.OccludingTile"]')
        .prop("checked")
    ) {
      await app.object.setFlag(MODULE_ID, "OccludingTile", true);
    } else {
      await app.object.unsetFlag(MODULE_ID, "OccludingTile");
    }

    // dynamictile.js linked wall logic
    const wallIdsValue = linkedWallInput.val();
    if (wallIdsValue) {
      // Convertemos a string em array antes de salvar
      const wallIdsArray = wallIdsValue
        .split(",")
        .map((id) => id.trim())
        .filter((id) => id);
      await app.object.setFlag(MODULE_ID, "linkedWallIds", wallIdsArray);
    } else {
      await app.object.setFlag(MODULE_ID, "linkedWallIds", []);
    }
  });

  // dynamictile.js event listeners for the buttons
  html.find("button.select-wall").click(() => {
    // Minimiza a janela e muda a camada selecionada para a WallLayer
    Object.values(ui.windows)
      .filter((w) => w instanceof TileConfig)
      .forEach((j) => j.minimize());
    canvas.walls.activate();

    Hooks.once("controlWall", async (wall) => {
      const selectedWallId = wall.id.toString();
      const currentWallIds =
        app.object.getFlag(MODULE_ID, "linkedWallIds") || [];

      // Adiciona o novo ID apenas se ele ainda não estiver na lista
      if (!currentWallIds.includes(selectedWallId)) {
        const newWallIds = [...currentWallIds, selectedWallId];
        await app.object.setFlag(MODULE_ID, "linkedWallIds", newWallIds);
        html
          .find('input[name="flags.isometric-perspective.linkedWallIds"]')
          .val(newWallIds.join(", "));
      }

      // Retorna a janela a posição original e ativa a camada TileLayer
      Object.values(ui.windows)
        .filter((w) => w instanceof TileConfig)
        .forEach((j) => j.maximize());
      canvas.tiles.activate();

      // Keep the tab selected
      requestAnimationFrame(() => {
        const tabs = app._tabs[0];
        if (tabs) tabs.activate("isometric");
      });
    });
  });

  html.find("button.clear-wall").click(async () => {
    await app.object.setFlag(MODULE_ID, "linkedWallIds", []);
    html
      .find('input[name="flags.isometric-perspective.linkedWallIds"]')
      .val("");

    // Keep the tab selected
    requestAnimationFrame(() => {
      const tabs = app._tabs[0];
      if (tabs) tabs.activate("isometric");
    });
  });
});
