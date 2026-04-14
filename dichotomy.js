/**
 * @file dichotomy.js
 * Logique pour le paradoxe de la Dichotomie de Zénon
 */

const canvas = document.getElementById('dichoCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const stepBtn = document.getElementById('stepBtn');
const autoBtn = document.getElementById('autoBtn');
const restartBtn = document.getElementById('restartBtn');

// Settings du simulateur
let state = {
    startX: 100,
    targetX: 0, // Défini à resize
    currentX: 100, // Visual X (interpolé)
    logicalX: 100, // Math X (Position après la division théorique)
    remainingDistance: 1.0, // 1.0 = 100%
    steps: 0,
    autoMode: false,
    animationFrameId: null,
    visualZoom: 1.0,
    targetZoom: 1.0
};

function mapX(x) {
    return state.targetX - (state.targetX - x) * state.visualZoom;
}

// Variable pour gérer les fractions de décimales en JS sans float issues (on garde un BigInt/String pour l'affichage si besoin, ou on format précisemment)
function formatRemaining(val) {
    if (val === 1) return "100%";
    if (val === 0) return "0% (?)";
    // 1 -> 100
    // 0.5 -> 50
    // 0.25 -> 25
    // etc... 
    let percent = (val * 100);
    // On garde assez de précision pour que ce soit parlant
    // Si la valeur est très petite, toPrecision marche bien
    return percent.toFixed(Math.max(0, state.steps)) + "%";
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    state.targetX = canvas.width - 150;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);


function resetSystem() {
    state.currentX = state.startX;
    state.logicalX = state.startX;
    state.remainingDistance = 1.0;
    state.steps = 0;
    state.autoMode = false;
    state.visualZoom = 1.0;
    state.targetZoom = 1.0;
    autoBtn.innerText = "MODE AUTOMATIQUE";
    updateScore();
}

function updateScore() {
    // Mathématiquement : d = (1/2)^steps
    let mathVal = Math.pow(0.5, state.steps);
    // Affichage spécifique pour gérer la limite du float js : on passe sur toFixed ou toPrecision
    
    // Convert logic to UI
    let percent = (mathVal * 100);
    let str = "";
    if (state.steps < 20) {
        str = percent.toFixed(state.steps) + "%";
    } else {
        str = percent.toExponential(4) + "%"; // On passe en base expo pour les infiniments petits
    }
    
    scoreElement.innerHTML = `Étape ${state.steps}<br/><span style="color:#6ee7b7; font-size: 1rem;">${str}</span>`;
}

function doNextStep() {
    if (state.autoMode && Math.random() < 0.05) return; // limit freq in logic or do it differently
    // Calcul de la moitié mathématique et affectation
    state.steps++;
    const distToTarget = state.targetX - state.logicalX;
    state.logicalX += distToTarget / 2;
    updateScore();
}

stepBtn.addEventListener('click', () => {
    state.autoMode = false;
    autoBtn.innerText = "MODE AUTOMATIQUE";
    doNextStep();
});

autoBtn.addEventListener('click', () => {
    state.autoMode = !state.autoMode;
    autoBtn.innerText = state.autoMode ? "STOP AUTO" : "MODE AUTOMATIQUE";
});

restartBtn.addEventListener('click', resetSystem);

window.addEventListener('keydown', (e) => {
    if (e.code === "Space") {
        state.autoMode = false;
        autoBtn.innerText = "MODE AUTOMATIQUE";
        doNextStep();
    }
    if (e.code === "KeyA") {
        state.autoMode = !state.autoMode;
        autoBtn.innerText = state.autoMode ? "STOP AUTO" : "MODE AUTOMATIQUE";
    }
});


function drawEnvironment() {
    ctx.fillStyle = 'rgba(11, 15, 25, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ligne d'arrivée
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#f87171'; // Cible rouge
    ctx.fillStyle = '#f87171';
    ctx.fillRect(state.targetX, 0, 4, canvas.height);

    // Dessin de la cible
    ctx.beginPath();
    ctx.arc(state.targetX, canvas.height/2, 20, 0, Math.PI*2);
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(state.targetX, canvas.height/2, 10, 0, Math.PI*2);
    ctx.fillStyle = '#f87171';
    ctx.fill();

    // Ligne visuelle du sol mental
    ctx.shadowBlur = 0;
    ctx.setLineDash([5, 15]);
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath();
    ctx.moveTo(mapX(state.startX), canvas.height/2);
    ctx.lineTo(state.targetX, canvas.height/2);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawArrow() {
    // Smooth interpolation (Zeno effect makes it slow down naturally!)
    state.currentX += (state.logicalX - state.currentX) * 0.1;
    
    // Calcul et lissage du zoom (distance minimale affichée = 300px)
    let dist = Math.max(state.targetX - state.currentX, 1e-10);
    const minVisualDistance = 300;
    if (dist > 0 && dist < minVisualDistance) {
        state.targetZoom = minVisualDistance / dist;
    } else {
        state.targetZoom = 1.0;
    }
    state.visualZoom += (state.targetZoom - state.visualZoom) * 0.05;

    const drawnArrowX = mapX(state.currentX);
    const drawnStartX = mapX(state.startX);
    const y = canvas.height/2;

    // Traînée / distance parcourue
    ctx.fillStyle = 'rgba(110, 231, 183, 0.1)';
    ctx.fillRect(drawnStartX, y - 2, drawnArrowX - drawnStartX, 4);

    // Flèche (Particule vibrante pour rappeler que c'est un système quantique-friendly)
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#6ee7b7';
    ctx.fillStyle = '#6ee7b7';
    
    // Triangle simple pour la flèche (Taille conservée malgré le zoom)
    ctx.beginPath();
    ctx.moveTo(drawnArrowX + 15, y);
    ctx.lineTo(drawnArrowX - 10, y - 8);
    ctx.lineTo(drawnArrowX - 10, y + 8);
    ctx.fill();

    // Affichage des informations de Zoom
    if (state.visualZoom > 1.2) {
        ctx.fillStyle = "#fcd34d";
        ctx.font = "italic 16px Inter";
        ctx.textAlign = "center";
        
        ctx.fillText(`Zoom x${state.visualZoom.toExponential(2)}`, state.targetX, y - 60);
        
        ctx.fillStyle = "#fff";
        ctx.textAlign = "right";
        ctx.font = "italic 14px Inter";
        ctx.fillText("L'espace environnant s'étire (Mais la limite n'est jamais franchie)...", drawnArrowX - 20, y - 20);
    }
}

// Tick compteur frames auto
let frames = 0;
function animate() {
    frames++;
    drawEnvironment();
    drawArrow();

    // Mode auto avec décélération de rythme pour qu'il ait le temps de rendre les demis-pas
    // On le fait avancer tous les X frames, X dépendant de distance ? Non, disons freq constante pour montrer que le temps avance tjr mais la distance fond
    if (state.autoMode && frames % 15 === 0) {
        doNextStep();
    }

    state.animationFrameId = requestAnimationFrame(animate);
}

// Initialise
resetSystem();
animate();
