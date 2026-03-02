// REGISTRO PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./worker.js').catch(err => console.warn(err));
  });
}

// --- SINTETIZADOR DE SONIDOS (100% Offline y Gratis) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const SFX = {
    playTone: function(freq, type, duration, vol=0.1) {
        if(audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    },
    pop: () => { SFX.playTone(600, 'sine', 0.1, 0.1); setTimeout(()=>SFX.playTone(800, 'sine', 0.1, 0.1), 50); },
    swoosh: () => SFX.playTone(200, 'triangle', 0.2, 0.05),
    tick: () => SFX.playTone(1200, 'square', 0.05, 0.05),
    tada: () => {
        SFX.playTone(400, 'square', 0.2, 0.2);
        setTimeout(()=>SFX.playTone(600, 'square', 0.4, 0.2), 200);
        setTimeout(()=>SFX.playTone(800, 'square', 0.6, 0.3), 400);
    }
};

// --- ALGORITMO FISHER-YATES (Aleatoriedad Perfecta) ---
function shuffleArray(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

// Banco de Palabras
const wordPools = {
    animales: [ { word: 'Elefante', hint: 'Es muy pesado' }, { word: 'Delfín', hint: 'Es inteligente' }, { word: 'León', hint: 'Rey de la selva' }, { word: 'Pingüino', hint: 'Viste de gala' } ],
    comida: [ { word: 'Pizza', hint: 'Caja cuadrada' }, { word: 'Sushi', hint: 'Usa palillos' }, { word: 'Hamburguesa', hint: 'Comida rápida' }, { word: 'Taco', hint: 'Usa tortilla' } ],
    lugares: [ { word: 'Aeropuerto', hint: 'Gente va y viene' }, { word: 'Hospital', hint: 'Huele a limpieza' }, { word: 'Cine', hint: 'Se está a oscuras' }, { word: 'Biblioteca', hint: 'Silencio' } ],
    paises: [ { word: 'Japón', hint: 'Tecnología avanzada' }, { word: 'México', hint: 'Comida picante' }, { word: 'Egipto', hint: 'Construcciones antiguas' }, { word: 'Francia', hint: 'Torre famosa' } ]
};

let players = [];
let selectedCategories = [];
let currentParams = { impostorIndex: -1, wordObj: null, playerOrder: [] };
let currentPlayerIndex = 0;

const playerNameInput = document.getElementById('player-name');
const playerList = document.getElementById('player-list');
const categoriesContainer = document.getElementById('categories-container');
const startGameBtn = document.getElementById('start-game-btn');
const screens = { start: document.getElementById('start-screen'), game: document.getElementById('game-screen'), end: document.getElementById('end-screen') };
const turnTitle = document.getElementById('turn-title');
const roleText = document.getElementById('role-text');
const secretWordText = document.getElementById('secret-word');
const nextTurnBtn = document.getElementById('next-turn-btn');
const gameCardContainer = document.getElementById('game-card');
const cardCover = document.getElementById('card-cover');
const revealImpostorBtn = document.getElementById('reveal-impostor-btn');
const impostorResult = document.getElementById('impostor-result');
const impostorNameText = document.getElementById('impostor-name');
const wordRevealBox = document.getElementById('word-reveal-box');
const finalWordText = document.getElementById('final-word');
const restartBtn = document.getElementById('restart-btn');
const progressIndicator = document.getElementById('progress-indicator');

function init() {
    renderCategories();
    setupPeekSwipeMechanic();
}

function renderCategories() {
    categoriesContainer.innerHTML = '';
    Object.keys(wordPools).forEach(cat => {
        const tag = document.createElement('div');
        tag.className = 'category-tag';
        tag.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
        tag.onclick = () => {
            SFX.pop();
            if (selectedCategories.includes(cat)) {
                selectedCategories = selectedCategories.filter(c => c !== cat);
                tag.classList.remove('selected');
            } else {
                selectedCategories.push(cat);
                tag.classList.add('selected');
            }
            checkStartability();
        };
        categoriesContainer.appendChild(tag);
    });
}

function addPlayer() {
    const name = playerNameInput.value.trim();
    if (name && !players.includes(name) && players.length < 15) {
        SFX.pop();
        players.push(name);
        renderPlayers();
        playerNameInput.value = '';
    }
    playerNameInput.focus();
}

document.getElementById('add-player-btn').onclick = addPlayer;
playerNameInput.onkeypress = (e) => { if (e.key === 'Enter') addPlayer(); };

function renderPlayers() {
    playerList.innerHTML = '';
    players.forEach((p, index) => {
        const badge = document.createElement('li');
        badge.className = 'player-badge';
        badge.innerHTML = `${p} <button class="delete-player" onclick="removePlayer(${index})">×</button>`;
        playerList.appendChild(badge);
    });
    checkStartability();
}

function removePlayer(index) { SFX.pop(); players.splice(index, 1); renderPlayers(); }
function checkStartability() { startGameBtn.disabled = !(players.length >= 3 && selectedCategories.length > 0); }
function showScreen(key) { Object.values(screens).forEach(s => s.classList.remove('active')); screens[key].classList.add('active'); }

// INICIAR JUEGO
startGameBtn.onclick = () => {
    SFX.pop();
    let combinedPool = [];
    selectedCategories.forEach(cat => combinedPool = combinedPool.concat(wordPools[cat]));
    
    currentParams.wordObj = combinedPool[Math.floor(Math.random() * combinedPool.length)];
    
    // Aleatoriedad perfecta con Fisher-Yates
    currentParams.playerOrder = shuffleArray([...players]);
    currentParams.impostorIndex = Math.floor(Math.random() * players.length); // Impostor al azar en el orden ya mezclado
    
    currentPlayerIndex = 0;
    setupTurn();
    showScreen('game');
};

function updateProgressDots() {
    progressIndicator.innerHTML = '';
    for (let i = 0; i < currentParams.playerOrder.length; i++) {
        const dot = document.createElement('div');
        dot.className = 'dot' + (i <= currentPlayerIndex ? ' active' : '');
        progressIndicator.appendChild(dot);
    }
}

function setupTurn() {
    updateProgressDots();
    
    const isImpostorTurn = currentPlayerIndex === currentParams.impostorIndex;
    if (isImpostorTurn) {
        gameCardContainer.classList.add('is-impostor');
        roleText.textContent = "🕵️‍♂️ Eres el IMPOSTOR";
        secretWordText.textContent = `Concepto: ${currentParams.wordObj.hint}`;
    } else {
        gameCardContainer.classList.remove('is-impostor');
        roleText.textContent = "🤠 Eres CIVIL. La palabra es:";
        secretWordText.textContent = currentParams.wordObj.word;
    }

    cardCover.style.transition = 'none';
    cardCover.style.transform = `translateY(0)`;
    turnTitle.innerHTML = `Viendo carta:<br><span style="color:var(--primary); font-size:1.4em;">${currentParams.playerOrder[currentPlayerIndex]}</span>`;
    
    if (currentPlayerIndex < currentParams.playerOrder.length - 1) {
        nextTurnBtn.textContent = `Pasar a ${currentParams.playerOrder[currentPlayerIndex+1]}`;
    } else {
        nextTurnBtn.textContent = "Ir al Debate";
    }
}

function setupPeekSwipeMechanic() {
    let startY = 0;
    let isDragging = false;
    let swipeSoundPlayed = false;

    cardCover.addEventListener('touchstart', (e) => {
        if(audioCtx.state === 'suspended') audioCtx.resume(); // Desbloquear audio en iOS
        startY = e.touches[0].clientY;
        isDragging = true;
        swipeSoundPlayed = false;
        cardCover.style.transition = 'none';
    }, {passive: true});

    cardCover.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        let diffY = e.touches[0].clientY - startY;
        if (diffY > 0) diffY = 0;

        const maxSwipe = -(gameCardContainer.offsetHeight * 0.80);
        if (diffY < maxSwipe) diffY = maxSwipe;

        if (diffY < -50 && !swipeSoundPlayed) {
            SFX.swoosh(); // Sonido al empezar a levantar la tapa
            if (navigator.vibrate) navigator.vibrate(50);
            swipeSoundPlayed = true;
        }

        cardCover.style.transform = `translateY(${diffY}px)`;
    }, {passive: true});

    cardCover.addEventListener('touchend', () => {
        if (!isDragging) return;
        isDragging = false;
        cardCover.style.transition = 'transform 0.4s var(--ease-out-back)';
        cardCover.style.transform = `translateY(0)`;
    });
}

nextTurnBtn.onclick = () => {
    SFX.pop();
    const gameScreenDiv = document.getElementById('game-screen');
    gameScreenDiv.classList.add('slide-out');
    
    setTimeout(() => {
        currentPlayerIndex++;
        if (currentPlayerIndex < currentParams.playerOrder.length) {
            setupTurn(); 
            gameScreenDiv.classList.remove('slide-out');
            gameScreenDiv.classList.add('slide-in');
            setTimeout(() => { gameScreenDiv.classList.remove('slide-in'); }, 400);
        } else {
            gameScreenDiv.classList.remove('slide-out');
            prepEndScreen();
            showScreen('end');
        }
    }, 300); 
};

function prepEndScreen() {
    impostorResult.classList.add('hidden');
    impostorResult.classList.remove('visible');
    revealImpostorBtn.classList.remove('hidden');
    restartBtn.classList.add('hidden');
    wordRevealBox.classList.add('hidden');
}

revealImpostorBtn.onclick = () => {
    revealImpostorBtn.classList.add('hidden');
    impostorResult.classList.remove('hidden');
    impostorResult.classList.add('visible');
    impostorNameText.classList.add('glitch-text');

    let shuffles = 0;
    const maxShuffles = 25; 
    
    const interval = setInterval(() => {
        const randomName = players[Math.floor(Math.random() * players.length)];
        impostorNameText.textContent = randomName;
        SFX.tick(); // Sonido de ruleta rápido
        shuffles++;

        if (shuffles >= maxShuffles) {
            clearInterval(interval);
            const realImpostor = currentParams.playerOrder[currentParams.impostorIndex];
            impostorNameText.textContent = `¡${realImpostor}!`;
            impostorNameText.classList.remove('glitch-text');
            
            finalWordText.textContent = currentParams.wordObj.word;
            wordRevealBox.classList.remove('hidden');
            
            SFX.tada(); // Ta-da!
            if (navigator.vibrate) navigator.vibrate([100, 50, 200]);

            setTimeout(() => { restartBtn.classList.remove('hidden'); }, 800);
        }
    }, 80); 
};

restartBtn.onclick = () => {
    SFX.pop();
    selectedCategories = [];
    checkStartability();
    renderCategories();
    showScreen('start');
};

init();