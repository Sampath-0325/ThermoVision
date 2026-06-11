/* ============================================
   ThermoVision — Application Controller
   Orchestrates all modules. No business logic.
   ============================================ */

import {
    convertTemperature,
    getCelsius,
    getUnitSymbol,
    getFormula,
    isValidTemperature
} from "./converter.js";

import {
    updateThermometer,
    updateMarker
} from "./thermometer.js";

import {
    updateInsight
} from "./insights.js";

import {
    applyTheme,
    initParticles,
    updateParticles
} from "./themeEngine.js";

import {
    saveHistory,
    loadHistory,
    clearHistory,
    exportCSV,
    renderHistoryItem,
    getHistoryCelsiusValues
} from "./history.js";

import {
    initChart,
    addChartPoint,
    loadChartData
} from "./chart.js";

import {
    initSpeech,
    speak
} from "./speech.js";

/* ============================================
   DOM References
   ============================================ */

const temperatureInput = document.getElementById("temperature");
const fromUnitSelect = document.getElementById("fromUnit");
const toUnitSelect = document.getElementById("toUnit");
const resultEl = document.getElementById("result");
const resultContainer = document.getElementById("resultContainer");
const resultFormula = document.getElementById("resultFormula");
const inputUnitDisplay = document.getElementById("inputUnitDisplay");
const swapBtn = document.getElementById("swapBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

/* ============================================
   Event Listeners — Real-time conversion
   ============================================ */

temperatureInput.addEventListener("input", handleConvert);
fromUnitSelect.addEventListener("change", handleConvert);
toUnitSelect.addEventListener("change", handleConvert);

// Update unit display next to input
fromUnitSelect.addEventListener("change", () => {
    inputUnitDisplay.textContent = getUnitSymbol(fromUnitSelect.value);
});

// Swap button
swapBtn.addEventListener("click", () => {
    const temp = fromUnitSelect.value;
    fromUnitSelect.value = toUnitSelect.value;
    toUnitSelect.value = temp;
    inputUnitDisplay.textContent = getUnitSymbol(fromUnitSelect.value);
    handleConvert();
});

// History actions
exportCsvBtn.addEventListener("click", exportCSV);
clearHistoryBtn.addEventListener("click", () => {
    if (confirm("Clear all conversion history?")) {
        clearHistory();
        const list = document.getElementById("historyList");
        if (list) {
            list.querySelectorAll(".history-item").forEach(el => el.remove());
            const empty = document.getElementById("historyEmpty");
            if (empty) empty.style.display = "";
        }
        // Reset chart
        loadChartData([]);
    }
});

// Voice command example chips
document.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
        const text = chip.textContent.replace(/"/g, "").trim();
        const parsed = parseChipCommand(text);
        if (parsed) {
            temperatureInput.value = parsed.value;
            fromUnitSelect.value = parsed.from;
            toUnitSelect.value = parsed.to;
            inputUnitDisplay.textContent = getUnitSymbol(parsed.from);
            handleConvert();
        }
    });
});

/* ============================================
   Core Conversion Handler
   ============================================ */

let lastCelsius = null;

function handleConvert() {
    const value = parseFloat(temperatureInput.value);

    if (isNaN(value) || temperatureInput.value.trim() === "") {
        resetUI();
        return;
    }

    const from = fromUnitSelect.value;
    const to = toUnitSelect.value;

    // Validate
    if (!isValidTemperature(value, from)) {
        resultEl.textContent = "Below absolute zero!";
        resultContainer.classList.remove("active");
        return;
    }

    // Convert
    const result = convertTemperature(value, from, to);
    if (result === null) return;

    const celsius = getCelsius(value, from);
    lastCelsius = celsius;

    // Update result display
    resultEl.textContent = `${result.toFixed(2)} ${getUnitSymbol(to)}`;
    resultContainer.classList.add("active");

    // Pop animation
    resultEl.classList.remove("pop");
    void resultEl.offsetWidth; // force reflow
    resultEl.classList.add("pop");

    // Formula
    if (resultFormula) {
        resultFormula.textContent = getFormula(from, to);
    }

    // Update all visualization modules
    updateThermometer(celsius);
    updateMarker(celsius);
    updateInsight(celsius);
    applyTheme(celsius);
    updateParticles(celsius);

    // Save to history
    const entry = {
        value: value,
        from: from,
        result: result.toFixed(2),
        to: to,
        celsius: celsius
    };

    saveHistory(entry);
    renderHistoryItem(entry);
    addChartPoint(celsius);
}

function resetUI() {
    resultEl.textContent = "—";
    resultContainer.classList.remove("active");
    if (resultFormula) resultFormula.textContent = "";
}

/* ============================================
   Voice Command Integration
   ============================================ */

function handleVoiceResult(parsed) {
    temperatureInput.value = parsed.value;
    fromUnitSelect.value = parsed.from;
    toUnitSelect.value = parsed.to;
    inputUnitDisplay.textContent = getUnitSymbol(parsed.from);
    handleConvert();

    // Speak the result
    setTimeout(() => {
        const result = convertTemperature(parsed.value, parsed.from, parsed.to);
        if (result !== null) {
            speak(
                `${parsed.value} degrees ${getUnitName(parsed.from)} is ${result.toFixed(2)} degrees ${getUnitName(parsed.to)}`
            );
        }
    }, 300);
}

function getUnitName(unit) {
    return { C: "Celsius", F: "Fahrenheit", K: "Kelvin" }[unit] || unit;
}

/**
 * Parse example chip text.
 */
function parseChipCommand(text) {
    const input = text.toLowerCase();
    const numMatch = input.match(/-?\d+\.?\d*/);
    if (!numMatch) return null;
    const value = parseFloat(numMatch[0]);

    const unitMap = {
        celsius: "C", fahrenheit: "F", kelvin: "K"
    };

    const words = input.split(/\s+/);
    let fromUnit = null, toUnit = null, foundTo = false;

    for (const word of words) {
        if (word === "to" || word === "in") { foundTo = true; continue; }
        if (unitMap[word]) {
            if (!foundTo) fromUnit = unitMap[word];
            else toUnit = unitMap[word];
        }
    }

    if (!fromUnit || !toUnit) return null;
    return { value, from: fromUnit, to: toUnit };
}

/* ============================================
   Initialization
   ============================================ */

function init() {
    // Load persisted history
    loadHistory();

    // Load chart with historical data
    initChart();
    const historyCelsius = getHistoryCelsiusValues();
    if (historyCelsius.length > 0) {
        loadChartData(historyCelsius.reverse());
    }

    // Initialize particle system
    initParticles();

    // Initialize voice commands
    initSpeech(handleVoiceResult);

    // Focus temperature input
    temperatureInput.focus();

    console.log(
        "%c🌡️ ThermoVision — Temperature Intelligence Platform",
        "color: #38bdf8; font-size: 14px; font-weight: bold;"
    );
    console.log(
        "%cBuilt by Sampath | SkillCraft Technology",
        "color: #94a3b8; font-size: 11px;"
    );
}

// Start the application
init();