/**
 * @file schrodinger.js
 * Logique pour l'expérience de la Superposition Quantique
 */

const canvas = document.getElementById('schrodingerCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const restartBtn = document.getElementById('restartBtn');

let state = {
    x: 0,
    y: 0,
    radius: 80,
    isObserved: false,
    finalState: null, // "État 0" ou "État 1"
    animationFrameId: null,
    time: 0
};

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    state.x = canvas.width / 2;
    state.y = canvas.height / 2;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function resetSystem() {
    state.isObserved = false;
    state.finalState = null;
    scoreElement.innerText = "Indéterminé";
    scoreElement.style.color = "var(--accent)";
    restartBtn.innerText = "OBSERVER (Effondrement)";
}

function observeSystem() {
    if (state.isObserved) {
        // Si déjà observé, on relance l'expérience
        resetSystem();
        return;
    }

    // Moment de l'observation : effondrement probabiliste à 50%
    state.isObserved = true;
    state.finalState = Math.random() > 0.5 ? "ÉTAT A" : "ÉTAT B";
    
    scoreElement.innerText = state.finalState;
    if (state.finalState === "ÉTAT A") {
        scoreElement.style.color = "#a78bfa"; // Violet clair
    } else {
        scoreElement.style.color = "#f472b6"; // Rose clair
    }
    
    restartBtn.innerText = "Relancer l'Expérience";
}

// Events controls
restartBtn.addEventListener('click', observeSystem);

window.addEventListener('keydown', (e) => {
    if (e.code === "Space") {
        observeSystem();
    }
});


function drawUnobserved() {
    // Dessiner une fonction d'onde quantique qui oscille frénétiquement
    ctx.shadowBlur = 40;
    ctx.shadowColor = '#6ee7b7';
    
    // Multiple "fantomes"
    for (let i = 0; i < 15; i++) {
        const angle = state.time * 0.05 + (i * Math.PI * 2 / 15);
        const distance = Math.sin(state.time * 0.1) * 30 + 10;
        
        const px = state.x + Math.cos(angle) * distance * (Math.random()*1.5);
        const py = state.y + Math.sin(angle) * distance * (Math.random()*1.5);
        
        ctx.beginPath();
        ctx.arc(px, py, state.radius / 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(110, 231, 183, ${0.1 + Math.random()*0.3})`;
        ctx.fill();
    }

    // Halo d'incertitude central
    ctx.beginPath();
    ctx.arc(state.x, state.y, state.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(110, 231, 183, 0.1)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.5)';
    ctx.setLineDash([5, 15]);
    ctx.lineDashOffset = -state.time;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawObserved() {
    // L'état est figé
    ctx.shadowBlur = 50;
    let color = state.finalState === "ÉTAT A" ? '#a78bfa' : '#f472b6';
    ctx.shadowColor = color;
    
    ctx.beginPath();
    ctx.arc(state.x, state.y, state.radius * 0.8, 0, Math.PI * 2);
    
    const grad = ctx.createRadialGradient(state.x, state.y, 0, state.x, state.y, state.radius);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Trace d'onde stagnante (ondulation de choc)
    const shockwaveSize = state.radius * (1 + (state.time%20)/10);
    ctx.beginPath();
    ctx.arc(state.x, state.y, shockwaveSize, 0, Math.PI*2);
    ctx.strokeStyle = `rgba(255,255,255, ${0.5 - (state.time%20)/20})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Texte final
    ctx.fillStyle = "#fff";
    ctx.font = "bold 24px Inter";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state.finalState, state.x, state.y);
}

function animate() {
    state.time++;
    
    ctx.fillStyle = 'rgba(11, 15, 25, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!state.isObserved) {
        drawUnobserved();
    } else {
        drawObserved();
    }

    state.animationFrameId = requestAnimationFrame(animate);
}

// Initialise
resetSystem();
animate();
