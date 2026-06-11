/* ============================================
   ThermoVision — Speech Module
   Voice input (SpeechRecognition) +
   Voice output (SpeechSynthesis)
   ============================================ */

let recognition = null;
let isListening = false;

/**
 * Initialize speech recognition if supported.
 * @param {function} onResult - Callback with parsed { value, from, to }
 */
export function initSpeech(onResult) {
    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        const voiceCard = document.getElementById("voiceCard");
        if (voiceCard) {
            const status = voiceCard.querySelector(".voice-status");
            if (status) status.textContent = "Voice not supported in this browser";
        }
        return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    const voiceBtn = document.getElementById("voiceBtn");
    const voiceStatus = document.getElementById("voiceStatus");
    const transcriptText = document.getElementById("transcriptText");

    // Start / stop toggle
    if (voiceBtn) {
        voiceBtn.addEventListener("click", () => {
            if (isListening) {
                stopListening();
            } else {
                startListening();
            }
        });
    }

    // On result
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;

        if (transcriptText) {
            transcriptText.textContent = `"${transcript}"`;
            transcriptText.style.fontStyle = "normal";
            transcriptText.style.color = "var(--text)";
        }

        // Parse the command
        const parsed = parseVoiceCommand(transcript);

        if (parsed && onResult) {
            onResult(parsed);
            speak(
                `${parsed.value} degrees ${getUnitName(parsed.from)} equals ${parsed.value} degrees ${getUnitName(parsed.to)}... converting now.`
            );
        } else {
            if (voiceStatus) voiceStatus.textContent = "Couldn't understand. Try again.";
            speak("Sorry, I couldn't understand that. Try saying something like: convert 37 Celsius to Fahrenheit.");
        }

        stopListening();
    };

    recognition.onerror = (event) => {
        console.warn("Speech error:", event.error);
        if (voiceStatus) voiceStatus.textContent = "Error: " + event.error;
        stopListening();
    };

    recognition.onend = () => {
        stopListening();
    };

    function startListening() {
        isListening = true;
        recognition.start();
        if (voiceBtn) voiceBtn.classList.add("listening");
        if (voiceStatus) voiceStatus.textContent = "Listening...";
    }

    function stopListening() {
        isListening = false;
        try { recognition.stop(); } catch (e) { /* ignore */ }
        if (voiceBtn) voiceBtn.classList.remove("listening");
        if (voiceStatus && voiceStatus.textContent === "Listening...") {
            voiceStatus.textContent = "Tap to speak";
        }
    }
}

/**
 * Parse a voice command string into conversion parameters.
 * Supports patterns like:
 *   "convert 37 celsius to fahrenheit"
 *   "100 degrees fahrenheit to celsius"
 *   "300 kelvin to celsius"
 *   "37 C to F"
 * @param {string} text
 * @returns {object|null} { value, from, to }
 */
function parseVoiceCommand(text) {
    const input = text.toLowerCase().trim();

    // Extract number
    const numMatch = input.match(/-?\d+\.?\d*/);
    if (!numMatch) return null;
    const value = parseFloat(numMatch[0]);

    // Extract units
    const unitMap = {
        celsius: "C", centigrade: "C", c: "C",
        fahrenheit: "F", f: "F",
        kelvin: "K", k: "K"
    };

    // Find "from" and "to" units
    // Pattern: {number} {unit} to {unit}
    const afterNum = input.substring(input.indexOf(numMatch[0]) + numMatch[0].length);
    const words = afterNum.replace(/degrees?/g, "").split(/\s+/).filter(Boolean);

    let fromUnit = null;
    let toUnit = null;
    let foundTo = false;

    for (const word of words) {
        const clean = word.replace(/[^a-z]/g, "");
        if (clean === "to" || clean === "in" || clean === "into") {
            foundTo = true;
            continue;
        }
        if (unitMap[clean]) {
            if (!foundTo) {
                fromUnit = unitMap[clean];
            } else {
                toUnit = unitMap[clean];
            }
        }
    }

    if (!fromUnit || !toUnit) return null;

    return { value, from: fromUnit, to: toUnit };
}

/**
 * Speak text using SpeechSynthesis.
 * @param {string} text
 */
export function speak(text) {
    if (!("speechSynthesis" in window)) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 0.8;

    // Try to use a good English voice
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
        v => v.lang.startsWith("en") && v.name.includes("Google")
    ) || voices.find(v => v.lang.startsWith("en"));

    if (preferred) utterance.voice = preferred;

    window.speechSynthesis.speak(utterance);
}

/**
 * Get readable unit name.
 */
function getUnitName(unit) {
    switch (unit) {
        case "C": return "Celsius";
        case "F": return "Fahrenheit";
        case "K": return "Kelvin";
        default: return unit;
    }
}
