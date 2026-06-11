/* ============================================
   ThermoVision — History Module
   LocalStorage persistence + CSV export
   ============================================ */

const STORAGE_KEY = "thermovision-history";
const MAX_HISTORY = 100;

/**
 * Save a conversion to history.
 * @param {object} entry - { value, from, result, to, celsius }
 */
export function saveHistory(entry) {
    const history = getHistory();

    history.unshift({
        ...entry,
        timestamp: Date.now(),
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)
    });

    // Cap history
    if (history.length > MAX_HISTORY) {
        history.length = MAX_HISTORY;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));

    // Update conversion count in hero stats
    updateConversionCount(history.length);
}

/**
 * Get all history entries.
 * @returns {Array}
 */
export function getHistory() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

/**
 * Clear all history.
 */
export function clearHistory() {
    localStorage.removeItem(STORAGE_KEY);
    updateConversionCount(0);
}

/**
 * Get all Celsius values from history (for chart).
 * @returns {number[]}
 */
export function getHistoryCelsiusValues() {
    return getHistory().map(h => h.celsius).filter(v => typeof v === "number");
}

/**
 * Render a single history item to the DOM.
 * @param {object} entry
 */
export function renderHistoryItem(entry) {
    const list = document.getElementById("historyList");
    const empty = document.getElementById("historyEmpty");
    if (!list) return;

    // Hide empty state
    if (empty) empty.style.display = "none";

    const item = document.createElement("div");
    item.className = "history-item";

    const fromUnit = entry.from === "C" ? "°C" : entry.from === "F" ? "°F" : "K";
    const toUnit = entry.to === "C" ? "°C" : entry.to === "F" ? "°F" : "K";

    const timeStr = formatTime(entry.timestamp);

    item.innerHTML = `
        <span class="history-from">${entry.value}${fromUnit}</span>
        <span class="history-arrow">→</span>
        <span class="history-to">${entry.result}${toUnit}</span>
        <span class="history-time">${timeStr}</span>
    `;

    list.prepend(item);
}

/**
 * Load and render all history from LocalStorage.
 */
export function loadHistory() {
    const history = getHistory();
    const list = document.getElementById("historyList");
    const empty = document.getElementById("historyEmpty");

    if (!list) return;

    // Clear existing rendered items (keep empty state)
    const items = list.querySelectorAll(".history-item");
    items.forEach(el => el.remove());

    if (history.length === 0) {
        if (empty) empty.style.display = "";
        return;
    }

    if (empty) empty.style.display = "none";

    // Render in reverse (oldest first, newest prepended)
    const toRender = history.slice().reverse();
    for (const entry of toRender) {
        renderHistoryItem(entry);
    }

    updateConversionCount(history.length);
}

/**
 * Export history as CSV file download.
 */
export function exportCSV() {
    const history = getHistory();
    if (history.length === 0) return;

    const headers = "Value,From,Result,To,Celsius,Timestamp\n";
    const rows = history.map(h => {
        const date = new Date(h.timestamp).toLocaleString();
        return `${h.value},${h.from},${h.result},${h.to},${h.celsius || ""},${date}`;
    }).join("\n");

    const csv = headers + rows;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `thermovision-history-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();

    URL.revokeObjectURL(url);
}

/**
 * Format a timestamp to relative or absolute time.
 */
function formatTime(timestamp) {
    if (!timestamp) return "";

    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;

    return new Date(timestamp).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric"
    });
}

/**
 * Update the conversion count in hero stats.
 */
function updateConversionCount(count) {
    const el = document.getElementById("statConversions");
    if (el) el.textContent = count;
}
