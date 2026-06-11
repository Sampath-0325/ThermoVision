/* ============================================
   ThermoVision — Converter Module
   Pure temperature conversion logic
   No DOM manipulation — only calculations
   ============================================ */

/**
 * Convert a temperature from one unit to another.
 * @param {number} value - The temperature value to convert
 * @param {string} from  - Source unit: "C", "F", or "K"
 * @param {string} to    - Target unit: "C", "F", or "K"
 * @returns {number|null} - Converted value, or null if invalid
 */
export function convertTemperature(value, from, to) {
    if (typeof value !== "number" || isNaN(value)) return null;

    // Normalize to Celsius first
    const celsius = toCelsius(value, from);
    if (celsius === null) return null;

    // Convert from Celsius to target
    return fromCelsius(celsius, to);
}

/**
 * Convert any unit to Celsius.
 */
function toCelsius(value, unit) {
    switch (unit) {
        case "C": return value;
        case "F": return (value - 32) * 5 / 9;
        case "K": return value - 273.15;
        default: return null;
    }
}

/**
 * Convert Celsius to any unit.
 */
function fromCelsius(celsius, unit) {
    switch (unit) {
        case "C": return celsius;
        case "F": return (celsius * 9 / 5) + 32;
        case "K": return celsius + 273.15;
        default: return null;
    }
}

/**
 * Get the Celsius equivalent for visualization modules.
 */
export function getCelsius(value, unit) {
    return toCelsius(value, unit);
}

/**
 * Get the display string for a unit code.
 */
export function getUnitSymbol(unit) {
    const symbols = { C: "°C", F: "°F", K: "K" };
    return symbols[unit] || unit;
}

/**
 * Get the formula text for a conversion.
 */
export function getFormula(from, to) {
    const formulas = {
        "C-F": "(°C × 9/5) + 32 = °F",
        "C-K": "°C + 273.15 = K",
        "F-C": "(°F − 32) × 5/9 = °C",
        "F-K": "(°F − 32) × 5/9 + 273.15 = K",
        "K-C": "K − 273.15 = °C",
        "K-F": "(K − 273.15) × 9/5 + 32 = °F",
    };
    if (from === to) return "Same unit — no conversion needed";
    return formulas[`${from}-${to}`] || "";
}

/**
 * Validate if a temperature is physically possible.
 * Absolute zero = -273.15°C = -459.67°F = 0K
 */
export function isValidTemperature(value, unit) {
    const celsius = toCelsius(value, unit);
    return celsius !== null && celsius >= -273.15;
}
