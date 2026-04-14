/**
 * @file entanglement.js
 * Logique pour l'expérience de l'Intrication Quantique
 */

const canvas = document.getElementById('entanglementCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const restartBtn = document.getElementById('restartBtn');

let state = {
    particleA: null,
    particleB: null,
    score: 0,
    animationFrameId: null,
    entangled: false // Sont-elles en cours d'éloignement intriquées ?
};

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class EntangledParticle {
    constructor(x, y, vx, side) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.side = side; // "left" ou "right"
        this.state = "?"; // ?, Up, Down
        this.radius = 20;
        this.measured = false;
        
        // Cible X à atteindre pour se positionner
        this.targetX = side === "left" ? canvas.width * 0.25 : canvas.width * 0.75;
    }

    update() {
        if (!this.measured) {
            // Effet de flotement quantique
            this.y += Math.sin(Date.now() / 200 + (this.side==="left"?0:Math.PI)) * 0.5;
        }

        // Déplacement vers la zone de mesure
        if (this.side === "left" && this.x > this.targetX) {
            this.x += this.vx;
        } else if (this.side === "right" && this.x < this.targetX) {
            this.x += this.vx;
        }
    }

    draw(ctx) {
        // Ombre / Glow
        ctx.shadowBlur = this.measured ? 10 : 30;
        ctx.shadowColor = this.measured ? '#f0f4f8' : '#eab308'; // Jaune si intriqué, Blanc si mesuré

        // Cercle
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        
        if (!this.measured) {
            // Gradient superposé
            const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
            grad.addColorStop(0, 'rgba(234, 179, 8, 0.8)');
            grad.addColorStop(1, 'rgba(234, 179, 8, 0.2)');
            ctx.fillStyle = grad;
        } else {
            ctx.fillStyle = this.state === "UP" ? 'rgba(52, 211, 153, 0.8)' : 'rgba(248, 113, 113, 0.8)';
            ctx.shadowColor = this.state === "UP" ? '#34d399' : '#f87171';
        }
        
        ctx.fill();
        ctx.shadowBlur = 0; // reset

        // Texte état
        ctx.fillStyle = "#fff";
        ctx.font = "bold 16px Inter";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        let symbol = "?";
        if (this.state === "UP") symbol = "⬆️";
        if (this.state === "DOWN") symbol = "⬇️";
        ctx.fillText(symbol, this.x, this.y);
        
        // Indication de click si position atteinte et pas mesuré
        if (!this.measured && Math.abs(this.x - this.targetX) < 5) {
             ctx.font = "12px Inter";
             ctx.fillStyle = "rgba(255,255,255,0.5)";
             ctx.fillText("Clic pour Mesurer", this.x, this.y + 40);
        }
    }
}

function generatePair() {
    state.particleA = new EntangledParticle(canvas.width / 2, canvas.height / 2, -2, "left");
    state.particleB = new EntangledParticle(canvas.width / 2, canvas.height / 2, 2, "right");
    state.entangled = true;
}

// Effectue une mesure sur l'une des particules
function measureParticle(measuredSide) {
    if (!state.entangled) return;

    let p1, p2;
    if (measuredSide === "left") {
        p1 = state.particleA;
        p2 = state.particleB;
    } else {
        p1 = state.particleB;
        p2 = state.particleA;
    }

    if (p1.measured) return;

    // La première mesure donne un résultat 50/50
    const isUp = Math.random() > 0.5;
    
    p1.state = isUp ? "UP" : "DOWN";
    p1.measured = true;

    // La seconde prend INSTANTANÉMENT l'état opposé
    p2.state = isUp ? "DOWN" : "UP";
    p2.measured = true;

    state.entangled = false;
    state.score++;
    scoreElement.innerText = state.score;
}

// Events
canvas.addEventListener('mousedown', (e) => {
    // Calcul de la souris relative au canvas
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    if (state.particleA && !state.particleA.measured) {
        const dxA = mouseX - state.particleA.x;
        const dyA = mouseY - state.particleA.y;
        if (Math.sqrt(dxA*dxA + dyA*dyA) < 50) {
            measureParticle("left");
            return;
        }
    }
    
    if (state.particleB && !state.particleB.measured) {
        const dxB = mouseX - state.particleB.x;
        const dyB = mouseY - state.particleB.y;
        if (Math.sqrt(dxB*dxB + dyB*dyB) < 50) {
            // Emulation du clic droit aussi par sécurité, ou juste clic gauche sur la droite
            measureParticle("right");
        }
    }
});

// Empecher le menu clic droit sur canvas pour faciliter le test
canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

restartBtn.addEventListener('click', generatePair);

function animate() {
    ctx.fillStyle = 'rgba(11, 15, 25, 0.4)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (state.particleA && state.particleB) {
        // Dessin du lien d'intrication si lié
        if (state.entangled) {
            ctx.beginPath();
            ctx.moveTo(state.particleA.x, state.particleA.y);
            ctx.lineTo(state.particleB.x, state.particleB.y);
            
            // Ligne en zigzag ou onde pour le flow
            ctx.setLineDash([5, 10]);
            ctx.lineDashOffset = -Date.now() / 20;
            ctx.strokeStyle = 'rgba(234, 179, 8, 0.5)';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.setLineDash([]); // reset
        }

        state.particleA.update();
        state.particleB.update();
        
        state.particleA.draw(ctx);
        state.particleB.draw(ctx);
        
        // Emetteur au centre
        ctx.beginPath();
        ctx.arc(canvas.width/2, canvas.height/2, 10, 0, Math.PI*2);
        ctx.fillStyle = "rgba(255,255,255,0.2)";
        ctx.fill();
        ctx.font = "10px Inter";
        ctx.fillStyle = "#a0aec0";
        ctx.fillText("Source", canvas.width/2, canvas.height/2 - 20);
    }

    state.animationFrameId = requestAnimationFrame(animate);
}

// Initialise
generatePair();
animate();
