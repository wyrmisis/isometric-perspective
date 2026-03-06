// Welcome Message Setup
export class WelcomeScreen extends Application {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      template: "modules/isometric-perspective/templates/welcome.html",
      width: 600,
      height: 620,
      classes: ["welcome-screen"],
      resizable: false,
      title: "Isometric Perspective Module",
    });
  }
}
