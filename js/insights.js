/* ============================================
   ThermoVision — Insights Module
   Temperature Intelligence Engine
   Rich fact database + thermal profile
   ============================================ */

// === Fact Database ===

const FACTS = [
    { temp: -273.15, title: "Absolute Zero", description: "The theoretical lowest temperature where all particle motion stops. Nothing can be colder than this.", icon: "❄️" },
    { temp: -196,    title: "Liquid Nitrogen", description: "Nitrogen becomes a liquid at this temperature. Used in cryogenics, food preservation, and medical procedures.", icon: "🧪" },
    { temp: -89.2,   title: "Coldest on Earth", description: "Recorded at Vostok Station, Antarctica on July 21, 1983. The coldest natural temperature ever measured on Earth's surface.", icon: "🌍" },
    { temp: -78.5,   title: "Dry Ice", description: "Carbon dioxide (CO₂) becomes solid 'dry ice' at this temperature. Used for theatrical fog and shipping perishables.", icon: "🧊" },
    { temp: -40,     title: "Crossover Point", description: "The only temperature where Celsius and Fahrenheit scales meet. −40°C equals exactly −40°F.", icon: "🔀" },
    { temp: 0,       title: "Freezing Point of Water", description: "Pure water turns to ice. This temperature defines the Celsius scale's lower reference point.", icon: "💧" },
    { temp: 20,      title: "Room Temperature", description: "The standard comfortable indoor temperature. Most scientific experiments reference this baseline.", icon: "🏠" },
    { temp: 37,      title: "Human Body Temperature", description: "Normal core body temperature for healthy adults. A medical benchmark since Carl Wunderlich's 1868 study.", icon: "🫀" },
    { temp: 40,      title: "Heat Wave", description: "Temperatures above 40°C are considered extreme heat events. Risk of heat exhaustion increases significantly.", icon: "🌡️" },
    { temp: 56.7,    title: "Hottest Air on Earth", description: "Recorded in Death Valley, California on July 10, 1913. The highest reliably measured air temperature on Earth.", icon: "🏜️" },
    { temp: 100,     title: "Boiling Point of Water", description: "Water transitions to steam at sea level. This defines the Celsius scale's upper reference point at standard pressure.", icon: "♨️" },
    { temp: 233,     title: "Oven Baking", description: "Typical oven temperature for baking bread and pastries. The Maillard reaction creates golden-brown crusts.", icon: "🍞" },
    { temp: 660.3,   title: "Aluminum Melts", description: "Aluminum's melting point. One of the most abundant and widely recycled metals on Earth.", icon: "🔩" },
    { temp: 1064,    title: "Gold Melts", description: "The melting point of gold. This precious metal has been valued by civilizations for over 6,000 years.", icon: "🥇" },
    { temp: 1200,    title: "Lava Temperature", description: "Typical temperature of volcanic lava flows. Hot enough to melt most rocks and metals.", icon: "🌋" },
    { temp: 1538,    title: "Iron Melts", description: "The melting point of iron. Foundation of the Steel Age and modern infrastructure.", icon: "⚙️" },
    { temp: 5778,    title: "Sun's Surface", description: "The photosphere of our Sun. The visible surface radiates energy equivalent to 3.8 × 10²⁶ watts.", icon: "☀️" },
];

// === Thermal Profiles ===

const PROFILES = [
    {
        min: -Infinity, max: -40,
        status: "Extreme Cold",
        risk: "Critical",
        environment: "Antarctic / Cryogenic",
        recommendation: "Survival gear required. Skin freezes in minutes.",
        color: "#38bdf8",
        icon: "🥶"
    },
    {
        min: -40, max: 0,
        status: "Freezing",
        risk: "High",
        environment: "Sub-zero / Winter",
        recommendation: "Heavy insulation. Protect exposed skin and extremities.",
        color: "#06b6d4",
        icon: "❄️"
    },
    {
        min: 0, max: 15,
        status: "Cold",
        risk: "Moderate",
        environment: "Cool Climate",
        recommendation: "Warm layers recommended. Good for outdoor activities.",
        color: "#06b6d4",
        icon: "🧥"
    },
    {
        min: 15, max: 25,
        status: "Comfortable",
        risk: "Low",
        environment: "Ideal Room Temperature",
        recommendation: "Perfect conditions. Light clothing appropriate.",
        color: "#22c55e",
        icon: "😊"
    },
    {
        min: 25, max: 35,
        status: "Warm",
        risk: "Low",
        environment: "Tropical / Summer",
        recommendation: "Stay hydrated. Use sun protection outdoors.",
        color: "#22c55e",
        icon: "☀️"
    },
    {
        min: 35, max: 45,
        status: "Hot",
        risk: "High",
        environment: "Desert / Heat Wave",
        recommendation: "Limit outdoor exposure. Drink water frequently.",
        color: "#f59e0b",
        icon: "🔥"
    },
    {
        min: 45, max: 60,
        status: "Very Hot",
        risk: "Severe",
        environment: "Extreme Heat Zone",
        recommendation: "Dangerous for humans. Seek air conditioning immediately.",
        color: "#f97316",
        icon: "⚠️"
    },
    {
        min: 60, max: Infinity,
        status: "Extreme Heat",
        risk: "Critical",
        environment: "Industrial / Volcanic",
        recommendation: "Lethal without protection. Industrial safety equipment required.",
        color: "#ef4444",
        icon: "☢️"
    }
];

/**
 * Get the closest matching fact for a temperature.
 * @param {number} celsius
 * @returns {object} Closest fact entry
 */
function getClosestFact(celsius) {
    let closest = FACTS[0];
    let minDist = Math.abs(celsius - closest.temp);

    for (const fact of FACTS) {
        const dist = Math.abs(celsius - fact.temp);
        if (dist < minDist) {
            minDist = dist;
            closest = fact;
        }
    }

    return closest;
}

/**
 * Get the thermal profile for a temperature.
 * @param {number} celsius
 * @returns {object} Profile entry
 */
function getProfile(celsius) {
    for (const profile of PROFILES) {
        if (celsius >= profile.min && celsius < profile.max) {
            return profile;
        }
    }
    return PROFILES[PROFILES.length - 1];
}

/**
 * Get complete insight data for a temperature.
 * @param {number} celsius
 * @returns {object} Full insight object
 */
export function getInsight(celsius) {
    const fact = getClosestFact(celsius);
    const profile = getProfile(celsius);

    return {
        status: `${profile.icon} ${profile.status}`,
        risk: profile.risk,
        environment: profile.environment,
        recommendation: profile.recommendation,
        fact: fact,
        comparable: `${fact.icon} ${fact.title} (${fact.temp}°C)`,
        color: profile.color
    };
}

/**
 * Update all insight DOM elements.
 * @param {number} celsius
 */
export function updateInsight(celsius) {
    const insight = getInsight(celsius);

    const statusEl = document.getElementById("status");
    const riskEl = document.getElementById("riskLevel");
    const envEl = document.getElementById("environment");
    const recEl = document.getElementById("recommendation");
    const compEl = document.getElementById("comparable");
    const factEl = document.getElementById("fact");
    const badgeEl = document.getElementById("statusBadge");

    if (statusEl) statusEl.textContent = insight.status;
    if (riskEl) riskEl.textContent = insight.risk;
    if (envEl) envEl.textContent = insight.environment;
    if (recEl) recEl.textContent = insight.recommendation;
    if (compEl) compEl.textContent = insight.comparable;

    if (factEl) {
        factEl.innerHTML = `<strong>${insight.fact.icon} ${insight.fact.title}</strong><br>${insight.fact.description}`;
    }

    // Update badge color
    if (badgeEl) {
        badgeEl.style.borderColor = insight.color + "30";
        badgeEl.style.background = insight.color + "15";
        badgeEl.style.color = insight.color;
    }
}
