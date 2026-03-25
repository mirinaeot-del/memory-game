const colors = ['red', 'blue', 'yellow', 'green'];
let sequence = [];
let playerSequence = [];
let level = 0;
let bestScore = localStorage.getItem('simonBestScore') || 0;
let isPlaying = false;
let showingSequence = false;

// DOM Elements
const board = document.querySelector('.board');
const scoreDisplay = document.getElementById('current-score');
const bestScoreDisplay = document.getElementById('best-score');
const startBtn = document.getElementById('start-btn');
const overlay = document.getElementById('controls-overlay');
const statusText = document.getElementById('status-text');
const pads = {
    red: document.getElementById('pad-red'),
    blue: document.getElementById('pad-blue'),
    yellow: document.getElementById('pad-yellow'),
    green: document.getElementById('pad-green')
};

// Initialize Best Score
bestScoreDisplay.textContent = bestScore;

// Helper: Wait for ms
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Flash a pad
const flashPad = async (color) => {
    const pad = pads[color];
    pad.classList.add('active');
    await wait(400); // 400ms duration of flash
    pad.classList.remove('active');
};

// Reset game state
const resetGame = () => {
    sequence = [];
    playerSequence = [];
    level = 0;
    isPlaying = false;
    scoreDisplay.textContent = '0';
    board.classList.remove('playable');
};

// Next Round
const nextRound = async () => {
    playerSequence = [];
    level++;
    scoreDisplay.textContent = level - 1;
    
    // Add random color to sequence
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    sequence.push(randomColor);
    
    // UI Updates
    board.classList.remove('playable');
    showingSequence = true;
    
    // Slight pause before showing sequence
    await wait(800);
    
    // Show sequence
    for (let i = 0; i < sequence.length; i++) {
        await flashPad(sequence[i]);
        await wait(300); // Wait between flashes
    }
    
    showingSequence = false;
    board.classList.add('playable');
};

// Handle player input
const handlePadClick = (e) => {
    if (!isPlaying || showingSequence) return;
    
    const color = e.target.getAttribute('data-color');
    if (!color) return;

    // Flash immediately to give user feedback
    const pad = pads[color];
    pad.classList.add('active');
    setTimeout(() => pad.classList.remove('active'), 200);

    playerSequence.push(color);
    
    checkAnswer(playerSequence.length - 1);
};

// Verify answer
const checkAnswer = (currentLevel) => {
    if (playerSequence[currentLevel] === sequence[currentLevel]) {
        // Correct so far
        if (playerSequence.length === sequence.length) {
            // Completed the sequence
            board.classList.remove('playable');
            setTimeout(() => {
                nextRound();
            }, 500);
        }
    } else {
        // Wrong answer
        gameOver();
    }
};

// Game Over sequence
const gameOver = () => {
    isPlaying = false;
    board.classList.remove('playable');
    document.body.classList.add('error-flash');
    document.querySelector('.game-container').classList.add('shake');
    
    // Update best score
    if (level - 1 > bestScore) {
        bestScore = level - 1;
        localStorage.setItem('simonBestScore', bestScore);
        bestScoreDisplay.textContent = bestScore;
    }
    
    setTimeout(() => {
        document.body.classList.remove('error-flash');
        document.querySelector('.game-container').classList.remove('shake');
        
        statusText.textContent = `Game Over!\nScore: ${level - 1}`;
        statusText.style.color = '#ef4444';
        startBtn.textContent = 'TRY AGAIN';
        overlay.classList.remove('hidden');
        resetGame();
    }, 600);
};

// Start Game
const startGame = () => {
    resetGame();
    isPlaying = true;
    statusText.style.color = '#f8fafc';
    overlay.classList.add('hidden');
    nextRound();
};

// Event Listeners
startBtn.addEventListener('click', startGame);

Object.values(pads).forEach(pad => {
    pad.addEventListener('click', handlePadClick);
    
    // Support touch devices better
    pad.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevent default touch to avoid double triggering
        handlePadClick(e);
    }, {passive: false});
});
