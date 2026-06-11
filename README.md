#  ThermoVision

**Temperature Intelligence Platform**

Convert • Visualize • Understand

---

##  Overview

ThermoVision is a premium web application that goes beyond simple temperature conversion. It's a **Temperature Intelligence Platform** that converts, visualizes, and provides insights about temperatures between Celsius, Fahrenheit, and Kelvin scales.

Built as **Task 1** of the **SkillCraft Technology Software Engineering Internship**.

---

##  Features

### Core
-  **Real-time Conversion** — No button needed; results update as you type
-  **Animated Thermometer** — Visual temperature gauge with glow effects
-  **Temperature Intelligence** — Thermal profiles, risk levels, recommendations
-  **Temperature Universe** — Interactive scale from Absolute Zero to Sun's surface

### Advanced
-  **Analytics Dashboard** — Chart.js-powered conversion trend analysis
-  **Persistent History** — LocalStorage-backed conversion log with timestamps
-  **CSV Export** — Download your conversion history
-  **Voice Commands** — "Convert 37 Celsius to Fahrenheit"
-  **Voice Output** — Hear conversion results spoken aloud

### Design
-  **Dynamic Themes** — UI colors shift based on temperature (6 themes)
-  **Particle System** — Canvas-based particles that react to temperature
-  **Glassmorphism UI** — Premium frosted glass card design
-  **Ambient Background** — Floating gradient orbs with animations
-  **Fully Responsive** — Mobile-first design with fluid grid layout
-  **Accessible** — Reduced motion support, ARIA labels, semantic HTML

---

##  Architecture

```
ThermoVision/
├── index.html              # Application shell
├── css/
│   ├── style.css           # Design system & layout
│   ├── animations.css      # Keyframe animations
│   └── themes.css          # Temperature-reactive themes
├── js/
│   ├── app.js              # Application controller (orchestrator)
│   ├── converter.js         # Pure conversion logic (no DOM)
│   ├── thermometer.js       # Thermometer + scale visualization
│   ├── insights.js          # Intelligence engine + fact database
│   ├── themeEngine.js       # Dynamic theming + particle system
│   ├── history.js           # LocalStorage persistence + CSV export
│   ├── chart.js             # Chart.js analytics
│   └── speech.js            # Voice input/output
├── manifest.json            # PWA manifest
├── service-worker.js        # Offline caching
└── README.md
```

### Module Responsibilities

| Module | Role |
|--------|------|
| `app.js` | Event listeners, module coordination, initialization |
| `converter.js` | Pure math — zero DOM, fully testable |
| `thermometer.js` | Thermometer fill, glow, scale marker positioning |
| `insights.js` | 17-entry fact DB, 8 thermal profiles, intelligence engine |
| `themeEngine.js` | 6 reactive themes, canvas particle system |
| `history.js` | CRUD operations on localStorage, CSV export |
| `chart.js` | Chart.js configuration, range filtering, stats |
| `speech.js` | SpeechRecognition parsing, SpeechSynthesis output |

---

##  Getting Started

1. Clone or download this project
2. Open `index.html` in a modern browser
3. Start typing a temperature — everything updates in real-time!

> **Note:** Voice commands require Chrome or Edge for best SpeechRecognition support.

---

##  Technologies

- **HTML5** — Semantic structure
- **CSS3** — Custom properties, Grid, Flexbox, Backdrop Filter, Animations
- **JavaScript (ES Modules)** — Modular architecture with imports/exports
- **Chart.js 4** — Data visualization
- **Web Speech API** — Voice recognition & synthesis
- **LocalStorage** — Client-side data persistence
- **Service Workers** — PWA offline support

---

##  Temperature Themes

| Range | Theme | Accent |
|-------|-------|--------|
| < 0°C | Freezing | 🔵 Blue |
| 0–15°C | Cold | 🩵 Cyan |
| 15–30°C | Comfort | 🟢 Green |
| 30–45°C | Warm | 🟡 Amber |
| 45–60°C | Hot | 🟠 Orange |
| > 60°C | Extreme | 🔴 Red |

---

##  Author

**Sampath Malleboina**
SkillCraft Technology — Software Engineering Intern (2026)

---

##  License

This project is created for educational and portfolio purposes as part of the SkillCraft Technology internship program.
