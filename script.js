// Game Constants
const GRID_SIZE = 20;
const GAME_SPEED = 150;
const CANVAS_SIZE = 400;
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE;

// Game Variables
let canvas, ctx;
let snake = [];
let oron = null;
let direction = 'right';
let nextDirection = 'right';
let gameInterval = null;
let score = 0;
let snakeLength = 3;
let level = 1;
let oronsEaten = 0;
let gameRunning = false;

// DOM Elements
const scoreElement = document.getElementById('score');
const lengthElement = document.getElementById('length');
const levelElement = document.getElementById('level');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const restartBtn = document.getElementById('restartBtn');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');

// Initialize Game
function initGame() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Initialize snake
    snake = [];
    for (let i = 0; i < snakeLength; i++) {
        snake.push({ x: Math.floor(GRID_SIZE / 2) - i, y: Math.floor(GRID_SIZE / 2) });
    }
    
    // Generate first oron
    generateOron();
    
    // Set up event listeners
    setupEventListeners();
    
    // Draw initial state
    draw();
}

// Set up event listeners
function setupEventListeners() {
    document.addEventListener('keydown', handleKeyPress);
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', pauseGame);
    resetBtn.addEventListener('click', resetGame);
    restartBtn.addEventListener('click', restartGame);
}

// Handle keyboard input
function handleKeyPress(e) {
    if (!gameRunning) return;
    
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
}

// Start the game
function startGame() {
    if (gameRunning) return;
    
    gameRunning = true;
    gameInterval = setInterval(gameLoop, GAME_SPEED / level);
    
    startBtn.disabled = true;
    pauseBtn.disabled = false;
}

// Pause the game
function pauseGame() {
    if (!gameRunning) return;
    
    gameRunning = false;
    clearInterval(gameInterval);
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    startBtn.textContent = '▶ Lanjutkan';
}

// Reset the game
function resetGame() {
    clearInterval(gameInterval);
    
    // Reset game state
    score = 0;
    snakeLength = 3;
    level = 1;
    oronsEaten = 0;
    direction = 'right';
    nextDirection = 'right';
    gameRunning = false;
    
    // Update UI
    updateUI();
    
    // Reinitialize game
    initGame();
    
    // Reset buttons
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    startBtn.textContent = '▶ Mulai Game';
    
    // Hide game over screen
    gameOverElement.classList.add('hidden');
}

// Restart the game after game over
function restartGame() {
    resetGame();
    startGame();
}

// Main game loop
function gameLoop() {
    direction = nextDirection;
    
    // Move snake
    const head = { ...snake[0] };
    
    switch(direction) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
    }
    
    // Check for collisions
    if (checkCollision(head)) {
        gameOver();
        return;
    }
    
    // Add new head
    snake.unshift(head);
    
    // Check if snake ate oron
    if (head.x === oron.x && head.y === oron.y) {
        // Increase score and length
        score += 10 * level;
        snakeLength++;
        oronsEaten++;
        
        // Level up every 5 orons
        if (oronsEaten % 5 === 0) {
            level++;
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, GAME_SPEED / level);
        }
        
        // Generate new oron
        generateOron();
        
        // Update UI
        updateUI();
    } else {
        // Remove tail if no oron was eaten
        snake.pop();
    }
    
    // Draw game state
    draw();
}

// Check for collisions
function checkCollision(head) {
    // Wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        return true;
    }
    
    // Self collision (skip first segment)
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// Generate oron at random position
function generateOron() {
    let newOron;
    let onSnake;
    
    do {
        onSnake = false;
        newOron = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
        
        // Check if new oron is on snake
        for (const segment of snake) {
            if (segment.x === newOron.x && segment.y === newOron.y) {
                onSnake = true;
                break;
            }
        }
    } while (onSnake);
    
    oron = newOron;
}

// Draw game state
function draw() {
    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    
    // Draw grid
    ctx.strokeStyle = '#2d3436';
    ctx.lineWidth = 0.5;
    
    for (let i = 0; i <= GRID_SIZE; i++) {
        // Vertical lines
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
        ctx.stroke();
        
        // Horizontal lines
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
        ctx.stroke();
    }
    
    // Draw snake
    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#00b894' : '#00d8a0';
        ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        
        // Add eyes to head
        if (index === 0) {
            ctx.fillStyle = '#2c3e50';
            
            // Draw eyes based on direction
            const eyeSize = CELL_SIZE / 5;
            const offset = CELL_SIZE / 4;
            
            if (direction === 'right') {
                ctx.fillRect(segment.x * CELL_SIZE + CELL_SIZE - offset, segment.y * CELL_SIZE + offset, eyeSize, eyeSize);
                ctx.fillRect(segment.x * CELL_SIZE + CELL_SIZE - offset, segment.y * CELL_SIZE + CELL_SIZE - offset - eyeSize, eyeSize, eyeSize);
            } else if (direction === 'left') {
                ctx.fillRect(segment.x * CELL_SIZE + offset, segment.y * CELL_SIZE + offset, eyeSize, eyeSize);
                ctx.fillRect(segment.x * CELL_SIZE + offset, segment.y * CELL_SIZE + CELL_SIZE - offset - eyeSize, eyeSize, eyeSize);
            } else if (direction === 'up') {
                ctx.fillRect(segment.x * CELL_SIZE + offset, segment.y * CELL_SIZE + offset, eyeSize, eyeSize);
                ctx.fillRect(segment.x * CELL_SIZE + CELL_SIZE - offset - eyeSize, segment.y * CELL_SIZE + offset, eyeSize, eyeSize);
            } else if (direction === 'down') {
                ctx.fillRect(segment.x * CELL_SIZE + offset, segment.y * CELL_SIZE + CELL_SIZE - offset - eyeSize, eyeSize, eyeSize);
                ctx.fillRect(segment.x * CELL_SIZE + CELL_SIZE - offset - eyeSize, segment.y * CELL_SIZE + CELL_SIZE - offset - eyeSize, eyeSize, eyeSize);
            }
        }
    });
    
    // Draw oron
    ctx.fillStyle = '#fdcb6e';
    ctx.font = `${CELL_SIZE * 0.6}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ORON', oron.x * CELL_SIZE + CELL_SIZE / 2, oron.y * CELL_SIZE + CELL_SIZE / 2);
}

// Update UI elements
function updateUI() {
    scoreElement.textContent = score;
    lengthElement.textContent = snakeLength;
    levelElement.textContent = level;
}

// Game over handler
function gameOver() {
    clearInterval(gameInterval);
    gameRunning = false;
    
    // Show game over screen
    finalScoreElement.textContent = score;
    gameOverElement.classList.remove('hidden');
    
    // Update buttons
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    startBtn.textContent = '▶ Mulai Game';
}

// Initialize game when page loads
window.addEventListener('load', initGame);