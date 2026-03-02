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
    animales: [
        { word: 'Carpincho', hint: 'Animal' }, { word: 'Hornero', hint: 'Animal' }, { word: 'Yaguareté', hint: 'Animal' }, { word: 'Puma', hint: 'Animal' },
        { word: 'Cóndor', hint: 'Animal' }, { word: 'Guanaco', hint: 'Animal' }, { word: 'Perro callejero', hint: 'Animal' }, { word: 'Gato', hint: 'Animal' },
        { word: 'Tardígrado', hint: 'Animal' }, { word: 'Ornitorrinco', hint: 'Animal' }, { word: 'Ajolote', hint: 'Animal' }, { word: 'Dragón de Komodo', hint: 'Animal' },
        { word: 'Vaca', hint: 'Animal' }, { word: 'Caballo', hint: 'Animal' }, { word: 'Canguro', hint: 'Animal' }, { word: 'Tiranosaurio Rex', hint: 'Animal' },
        { word: 'Paloma', hint: 'Animal' }, { word: 'Coatí', hint: 'Animal' }, { word: 'Pez Gota', hint: 'Animal' }, { word: 'Cucaracha', hint: 'Animal' }
    ],
    comida: [
        { word: 'Asado', hint: 'Comida' }, { word: 'Empanadas', hint: 'Comida' }, { word: 'Choripán', hint: 'Comida' }, { word: 'Milanesa Napolitana', hint: 'Comida' },
        { word: 'Locro', hint: 'Comida' }, { word: 'Pastel de papa', hint: 'Comida' }, { word: 'Alfajor', hint: 'Comida' }, { word: 'Dulce de leche', hint: 'Comida' },
        { word: 'Sushi', hint: 'Comida' }, { word: 'Pizza', hint: 'Comida' }, { word: 'Tacos', hint: 'Comida' }, { word: 'Tomaco', hint: 'Comida' },
        { word: 'Ñoquis del 29', hint: 'Comida' }, { word: 'Flan con crema', hint: 'Comida' }, { word: 'Caviar', hint: 'Comida' }, { word: 'Polenta', hint: 'Comida' },
        { word: 'Ramen', hint: 'Comida' }, { word: 'Surströmming', hint: 'Comida' }, { word: 'Vitel Toné', hint: 'Comida' }, { word: 'Pancho con lluvia', hint: 'Comida' }
    ],
    bebidas: [
        { word: 'Mate', hint: 'Bebida' }, { word: 'Fernet con Coca', hint: 'Bebida' }, { word: 'Vino Malbec', hint: 'Bebida' }, { word: 'Cerveza', hint: 'Bebida' },
        { word: 'Tereré', hint: 'Bebida' }, { word: 'Café', hint: 'Bebida' }, { word: 'Té de manzanilla', hint: 'Bebida' }, { word: 'Jugo Tang', hint: 'Bebida' },
        { word: 'Pritty de limón', hint: 'Bebida' }, { word: 'Gancia', hint: 'Bebida' }, { word: 'Pisco Sour', hint: 'Bebida' }, { word: 'Agua de Jamaica', hint: 'Bebida' },
        { word: 'Leche chocolatada', hint: 'Bebida' }, { word: 'Sidra', hint: 'Bebida' }, { word: 'Licuado de banana', hint: 'Bebida' }, { word: 'Hidromiel', hint: 'Bebida' },
        { word: 'Absenta', hint: 'Bebida' }, { word: 'Mate cocido', hint: 'Bebida' }, { word: 'Kombucha', hint: 'Bebida' }, { word: 'Amargo Obrero', hint: 'Bebida' }
    ],
    peliculas: [
        { word: 'Nueve Reinas', hint: 'Película' }, { word: 'Relatos Salvajes', hint: 'Película' }, { word: 'El Secreto de sus Ojos', hint: 'Película' }, { word: 'Esperando la Carroza', hint: 'Película' },
        { word: 'Titanic', hint: 'Película' }, { word: 'Shrek', hint: 'Película' }, { word: 'El Señor de los Anillos', hint: 'Película' }, { word: 'Matrix', hint: 'Película' },
        { word: 'Toy Story', hint: 'Película' }, { word: 'Avengers', hint: 'Película' }, { word: 'Avatar', hint: 'Película' }, { word: 'Volver al Futuro', hint: 'Película' },
        { word: 'El Padrino', hint: 'Película' }, { word: 'Sharknado', hint: 'Película' }, { word: 'Harry Potter', hint: 'Película' }, { word: 'Jurassic Park', hint: 'Película' },
        { word: 'El Rey León', hint: 'Película' }, { word: 'Spiderman', hint: 'Película' }, { word: 'El Resplandor', hint: 'Película' }, { word: 'The Room', hint: 'Película' }
    ],
    marcas: [
        { word: 'Manaos', hint: 'Marca' }, { word: 'Marolio', hint: 'Marca' }, { word: 'Guaymallén', hint: 'Marca' }, { word: 'MercadoLibre', hint: 'Marca' },
        { word: 'Coca-Cola', hint: 'Marca' }, { word: 'Nike', hint: 'Marca' }, { word: 'Apple', hint: 'Marca' }, { word: 'Samsung', hint: 'Marca' },
        { word: 'Adidas', hint: 'Marca' }, { word: 'Havanna', hint: 'Marca' }, { word: 'La Serenísima', hint: 'Marca' }, { word: 'Grido', hint: 'Marca' },
        { word: 'Tesla', hint: 'Marca' }, { word: 'McDonalds', hint: 'Marca' }, { word: 'Ferrari', hint: 'Marca' }, { word: 'Playmobil', hint: 'Marca' },
        { word: 'Nokia', hint: 'Marca' }, { word: 'Blockbuster', hint: 'Marca' }, { word: 'Capitán del Espacio', hint: 'Marca' }, { word: 'Cachafaz', hint: 'Marca' }
    ],
    famosos: [
        { word: 'Ricardo Darín', hint: 'Persona Famosa' }, { word: 'Guillermo Francella', hint: 'Persona Famosa' }, { word: 'Lionel Messi', hint: 'Persona Famosa' }, { word: 'Moria Casán', hint: 'Persona Famosa' },
        { word: 'Diego Maradona', hint: 'Persona Famosa' }, { word: 'Charly García', hint: 'Persona Famosa' }, { word: 'Mirtha Legrand', hint: 'Persona Famosa' }, { word: 'Susana Giménez', hint: 'Persona Famosa' },
        { word: 'Leonardo DiCaprio', hint: 'Persona Famosa' }, { word: 'Brad Pitt', hint: 'Persona Famosa' }, { word: 'Tom Cruise', hint: 'Persona Famosa' }, { word: 'Anya Taylor-Joy', hint: 'Persona Famosa' },
        { word: 'Keanu Reeves', hint: 'Persona Famosa' }, { word: 'Danny DeVito', hint: 'Persona Famosa' }, { word: 'Pedro Pascal', hint: 'Persona Famosa' }, { word: 'Chuck Norris', hint: 'Persona Famosa' },
        { word: 'McLovin', hint: 'Persona Famosa' }, { word: 'Steve Buscemi', hint: 'Persona Famosa' }, { word: 'Hasbulla', hint: 'Persona Famosa' }, { word: 'Dibu Martínez', hint: 'Persona Famosa' }
    ],
    objetos: [
        { word: 'Sifón de soda', hint: 'Objeto' }, { word: 'Pava eléctrica', hint: 'Objeto' }, { word: 'Pelopincho', hint: 'Objeto' }, { word: 'Termo Stanley', hint: 'Objeto' },
        { word: 'Tarjeta SUBE', hint: 'Objeto' }, { word: 'Celular', hint: 'Objeto' }, { word: 'Auriculares', hint: 'Objeto' }, { word: 'Bidet', hint: 'Objeto' },
        { word: 'Ojotas', hint: 'Objeto' }, { word: 'Plumbus', hint: 'Objeto' }, { word: 'Tenedor', hint: 'Objeto' }, { word: 'Almohada', hint: 'Objeto' },
        { word: 'Espejo', hint: 'Objeto' }, { word: 'Desodorante a bolilla', hint: 'Objeto' }, { word: 'Sacacorchos', hint: 'Objeto' }, { word: 'Tupperware', hint: 'Objeto' },
        { word: 'Encendedor', hint: 'Objeto' }, { word: 'Espumadera', hint: 'Objeto' }, { word: 'Boligoma', hint: 'Objeto' }, { word: 'Escarbadientes', hint: 'Objeto' }
    ],
    lugares: [
        { word: 'El Obelisco', hint: 'Lugar o Construcción' }, { word: 'Casa Rosada', hint: 'Lugar o Construcción' }, { word: 'La Bombonera', hint: 'Lugar o Construcción' }, { word: 'El Monumental', hint: 'Lugar o Construcción' },
        { word: 'Torre Eiffel', hint: 'Lugar o Construcción' }, { word: 'Estatua de la Libertad', hint: 'Lugar o Construcción' }, { word: 'Taj Mahal', hint: 'Lugar o Construcción' }, { word: 'Coliseo Romano', hint: 'Lugar o Construcción' },
        { word: 'Machu Picchu', hint: 'Lugar o Construcción' }, { word: 'Muralla China', hint: 'Lugar o Construcción' }, { word: 'Pirámides de Egipto', hint: 'Lugar o Construcción' }, { word: 'Área 51', hint: 'Lugar o Construcción' },
        { word: 'Springfield', hint: 'Lugar o Construcción' }, { word: 'La Atlántida', hint: 'Lugar o Construcción' }, { word: 'Puente de la Mujer', hint: 'Lugar o Construcción' }, { word: 'Glaciar Perito Moreno', hint: 'Lugar o Construcción' },
        { word: 'Cataratas del Iguazú', hint: 'Lugar o Construcción' }, { word: 'Cementerio de la Recoleta', hint: 'Lugar o Construcción' }, { word: 'Stonehenge', hint: 'Lugar o Construcción' }, { word: 'El Pentágono', hint: 'Lugar o Construcción' }
    ],
    plantas: [
        { word: 'Ceibo', hint: 'Planta' }, { word: 'Yerba Mate', hint: 'Planta' }, { word: 'Jacarandá', hint: 'Planta' }, { word: 'Palo Borracho', hint: 'Planta' },
        { word: 'Girasol', hint: 'Planta' }, { word: 'Rosa', hint: 'Planta' }, { word: 'Cactus', hint: 'Planta' }, { word: 'Palmera', hint: 'Planta' },
        { word: 'Pino', hint: 'Planta' }, { word: 'Planta Carnívora', hint: 'Planta' }, { word: 'Mandrágora', hint: 'Planta' }, { word: 'Loto', hint: 'Planta' },
        { word: 'Bonsái', hint: 'Planta' }, { word: 'Bambú', hint: 'Planta' }, { word: 'Diente de león', hint: 'Planta' }, { word: 'Helecho', hint: 'Planta' },
        { word: 'Ombú', hint: 'Planta' }, { word: 'Sauce llorón', hint: 'Planta' }, { word: 'Aloe Vera', hint: 'Planta' }, { word: 'Menta', hint: 'Planta' }
    ],
    cultura_pop: [
        { word: 'El Pombero', hint: 'Mito / Cultura Pop' }, { word: 'Luz Mala', hint: 'Mito / Cultura Pop' }, { word: 'Gauchito Gil', hint: 'Mito / Cultura Pop' }, { word: 'El Chupacabras', hint: 'Mito / Cultura Pop' },
        { word: 'Kame Hame Ha', hint: 'Mito / Cultura Pop' }, { word: 'Sable de luz', hint: 'Mito / Cultura Pop' }, { word: 'Pikachu', hint: 'Mito / Cultura Pop' }, { word: 'Batman', hint: 'Mito / Cultura Pop' },
        { word: 'El anillo único', hint: 'Mito / Cultura Pop' }, { word: 'Esferas del Dragón', hint: 'Mito / Cultura Pop' }, { word: 'Máquina del misterio', hint: 'Mito / Cultura Pop' }, { word: 'DeLorean', hint: 'Mito / Cultura Pop' },
        { word: 'Nahuelito', hint: 'Mito / Cultura Pop' }, { word: 'Slenderman', hint: 'Mito / Cultura Pop' }, { word: 'Rickroll', hint: 'Mito / Cultura Pop' }, { word: 'Nyan Cat', hint: 'Mito / Cultura Pop' },
        { word: 'Doge', hint: 'Mito / Cultura Pop' }, { word: 'Tamagotchi', hint: 'Mito / Cultura Pop' }, { word: 'Tazos', hint: 'Mito / Cultura Pop' }, { word: 'Flogger', hint: 'Mito / Cultura Pop' }
    ]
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