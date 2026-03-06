// Generic function to create adjustable buttons with drag functionality
export function createAdjustableButton(options) {
  // Destructure configuration options with default values
  const {
    container, // Parent container element
    buttonSelector, // CSS selector for the button
    inputs, // Array of input elements to update
    adjustmentScale = 0.2, // How much the value changes per pixel moved
    valueConstraints = null, // Optional min/max constraints for values
    roundingPrecision = 0, // Number of decimal places to round to
  } = options;

  // Find and configure the adjustment button
  const adjustButton = container.querySelector(buttonSelector);

  // Apply consistent button styling
  Object.assign(adjustButton.style, {
    width: "30px",
    cursor: "pointer",
    padding: "1px 5px",
    border: "1px solid #888",
    borderRadius: "3px",
  });
  adjustButton.title = game.i18n.localize(
    "isometric-perspective.token_artOffset_mouseover",
  ); //Hold and drag to fine-tune X and Y

  // State variables for tracking drag operations
  let isAdjusting = false;
  let startX = 0;
  let startY = 0;
  let originalValues = [0, 0];

  // Function to handle mouse movement and value adjustments
  const applyAdjustment = (e) => {
    if (!isAdjusting) return;

    // Calculate mouse movement deltas
    const deltaY = e.clientX - startX;
    const deltaX = startY - e.clientY;

    // Calculate value adjustments based on mouse movement
    const adjustments = [deltaX * adjustmentScale, deltaY * adjustmentScale];

    // Update each input with new values
    inputs.forEach((input, index) => {
      let newValue = originalValues[index] + adjustments[index];

      // Apply min/max constraints if provided
      if (valueConstraints) {
        newValue = Math.max(
          valueConstraints.min,
          Math.min(valueConstraints.max, newValue),
        );
      }

      // Round to specified precision
      newValue =
        Math.round(newValue * Math.pow(10, roundingPrecision)) /
        Math.pow(10, roundingPrecision);

      // Update input value and trigger change event
      input.value = newValue.toFixed(roundingPrecision);
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  };

  // Set up mouse event listeners for drag functionality
  adjustButton.addEventListener("mousedown", (e) => {
    isAdjusting = true;
    startX = e.clientX;
    startY = e.clientY;
    // Store initial input values
    originalValues = inputs.map((input) => parseFloat(input.value));

    // Add global mouse event listeners
    document.addEventListener("mousemove", applyAdjustment);
    document.addEventListener("mouseup", () => {
      isAdjusting = false;
      document.removeEventListener("mousemove", applyAdjustment);
    });

    e.preventDefault();
  });
}
