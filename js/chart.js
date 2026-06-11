/* ============================================
   ThermoVision — Chart Module
   Conversion analytics with Chart.js
   ============================================ */

let chartInstance = null;
let chartData = [];
let currentRange = 10;

/**
 * Initialize the analytics chart.
 */
export function initChart() {
    const canvas = document.getElementById("analyticsChart");
    if (!canvas || typeof Chart === "undefined") return;

    const ctx = canvas.getContext("2d");

    // Chart.js gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, 260);
    gradient.addColorStop(0, "rgba(56, 189, 248, 0.3)");
    gradient.addColorStop(1, "rgba(56, 189, 248, 0)");

    chartInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: [],
            datasets: [{
                label: "Temperature (°C)",
                data: [],
                borderColor: "#38bdf8",
                backgroundColor: gradient,
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: "#38bdf8",
                pointBorderColor: "#030712",
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 7,
                pointHoverBackgroundColor: "#fff",
                pointHoverBorderColor: "#38bdf8",
                pointHoverBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: "index"
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: "rgba(3, 7, 18, 0.9)",
                    titleColor: "#94a3b8",
                    bodyColor: "#f1f5f9",
                    borderColor: "rgba(255, 255, 255, 0.1)",
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                    titleFont: {
                        family: "'Inter', sans-serif",
                        size: 11
                    },
                    bodyFont: {
                        family: "'JetBrains Mono', monospace",
                        size: 13,
                        weight: "bold"
                    },
                    callbacks: {
                        label: function (ctx) {
                            return ctx.parsed.y.toFixed(2) + "°C";
                        }
                    }
                }
            },
            scales: {
                x: {
                    display: true,
                    grid: {
                        color: "rgba(255, 255, 255, 0.04)",
                        drawTicks: false
                    },
                    ticks: {
                        color: "#64748b",
                        font: {
                            family: "'Inter', sans-serif",
                            size: 10
                        },
                        maxRotation: 0,
                        maxTicksLimit: 10
                    },
                    border: {
                        color: "rgba(255, 255, 255, 0.06)"
                    }
                },
                y: {
                    display: true,
                    grid: {
                        color: "rgba(255, 255, 255, 0.04)",
                        drawTicks: false
                    },
                    ticks: {
                        color: "#64748b",
                        font: {
                            family: "'JetBrains Mono', monospace",
                            size: 10
                        },
                        callback: function (value) {
                            return value + "°";
                        }
                    },
                    border: {
                        color: "rgba(255, 255, 255, 0.06)"
                    }
                }
            }
        }
    });

    // Bind range buttons
    setupRangeButtons();
}

/**
 * Add a data point to the chart.
 * @param {number} celsius - Temperature in Celsius
 */
export function addChartPoint(celsius) {
    chartData.push({
        value: celsius,
        label: "#" + chartData.length + 1
    });

    renderChart();
    updateChartSummary();
}

/**
 * Load historical data into the chart.
 * @param {number[]} celsiusValues - Array of Celsius values
 */
export function loadChartData(celsiusValues) {
    chartData = celsiusValues.map((v, i) => ({
        value: v,
        label: "#" + (i + 1)
    }));

    renderChart();
    updateChartSummary();
}

/**
 * Render chart with current range filter.
 */
function renderChart() {
    if (!chartInstance) return;

    let data = chartData;

    // Apply range filter
    if (currentRange !== "all") {
        data = chartData.slice(-currentRange);
    }

    // Update chart gradient color to match current accent
    const style = getComputedStyle(document.documentElement);
    const accent = style.getPropertyValue("--accent").trim() || "#38bdf8";

    const ctx = chartInstance.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, 260);
    gradient.addColorStop(0, hexToRgba(accent, 0.3));
    gradient.addColorStop(1, hexToRgba(accent, 0));

    chartInstance.data.labels = data.map(d => d.label);
    chartInstance.data.datasets[0].data = data.map(d => d.value);
    chartInstance.data.datasets[0].borderColor = accent;
    chartInstance.data.datasets[0].backgroundColor = gradient;
    chartInstance.data.datasets[0].pointBackgroundColor = accent;
    chartInstance.data.datasets[0].pointHoverBorderColor = accent;

    chartInstance.update("none");
}

/**
 * Update chart summary statistics.
 */
function updateChartSummary() {
    const values = chartData.map(d => d.value);
    if (values.length === 0) return;

    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);

    const avgEl = document.getElementById("chartAvg");
    const maxEl = document.getElementById("chartMax");
    const minEl = document.getElementById("chartMin");
    const totalEl = document.getElementById("chartTotal");

    if (avgEl) avgEl.textContent = avg.toFixed(1) + "°C";
    if (maxEl) maxEl.textContent = max.toFixed(1) + "°C";
    if (minEl) minEl.textContent = min.toFixed(1) + "°C";
    if (totalEl) totalEl.textContent = values.length;
}

/**
 * Setup range filter buttons.
 */
function setupRangeButtons() {
    const buttons = document.querySelectorAll(".chart-btn");

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            buttons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const range = btn.dataset.range;
            currentRange = range === "all" ? "all" : parseInt(range);
            renderChart();
        });
    });
}

/**
 * Convert hex color to rgba string.
 */
function hexToRgba(hex, alpha) {
    // Handle named or var colors — fallback
    if (!hex.startsWith("#")) {
        return `rgba(56, 189, 248, ${alpha})`;
    }
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
