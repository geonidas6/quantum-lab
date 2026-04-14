/**
 * @file script.js
 * Logique de la simulation quantique (Fentes d'Young)
 * Implémentée en utilisant des classes ES6 et requestAnimationFrame.
 */

// Sélection des éléments HTML
const canvas = document.getElementById('quantumCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const restartBtn = document.getElementById('restartBtn');

// Variables de configuration (Modifiables via touches ZQSD et flèches)
let config = {
    barrierX: 0,           // Position X de la barrière (définie dans resize)
    barrierWidth: 20,      // Épaisseur de la barrière (Touches Z/S)
    slitDistance: 100,     // Écartement des fentes (Touches Q/D)
    slitSize: 30,          // Taille des fentes
    emissionRate: 5,       // Fréquence d'émission (Touches Haut/Bas)
    particleSpeed: 4,      // Vitesse des particules
    waveLength: 20         // Longueur d'onde simulée
};

// État du jeu
let state = {
    particles: [],
    detectedCount: 0,
    screenHits: [],        // Enregistre les impacts sur l'écran pour l'historique
    animationFrameId: null
};

/**
 * Ajuste la taille du canvas pour qu'il soit responsive.
 */
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    config.barrierX = canvas.width / 2;
}

// Initialisation de la taille
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

/**
 * Classe représentant une particule quantique quantique
 */
class Particle {
    constructor() {
        this.x = 50; // Source à gauche
        this.y = canvas.height / 2;
        
        // La particule se dirige aléatoirement vers l'une des deux fentes
        this.targetSlitSign = Math.random() < 0.5 ? 1 : -1;
        this.targetSlitY = (canvas.height / 2) + (this.targetSlitSign * config.slitDistance / 2);
        
        // Calcul du vecteur vitesse vers la fente
        const dx = config.barrierX - this.x;
        const dy = this.targetSlitY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        this.vx = (dx / dist) * config.particleSpeed;
        this.vy = (dy / dist) * config.particleSpeed;
        
        this.phase = 0; // 0: Avant la barrière, 1: Après la barrière
        this.color = 'rgba(110, 231, 183, 0.8)';
        this.size = 2;
        this.history = []; // Pour dessiner une légère traînée
    }

    update() {
        this.history.push({ x: this.x, y: this.y });
        if (this.history.length > 10) {
            this.history.shift();
        }

        this.x += this.vx;
        this.y += this.vy;

        // Si on atteint la barrière
        if (this.phase === 0 && this.x >= config.barrierX) {
            this.phase = 1;

            // Une fois la fente passée, on détermine un point d'impact sur l'écran de droite
            // en suivant la distribution de probabilité d'interférence
            const screenX = canvas.width - 50;
            const distToScreen = screenX - this.x;
            
            // Calcul aléatoire basé sur la probabilité d'interférence
            // Méthode de rejet de von Neumann pour générer la distribution
            let targetHitY = 0;
            let accepted = false;
            
            while (!accepted) {
                // Point sur l'écran (y relatif au centre)
                const yRel = (Math.random() - 0.5) * canvas.height;
                const d = config.slitDistance;
                const lambda = config.waveLength;
                const L = distToScreen;
                
                // Différence de marche
                const theta = Math.atan2(yRel, L);
                const phaseDiff = (2 * Math.PI * d * Math.sin(theta)) / lambda;
                
                // Intensite résultante I = I0 * cos^2(delta/2)
                const intensity = Math.pow(Math.cos(phaseDiff / 2), 2);
                
                // Enveloppe (atténuation sur les bords)
                const envelope = Math.exp(-Math.pow(yRel / (canvas.height / 3), 2));
                
                const probability = intensity * envelope;
                
                if (Math.random() < probability) {
                    targetHitY = (canvas.height / 2) + yRel;
                    accepted = true;
                }
            }

            // Calcul du nouveau vecteur vitesse
            const dy = targetHitY - this.y;
            const newDist = Math.sqrt(distToScreen * distToScreen + dy * dy);
            
            this.vx = (distToScreen / newDist) * config.particleSpeed;
            this.vy = (dy / newDist) * config.particleSpeed;
        }
    }

    draw(ctx) {
        // Traînée de la particule
        ctx.beginPath();
        if (this.history.length > 0) {
            ctx.moveTo(this.history[0].x, this.history[0].y);
            for (let i = 1; i < this.history.length; i++) {
                ctx.lineTo(this.history[i].x, this.history[i].y);
            }
        }
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.2)';
        ctx.lineWidth = this.size;
        ctx.stroke();

        // Tête de la particule
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(110, 231, 183, 1)';
    }

    /**
     * Vérifie si la particule a touché l'écran de détection
     */
    isOffScreen() {
        return this.x >= canvas.width - 50;
    }
}

/**
 * Dessine les éléments statiques : Source, Barrière et Écran (Détecteur)
 */
function drawEnvironment() {
    // Couleur principale du design
    const accent = '#6ee7b7';
    const barrierColor = 'rgba(255, 255, 255, 0.2)';
    
    // Source
    ctx.beginPath();
    ctx.arc(50, canvas.height / 2, 10, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.shadowBlur = 20;
    ctx.shadowColor = accent;

    // Ligne de l'écran de détection
    ctx.shadowBlur = 0;
    ctx.fillStyle = barrierColor;
    ctx.fillRect(canvas.width - 50, 0, 4, canvas.height);

    // Dessin de la barrière avec les deux fentes
    const centerY = canvas.height / 2;
    const slit1Top = centerY - (config.slitDistance / 2) - config.slitSize;
    const slit1Bottom = centerY - (config.slitDistance / 2) + config.slitSize;
    const slit2Top = centerY + (config.slitDistance / 2) - config.slitSize;
    const slit2Bottom = centerY + (config.slitDistance / 2) + config.slitSize;

    // Panneau du haut
    ctx.fillRect(config.barrierX, 0, config.barrierWidth, slit1Top);
    
    // Panneau central (entre les fentes)
    ctx.fillRect(config.barrierX, slit1Bottom, config.barrierWidth, slit2Top - slit1Bottom);
    
    // Panneau du bas
    ctx.fillRect(config.barrierX, slit2Bottom, config.barrierWidth, canvas.height - slit2Bottom);
    
    // Dessiner les impacts accumulés sur l'écran
    ctx.fillStyle = 'rgba(110, 231, 183, 0.5)';
    state.screenHits.forEach(hit => {
        ctx.fillRect(canvas.width - 48, hit.y, 10, 2);
    });
}

/**
 * Boucle d'animation principale (60 FPS)
 */
function animate() {
    // Effacer le canvas avec un effet de rémanence pour des trainées plus douces (Optionnel)
    ctx.fillStyle = 'rgba(11, 15, 25, 0.3)'; // Couleur de fond avec de la transparence
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawEnvironment();

    // Génération de nouvelles particules
    if (Math.random() < (config.emissionRate / 10)) {
        state.particles.push(new Particle());
    }

    // Mise à jour et dessin des particules
    for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.update();
        p.draw(ctx);

        // Détection d'impact
        if (p.isOffScreen()) {
            state.detectedCount++;
            scoreElement.innerText = state.detectedCount;
            // Enregistrement de l'impact pour peindre le pattern d'interférence
            state.screenHits.push({ y: p.y });
            state.particles.splice(i, 1);
        }
    }

    // Nettoyage de l'historique des impacts si trop nombreux pour la perf
    if (state.screenHits.length > 5000) {
        state.screenHits.shift();
    }

    state.animationFrameId = requestAnimationFrame(animate);
}

/**
 * Réinitialisation de l'expérience
 */
function restartSimulation() {
    state.particles = [];
    state.screenHits = [];
    state.detectedCount = 0;
    scoreElement.innerText = '0';
}

// --- Gestion des événements (Clavier) ---
window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    
    // Z/S : Épaisseur de la barrière
    if (key === 'z') config.barrierWidth = Math.min(config.barrierWidth + 5, 100);
    if (key === 's') config.barrierWidth = Math.max(config.barrierWidth - 5, 5);
    
    // Q/D : Écartement des fentes
    if (key === 'q') config.slitDistance = Math.min(config.slitDistance + 10, 300);
    if (key === 'd') config.slitDistance = Math.max(config.slitDistance - 10, 20);
    
    // Flèches : Fréquence d'émission
    if (e.key === 'ArrowUp') config.emissionRate = Math.min(config.emissionRate + 1, 20);
    if (e.key === 'ArrowDown') config.emissionRate = Math.max(config.emissionRate - 1, 1);
});

// Bouton Restart
restartBtn.addEventListener('click', restartSimulation);

// Lancement de la simulation
animate();
