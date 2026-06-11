/* ============================================
   ThermoVision — Thermometer Module
   Visual thermometer + temperature scale marker
   ============================================ */

// DOM elements
const thermoFill = document.getElementById("thermoFill");
const thermoGlow = document.getElementById("thermoGlow");
const thermoBulb = document.getElementById("thermoBulb");
const bulbTemp = document.getElementById("bulbTemp");
const thermoCurrentLabel = document.getElementById("thermoCurrentLabel");
const thermoCurrentValue = document.getElementById("thermoCurrentValue");
const scaleMarker = document.getElementById("scaleMarker");
const markerLabel = document.getElementById("markerLabel");
const scaleFill = document.getElementById("scaleFill");

/**
 * Update the thermometer visualization.
 * Maps -100°C to 100°C range onto 0-100% fill.
 * @param {number} celsius - Temperature in Celsius
 */
export function updateThermometer(celsius) {
    // Map -100 to 100 → 0% to 100%
    let percentage = ((celsius + 100) / 200) * 100;
    percentage = Math.max(0, Math.min(100, percentage));

    // Fill height
    if (thermoFill) {
        thermoFill.style.height = percentage + "%";
    }

    // Glow height (slightly shorter for visual effect)
    if (thermoGlow) {
        thermoGlow.style.height = Math.max(0, percentage - 5) + "%";
    }

    // Bulb temperature display
    if (bulbTemp) {
        bulbTemp.textContent = Math.round(celsius) + "°";
    }

    // Floating current indicator position
    if (thermoCurrentLabel) {
        const offsetBottom = Math.max(5, Math.min(95, percentage));
        thermoCurrentLabel.style.bottom = offsetBottom + "%";
    }

    if (thermoCurrentValue) {
        thermoCurrentValue.textContent = celsius.toFixed(1) + "°C";
    }
}

/**
 * Update the Temperature Universe scale marker.
 * Maps -273°C to 5800°C range onto 0-100% position.
 * @param {number} celsius - Temperature in Celsius
 */
export function updateMarker(celsius) {
    // Map absolute zero (-273.15) to Sun surface (5778) → 0% to 100%
    const minTemp = -273.15;
    const maxTemp = 5778;
    let percentage = ((celsius - minTemp) / (maxTemp - minTemp)) * 100;
    percentage = Math.max(1, Math.min(99, percentage));

    if (scaleMarker) {
        scaleMarker.style.bottom = percentage + "%";
    }

    if (markerLabel) {
        markerLabel.textContent = celsius.toFixed(1) + "°C";
    }

    // Fill the scale track
    if (scaleFill) {
        scaleFill.style.height = percentage + "%";
    }
}

/**
 * Reset thermometer to initial state.
 */
export function resetThermometer() {
    if (thermoFill) thermoFill.style.height = "0%";
    if (thermoGlow) thermoGlow.style.height = "0%";
    if (bulbTemp) bulbTemp.textContent = "—";
    if (thermoCurrentValue) thermoCurrentValue.textContent = "—";
    if (scaleMarker) scaleMarker.style.bottom = "27%";
    if (markerLabel) markerLabel.textContent = "—";
    if (scaleFill) scaleFill.style.height = "0%";
}
