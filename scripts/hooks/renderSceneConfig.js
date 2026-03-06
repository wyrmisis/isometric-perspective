import {
  DEFAULT_PROJECTION,
  MODULE_ID,
  PROJECTION_TYPES,
  updateIsometricConstants,
} from "../consts.js";
import {
  applyBackgroundTransformation,
  applyIsometricPerspective,
} from "../transform.js";

Hooks.on("renderSceneConfig", async (sceneConfig, html) => {
  // Get current projection type or default
  const currentProjection =
    sceneConfig.object.getFlag(MODULE_ID, "projectionType") ??
    DEFAULT_PROJECTION;

  // Prepare data for the template
  const templateData = {
    projectionTypes: [...Object.keys(PROJECTION_TYPES)],
    currentProjection: currentProjection,
  };

  // Render the template HTML
  const tabHtml = await renderTemplate(
    "modules/isometric-perspective/templates/scene-config.html",
    templateData,
  );

  // Add the button and tab content after the last tab
  html
    .find("nav.sheet-tabs:not(.secondary-tabs)")
    .append(
      `<a class="item" data-tab="isometric"><i class="fas fa-cube"></i> ${game.i18n.localize("isometric-perspective.tab_isometric_name")}</a>`,
    );
  html.find('div.tab[data-tab="ambience"]').after(tabHtml);

  // Initialize control values
  const isoCheckbox = html.find(
    'input[name="flags.isometric-perspective.isometricEnabled"]',
  );
  const bgCheckbox = html.find(
    'input[name="flags.isometric-perspective.isometricBackground"]',
  );
  const scaleSlider = html.find(
    'input[name="flags.isometric-perspective.isometricScale"]',
  );
  const scaleDisplay = html.find(".range-value");
  let projectionSelect = html.find(
    'select[name="flags.isometric-perspective.projectionType"]',
  );
  let customProjectionInput = html.find(
    'input[name="flags.isometric-perspective.customProjection"]',
  );

  // Set initial values
  isoCheckbox.prop(
    "checked",
    sceneConfig.object.getFlag(MODULE_ID, "isometricEnabled"),
  );
  bgCheckbox.prop(
    "checked",
    sceneConfig.object.getFlag(MODULE_ID, "isometricBackground"),
  );

  // Initialize slider value
  const currentScale =
    sceneConfig.object.getFlag(MODULE_ID, "isometricScale") ?? 1;
  scaleSlider.val(currentScale);
  scaleDisplay.text(currentScale);

  // Add slider value update listener
  scaleSlider.on("input", function () {
    scaleDisplay.text(this.value);
  });

  // Custom projection type handling
  projectionSelect.on("change", function () {
    const isCustom = $(this).val() === "Custom Projection";
    customProjectionInput.prop("disabled", !isCustom);

    // Set initial custom projection input if available
    if (isCustom) {
      const currentCustom = sceneConfig.object.getFlag(
        MODULE_ID,
        "customProjection",
      );
      customProjectionInput.val(currentCustom || "0, 0, 0, 0, 0, 0, 0, 0");
    }
  });

  // Trigger initial state
  projectionSelect.trigger("change");

  // Handler for the form submission
  html.find("form").on("submit", async (event) => {
    // Coleta os valores atuais dos controles
    let newIsometric = isoCheckbox.prop("checked");
    let newBackground = bgCheckbox.prop("checked");
    let newScale = parseFloat(scaleSlider.val());
    let newProjection = html
      .find('select[name="flags.isometric-perspective.projectionType"]')
      .val();

    // If custom projection is selected, validate and set the custom values
    if (newProjection === "Custom Projection") {
      try {
        let customInput = customProjectionInput.val();
        let parsedCustom = parseCustomProjection(customInput);

        // Set the custom projection values
        updateCustomProjection(parsedCustom);

        // Save the custom input string to scene flags
        await sceneConfig.object.setFlag(
          MODULE_ID,
          "customProjection",
          customInput,
        );
      } catch (error) {
        ui.notifications.error(error.message);
        event.preventDefault();
        return;
      }
    }

    await sceneConfig.object.setFlag(
      MODULE_ID,
      "isometricEnabled",
      newIsometric,
    );
    await sceneConfig.object.setFlag(
      MODULE_ID,
      "isometricBackground",
      newBackground,
    );
    await sceneConfig.object.setFlag(MODULE_ID, "isometricScale", newScale);
    await sceneConfig.object.setFlag(
      MODULE_ID,
      "projectionType",
      newProjection,
    );

    // Se a cena sendo editada for a atual, aplica as transformações
    if (canvas.scene.id === sceneConfig.object.id) {
      requestAnimationFrame(() => {
        updateIsometricConstants(newProjection);
        applyIsometricPerspective(sceneConfig.object, newIsometric);
        applyBackgroundTransformation(
          sceneConfig.object,
          newIsometric,
          newBackground,
        );
        canvas.draw(); // Redraw the scene
      });
    }
  });
});
