/* ============================================
   ThermoVision — Theme Engine
   Dynamic temperature-reactive theming
   + particle background system
   ============================================ */

// Theme class names
const THEME_CLASSES = [
    "theme-freezing",
    "theme-cold",
    "theme-comfort",
    "theme-warm",
    "theme-hot",
    "theme-extreme"
];

/**
 * Apply the appropriate theme based on temperature.
 * @param {number} celsius - Temperature in Celsius
 */
export function applyTheme(celsius) {
    const body = document.body;

    // Remove all theme classes
    THEME_CLASSES.forEach(cls => body.classList.remove(cls));

    // Determine theme
    let theme;
    if (celsius < 0)        theme = "theme-freezing";
    else if (celsius < 15)  theme = "theme-cold";
    else if (celsius < 30)  theme = "theme-comfort";
    else if (celsius < 45)  theme = "theme-warm";
    else if (celsius < 60)  theme = "theme-hot";
    else                    theme = "theme-extreme";

    body.classList.add(theme);

    // Update ambient orb-3 to match accent
    updateAmbientOrb(celsius);
}

/**
 * Update the third ambient orb color dynamically.
 */
function updateAmbientOrb(celsius) {
    const orb3 = document.querySelector(".orb-3");
    if (!orb3) return;

    const style = getComputedStyle(document.documentElement);
    const accent = style.getPropertyValue("--accent").trim();
    orb3.style.background = accent;
}

/* ============================================
   Particle System
   Floating particles that react to temperature
   ============================================ */

let particles = [];
let particleCanvas = null;
let particleCtx = null;
let animFrame = null;
let currentTemp = 20;

class Particle {
    constructor(canvas) {
        this.canvas = canvas;
        this.reset();
    }

    reset() {
        this.x = Math.random() * this.canvas.width;
        this.y = Math.random() * this.canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.4 + 0.1;
        this.life = Math.random() * 200 + 100;
        this.maxLife = this.life;
    }

    update(temp) {
        // Speed increases with temperature
        const speedMultiplier = 0.3 + Math.abs(temp) / 100;

        this.x += this.speedX * speedMultiplier;
        this.y += this.speedY * speedMultiplier;
        this.life--;

        // Fade based on life
        this.opacity = (this.life / this.maxLife) * 0.4;

        // Wrap around
        if (this.x < 0) this.x = this.canvas.width;
        if (this.x > this.canvas.width) this.x = 0;
        if (this.y < 0) this.y = this.canvas.height;
        if (this.y > this.canvas.height) this.y = 0;

        if (this.life <= 0) this.reset();
    }

    draw(ctx, color) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = color.replace(")", `, ${this.opacity})`).replace("rgb", "rgba");
        ctx.fill();
    }
}

/**
 * Get particle color based on temperature.
 */
function getParticleColor(temp) {
    if (temp < 0)       return "rgb(56, 189, 248)";
    if (temp < 15)      return "rgb(6, 182, 212)";
    if (temp < 30)      return "rgb(34, 197, 94)";
    if (temp < 45)      return "rgb(245, 158, 11)";
    if (temp < 60)      return "rgb(249, 115, 22)";
    return "rgb(239, 68, 68)";
}

/**
 * Animation loop for particles.
 */
function animateParticles() {
    if (!particleCtx || !particleCanvas) return;

    particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);

    const color = getParticleColor(currentTemp);

    for (const p of particles) {
        p.update(currentTemp);
        p.draw(particleCtx, color);
    }

    // Draw connection lines between close particles
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 120) {
                const opacity = (1 - dist / 120) * 0.08;
                particleCtx.beginPath();
                particleCtx.moveTo(particles[i].x, particles[i].y);
                particleCtx.lineTo(particles[j].x, particles[j].y);
                particleCtx.strokeStyle = color.replace(")", `, ${opacity})`).replace("rgb", "rgba");
                particleCtx.lineWidth = 0.5;
                particleCtx.stroke();
            }
        }
    }

    animFrame = requestAnimationFrame(animateParticles);
}

/**
 * Initialize the particle system.
 */
export function initParticles() {
    particleCanvas = document.getElementById("particleCanvas");
    if (!particleCanvas) return;

    particleCtx = particleCanvas.getContext("2d");

    // Size canvas to window
    function resize() {
        particleCanvas.width = window.innerWidth;
        particleCanvas.height = window.innerHeight;
    }

    resize();
    window.addEventListener("resize", resize);

    // Create particles (fewer for performance)
    const count = Math.min(60, Math.floor(window.innerWidth / 25));
    particles = [];
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(particleCanvas));
    }

    animateParticles();
}

/**
 * Update particle behavior based on temperature.
 * @param {number} celsius
 */
export function updateParticles(celsius) {
    currentTemp = celsius;
}

/**
 * Cleanup particle animation.
 */
export function destroyParticles() {
    if (animFrame) {
        cancelAnimationFrame(animFrame);
        animFrame = null;
    }
}
