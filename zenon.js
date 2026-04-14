/**
 * @file zenon.js
 * Logique pour l'expérience de l'Effet Zénon Quantique
 */

const canvas = document.getElementById('zenonCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const restartBtn = document.getElementById('restartBtn');

let state = {
    x: 0,
    y: 0,
    radius: 60,
    evolutionState: 0, // 0 = état initial, 1 = désintégré / muté
    isDecayed: false,
    animationFrameId: null,
    evolutionSpeed: 0.003, // Vitesse à laquelle la particule évolue si non observée
    particles: [] // Effet visuel
};

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    state.x = canvas.width / 2;
    state.y = canvas.height / 2;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function measureSystem() {
    if (state.isDecayed) {
        // Redémarrer
        state.isDecayed = false;
        state.evolutionState = 0;
        state.particles = [];
        return;
    }

    // Le fait de mesurer (même si pas fini) "collapse" l'évolution à 0 grâce à l'effet Zénon
    state.evolutionState = 0;
    
    // Feedback visuel de la mesure
    createMeasurementPulse();
}

function createMeasurementPulse() {
    // Petit flash ou onde de choc centripète 
    for(let i=0; i<8; i++) {
        state.particles.push({
            x: state.x + (Math.random() - 0.5)*150,
            y: state.y + (Math.random() - 0.5)*150,
            life: 1.0,
            type: 'pulse'
        });
    }
}

restartBtn.addEventListener('click', measureSystem);
window.addEventListener('keydown', (e) => {
    if (e.code === "Space") measureSystem();
});

function drawSystem() {
    // interpolation des couleurs entre Stable (cyan) et Instable (rouge)
    // RGB Cyan = 110, 231, 183
    // RGB Rouge = 248, 113, 113
    
    const r = Math.round(110 + (248 - 110) * state.evolutionState);
    const g = Math.round(231 + (113 - 231) * state.evolutionState);
    const b = Math.round(183 + (113 - 183) * state.evolutionState);
    
    const currentColor = `rgb(${r}, ${g}, ${b})`;
    
    ctx.shadowBlur = 30 + (Math.random() * 20 * state.evolutionState); // tremblote quand ça évolue
    ctx.shadowColor = currentColor;
    
    ctx.beginPath();
    ctx.arc(state.x, state.y, state.radius, 0, Math.PI * 2);
    
    const grad = ctx.createRadialGradient(state.x, state.y, 0, state.x, state.y, state.radius);
    grad.addColorStop(0, currentColor);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.2)`);
    ctx.fillStyle = grad;
    ctx.fill();

    // Petites étincelles qui fuient le noyau (désintégration)
    if (state.evolutionState > 0.3 && !state.isDecayed) {
        if (Math.random() < state.evolutionState) {
            state.particles.push({
                x: state.x + (Math.random()-0.5)*20,
                y: state.y + (Math.random()-0.5)*20,
                vx: (Math.random() - 0.5) * 5,
                vy: (Math.random() - 0.5) * 5,
                life: 1.0,
                type: 'decay'
            });
        }
    }
}

function updateAndDrawParticles() {
    for (let i = state.particles.length-1; i >= 0; i--) {
        let p = state.particles[i];
        
        if (p.type === 'pulse') {
            // Se dirige vers le centre (mesure)
            p.x += (state.x - p.x) * 0.1;
            p.y += (state.y - p.y) * 0.1;
            p.life -= 0.05;
            ctx.fillStyle = `rgba(255,255,255,${p.life})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3, 0, Math.PI*2);
            ctx.fill();
        } else {
            // Fuit le centre (désintégration)
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.02;
            
            const r = Math.round(110 + (248 - 110) * state.evolutionState);
            const g = Math.round(231 + (113 - 231) * state.evolutionState);
            const b = Math.round(183 + (113 - 183) * state.evolutionState);
            
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.life})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI*2);
            ctx.fill();
        }
        
        if (p.life <= 0) state.particles.splice(i, 1);
    }
}

function animate() {
    ctx.fillStyle = 'rgba(11, 15, 25, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!state.isDecayed) {
        state.evolutionState += state.evolutionSpeed;
        if (state.evolutionState >= 1) {
            state.evolutionState = 1;
            state.isDecayed = true;
        }
    }
    
    let percentStr = Math.round((1 - state.evolutionState) * 100) + "%";
    if (state.isDecayed) percentStr = "DÉSINTÉGRÉ";
    scoreElement.innerText = percentStr;
    
    if (state.evolutionState < 0.5) scoreElement.style.color = "#6ee7b7";
    else if (state.evolutionState < 0.8) scoreElement.style.color = "#fcd34d"; // jaune
    else scoreElement.style.color = "#f87171"; // rouge

    if (state.isDecayed) {
        restartBtn.innerText = "Réinitialiser";
    } else {
        restartBtn.innerText = "MESURER (Clic Répété)";
    }

    drawSystem();
    updateAndDrawParticles();

    state.animationFrameId = requestAnimationFrame(animate);
}

// Initialise
measureSystem();
animate();
