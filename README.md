# 🌌 QuantumLab : Observatoire & Simulateur Quantique

**QuantumLab** est une application web interactive conçue pour simuler les expériences de pensée les plus célèbres de l'Histoire de la physique et de la mécanique quantique. 

Le labo est développé entièrement sans framework extérieur (HTML5, Vanilla JavaScript) et utilise le rendu dynamique natif de votre navigateur via l'élément `<canvas>` pour faire "tourner" le code physique à 60 images par secondes ! L'Interface est conçue de façon moderne avec un mode sombre (Dark Mode) et des effets de *Glassmorphism*.

## 🧪 Expériences Disponibles

Le panel de navigation centralisé vous permet d'accéder aux 6 expériences simulées dans ce projet :

1. **Les Fentes d'Young (`index.html`)**
   Observez la dualité Onde-Particule d'un objet quantique modélisant une courbe d'interférence en arrière-plan. (Interactivité avec touches **Z,Q,S,D** et **flèches** pour bouger les paramètres environnementaux).
2. **L'Intrication Quantique (`entanglement.html`)**
   Illustration graphique du phénomène d'action à distance et du paradoxe EPR. Mesurez à la souris (Clic) l'une des deux particules, son opposée héritera instantanément de la charge contraire sur l'écran. 
3. **Superposition / Boîte de Schrödinger (`schrodinger.html`)**
   Visualisation d'une fonction d'onde probabiliste en superposition ! Interagissez par clic pour briser la superposition et observer obligatoirement un état figé à la fois.
4. **Effet Zénon Quantique (`zenon.html`)**
   Observation d'une particule en instance de mutation/désintégration. Cliquez de façon intempestive et frénétique pour empêcher les molécules d'évoluer, gelant ainsi le temps du référentiel local grâce au phénomène de Zénon.
5. **Dichotomie de Zénon (`dichotomy.html`)**
   Une puissante flèche lancée sur sa cible voit à chaque impulsion ou tour d'horloge sa distance divisée exactement en deux. Regardez la ligne d'arrivée asymptotique ne jamais être touchée malgré le zoom dynamique généré par le moteur.
6. **Relativité de la Simultanéité d'Einstein (`relativity.html`)**
   Écran divisé pour opposer deux référentiels en un seul clic ! Un observateur immobile sur le quai et un voyageur dans le train ne voient pas les deux éclairs exploser en même simultanément à cause de la vitesse (c) fixée de la lumière ! Écoutez pas, regardez vous-mêmes le chrono différent de la plateforme !

## 🚀 Utilisation

Aucun package manager ne nécessite d’être installé (pas de npm, pas de node).
Pour jouer et simuler :
1. Téléchargez ou Clonez ce Repo.
2. Ouvrez simplement `index.html` avec n'importe quel navigateur Web moderne (Chrome, Firefox, Safari).

## 🛠 Architecture du Code

- La racine principale (`style.css`) assure l'identité visuelle de TOUTE l'application de web garantissant une base *Design System* cohérente sans duplication de CSS inline.
- Chaque expérience possède sa page `*.html` sémantique associée avec l'appel de son propre composant logique de gestion `*.js`.
- Le redimensionnement est entièrement dynamique (*Responsive canvas*) !
