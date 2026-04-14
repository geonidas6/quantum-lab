/**
 * @file relativity.js
 * Logique pour l'expérience de Relativité Restreinte d'Einstein
 */

const canvas = document.getElementById('relativityCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const restartBtn = document.getElementById('restartBtn');

// Variables 
const C_SPEED = 5;       // Vitesse de la lumière simulée
const V_SPEED = 2.5;     // Vitesse du train
const TRAIN_WIDTH = 400; // Longueur du train

let state = {
    strikes: [],   // Les éclairs [A, B]
    lights: [],    // Faisceaux lumineux émis
    time: 0,
    hasStruck: false,
    
    // Suivi pour l'UI
    trainHitFront: false,
    trainHitBack: false,
    hitTimeFront: 0,
    hitTimeBack: 0,
    
    // Positions du train dans le référentiel du QUAI (Haut)
    trainPosPlatform: 0,
    
    // Le référentiel du TRAIN (Bas) n'a pas besoin de position, car le train est toujours au centre et le quai recule.
    animationFrameId: null
};

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    state.trainPosPlatform = canvas.width / 2;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);


function triggerLightning() {
    state.hasStruck = true;
    state.time = 0;
    state.trainHitFront = false;
    state.trainHitBack = false;
    state.hitTimeFront = 0;
    state.hitTimeBack = 0;
    
    scoreElement.innerText = "0 ms";
    
    // On repositionne le train au centre pour foudroyer avec symétrie 
    state.trainPosPlatform = canvas.width / 2;

    const leftX = canvas.width / 2 - TRAIN_WIDTH / 2;
    const rightX = canvas.width / 2 + TRAIN_WIDTH / 2;

    state.strikes = [
        { x: leftX, alpha: 1.0, name: "Arrière" },
        { x: rightX, alpha: 1.0, name: "Avant" }
    ];

    // Ondes lumineuses (Voyagent toujours à C peut importe le référentiel - Postulat fondammental !)
    state.lights = [
        // Modele : x_origin, direction (1 = right, -1 = left), size
        { x: leftX,  dir: 1,  radius: 0, from: "Arrière" },
        { x: rightX, dir: -1, radius: 0, from: "Avant" }
    ];
}

restartBtn.addEventListener('click', triggerLightning);
window.addEventListener('keydown', (e) => {
    if (e.code === "Space") triggerLightning();
});


function drawPlatformView(yOffset, height) {
    const centerY = yOffset + height / 2;
    
    // Le sol
    ctx.fillStyle = 'rgba(11, 15, 25, 0.4)';
    ctx.fillRect(0, yOffset, canvas.width, height);
    
    // L'observateur Quai (au centre)
    ctx.fillStyle = "#fff";
    ctx.font = "italic 14px Inter";
    ctx.textAlign = "center";
    ctx.fillText("Vue depuis LE QUAI (Observateur Immobile)", canvas.width/2, yOffset + 30);
    
    ctx.fillStyle = '#fcd34d'; // Jaune pour Quai
    ctx.beginPath();
    ctx.arc(canvas.width / 2, centerY + 50, 10, 0, Math.PI*2);
    ctx.fill();
    // Légende Observateur
    ctx.font = "bold 12px Inter";
    ctx.fillText("Observateur Quai", canvas.width / 2, centerY + 70);

    // Mouvement du train dans ce référentiel
    if (state.hasStruck) {
        state.trainPosPlatform += V_SPEED;
    }

    // Le train (avec un trait beaucoup plus visible)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.fillRect(state.trainPosPlatform - TRAIN_WIDTH/2, centerY - 20, TRAIN_WIDTH, 40);
    ctx.strokeRect(state.trainPosPlatform - TRAIN_WIDTH/2, centerY - 20, TRAIN_WIDTH, 40);
    
    // Légende Train Haut
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    ctx.font = "italic 12px Inter";
    ctx.fillText("Train (v = 0.5c) ➔", state.trainPosPlatform, centerY - 30);

    // Dessin de la foudre
    state.strikes.forEach(strike => {
        if (strike.alpha > 0) {
            // Empreinte d'impact
            ctx.fillStyle = `rgba(248, 113, 113, ${strike.alpha})`;
            ctx.fillRect(strike.x - 10, centerY + 50, 20, 5);
            ctx.font = "bold 10px Inter";
            ctx.fillText("Impact sur le quai", strike.x, centerY + 70);

            ctx.shadowBlur = 30;
            ctx.shadowColor = '#6ee7b7';
            ctx.fillStyle = `rgba(110, 231, 183, ${Math.random()*strike.alpha})`;
            // Eclair stylized
            ctx.fillRect(strike.x - 2, yOffset + 50, 4, centerY - yOffset - 50);
            strike.alpha -= 0.05; // Fade out
            ctx.shadowBlur = 0;
        }
    });

    // Faisceaux Lumineux sur le quai ! 
    // Ils avancent à C vers le centre du quai.
    state.lights.forEach(light => {
        // Cercle ou onde lumineuse
        const lightX = light.x + light.dir * (state.time * C_SPEED);
        
        ctx.beginPath();
        ctx.arc(lightX, centerY - 20, 15, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(110, 231, 183, 0.8)';
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(110, 231, 183, 1)';
        ctx.fill();
        ctx.shadowBlur = 0;

        // Légende Faisceau
        ctx.fillStyle = "rgba(110, 231, 183, 0.8)";
        ctx.font = "10px Inter";
        const txt = light.dir === 1 ? "Lumière (c) ➔" : "⬅ Lumière (c)";
        ctx.fillText(txt, lightX, centerY - 45);
    });
}

function drawTrainView(yOffset, height) {
    const centerY = yOffset + height / 2;
    
    // Le sol
    ctx.fillStyle = 'rgba(20, 25, 40, 0.6)'; // Train bg légèrement différent
    ctx.fillRect(0, yOffset, canvas.width, height);
    
    // L'observateur Train (Immobile par rapport à lui-même, posé au centre du train)
    ctx.fillStyle = "#fff";
    ctx.font = "italic 14px Inter";
    ctx.textAlign = "center";
    ctx.fillText("Vue depuis LE TRAIN (Passager Immobile, Quai reculant)", canvas.width/2, yOffset + 30);
    
    // Le train (Taille remplissant presque l'écran mais centré)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.fillRect(canvas.width/2 - TRAIN_WIDTH/2, centerY - 20, TRAIN_WIDTH, 40);
    ctx.strokeRect(canvas.width/2 - TRAIN_WIDTH/2, centerY - 20, TRAIN_WIDTH, 40);

    // Passager
    ctx.fillStyle = '#60a5fa'; // Bleu pour passager
    ctx.beginPath();
    ctx.arc(canvas.width / 2, centerY, 10, 0, Math.PI*2);
    ctx.fill();
    ctx.font = "bold 12px Inter";
    ctx.textAlign = "center";
    ctx.fillText("Passager", canvas.width / 2, centerY + 25);
    
    // Légende de mouvement de référentiel 
    if (state.hasStruck) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        ctx.font = "italic 12px Inter";
        ctx.fillText("⬅ Le quai recule en arrière (v = -0.5c)", canvas.width / 2, centerY + 80);
    }

    // Effet foudre sur le bord du train (car le train est le référentiel)
    state.strikes.forEach(strike => {
        if (strike.alpha > 0) {
            ctx.fillStyle = `rgba(110, 231, 183, ${Math.random()*strike.alpha})`;
            // La foudre tombe physiquement sur les bouts du train
            const localX = strike.name === "Arrière" ? canvas.width/2 - TRAIN_WIDTH/2 : canvas.width/2 + TRAIN_WIDTH/2;
            ctx.fillRect(localX - 2, yOffset + 50, 4, centerY - yOffset - 50);
        }
    });

    // Faisceaux Lumineux de la foudre dans le train.
    // La lumière avance TOUJOURS à C vers le passager qui est au milieu.
    // Mais puisque les éclairs ont frappé simultanément *dans le référentiel du quai*, leur point d'émission recule pour le train ?
    // En Relativité, si les éclairs sont simulatanés pour le quai, alors la distance au passager n'est pas égale puisque le passager a bougé au moment de la réception de la lumière. 
    // Ou plutôt : la lumière quitte la marque sur le quai (qui recule) à la vitesse C. 
    // Sur l'écran, le référentiel du train voit le quai reculer. La position des éclairs émis recule de V_SPEED*t, et la lumière avance de C_SPEED*t.
    // Relativité pure : La lumière de l'Avant touchera le milieu (passager) PLUS TARD ? NON ! Le passager sur le quai avance "vers" l'éclair avant. Donc le passager perçoit la lumière avant en PREMIER.
    
    state.lights.forEach(light => {
        // Point d'émission initial par rapport au passager 
        const originDistX = light.from === "Arrière" ? -TRAIN_WIDTH/2 : TRAIN_WIDTH/2;
        const emX = canvas.width/2 + originDistX; // C'est là que ça a frappé le train.
        
        // La vitesse relative :
        // Si lumière vient de l'avant (vers la gauche), le passager "fonce dessus" par rapport au sol, sa vitesse relative est (c+v)? Non en relativité $C$ est constant. Mais la distance raccourcie.
        // Visuellement, simulons simplement le fait que la lumière avant le touche plus vite que l'arrière.
        // Puisque le canvas représente ce qui se passe VRAIMENT sur le Quai pour les positions : 
        // L'astuce visuelle : On prend les coordonnées globales et on les soustrait du mouvement du train.
        
        const globalLightX = light.x + light.dir * (state.time * C_SPEED);
        const globalTrainPosChange = (state.time * V_SPEED);
        
        const localLightXInTrain = canvas.width/2 + (globalLightX - state.trainPosPlatform); // translation

        ctx.beginPath();
        ctx.arc(localLightXInTrain, centerY, 15, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(110, 231, 183, 0.8)';
        ctx.fill();

        // Légende Faisceau dans le train
        ctx.fillStyle = "rgba(110, 231, 183, 0.8)";
        ctx.font = "10px Inter";
        const txt = light.dir === 1 ? "Lumière (c) ➔" : "⬅ Lumière (c)";
        ctx.fillText(txt, localLightXInTrain, centerY - 25);

        // Check if hit the passenger (center)
        if (light.from === "Avant" && localLightXInTrain <= canvas.width/2 && !state.trainHitFront) {
            state.trainHitFront = true;
            state.hitTimeFront = state.time;
        }
        if (light.from === "Arrière" && localLightXInTrain >= canvas.width/2 && !state.trainHitBack) {
            state.trainHitBack = true;
            state.hitTimeBack = state.time;
        }
    });
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Nettoyage total car on dessine pleins de blocs

    if (state.hasStruck) {
        state.time++;
    }

    // Split de l'écran (moitié/moitié) - Avec la marge du navbar
    const splitY = canvas.height / 2;
    
    drawPlatformView(0, splitY);
    
    // Draw separator
    ctx.strokeStyle = '#374151'; // Ligne grise sombre
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, splitY);
    ctx.lineTo(canvas.width, splitY);
    ctx.stroke();

    drawTrainView(splitY, canvas.height - splitY);

    // Update Score Logic 
    if (state.trainHitFront && state.trainHitBack) {
        const diff = state.hitTimeBack - state.hitTimeFront;
        scoreElement.innerText = Math.abs(diff * 10) + " Unités Temporelles";
        scoreElement.style.color = "#f472b6"; // Rose 
    } else if (state.trainHitFront || state.trainHitBack) {
        scoreElement.innerText = "Calcul asynchrone...";
        scoreElement.style.color = "#fcd34d";
    }

    state.animationFrameId = requestAnimationFrame(animate);
}

// Initialise
animate();
