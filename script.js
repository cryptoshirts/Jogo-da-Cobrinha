// Elementos do DOM
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');
const playAgainBtn = document.getElementById('playAgainBtn');

// Configurações do jogo
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// Estado do jogo
let snake = [
    {x: 10, y: 10}
];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;

// Inicializar o jogo
function init() {
    highScoreElement.textContent = highScore;
    generateFood();
    gameLoop();
}

// Gerar comida em posição aleatória
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // Verificar se a comida não está na cobra
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
}

// Desenhar elementos no canvas
function draw() {
    // Limpar canvas
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Desenhar grade sutil
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i < tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
    
    // Desenhar cobra
    ctx.fillStyle = '#4ecdc4';
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        
        // Cabeça da cobra com cor diferente
        if (i === 0) {
            ctx.fillStyle = '#ff6b6b';
        } else {
            ctx.fillStyle = '#4ecdc4';
        }
        
        // Desenhar segmento com bordas arredondadas
        const x = segment.x * gridSize;
        const y = segment.y * gridSize;
        
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 1, gridSize - 2, gridSize - 2, 5);
        ctx.fill();
        
        // Adicionar brilho
        const gradient = ctx.createLinearGradient(x, y, x + gridSize, y + gridSize);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.fill();
    }
    
    // Desenhar comida
    const foodX = food.x * gridSize;
    const foodY = food.y * gridSize;
    
    // Comida com efeito pulsante
    const pulse = Math.sin(Date.now() * 0.005) * 0.1 + 0.9;
    const foodSize = (gridSize - 4) * pulse;
    const offset = (gridSize - foodSize) / 2;
    
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.roundRect(foodX + offset, foodY + offset, foodSize, foodSize, foodSize / 2);
    ctx.fill();
    
    // Brilho da comida
    const foodGradient = ctx.createRadialGradient(
        foodX + gridSize/2, foodY + gridSize/2, 0,
        foodX + gridSize/2, foodY + gridSize/2, gridSize/2
    );
    foodGradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
    foodGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = foodGradient;
    ctx.fill();
}

// Atualizar posição da cobra
function update() {
    if (!gameRunning) return;
    
    // Se a cobra não está se movendo ainda, não atualizar posição
    if (dx === 0 && dy === 0) return;
    
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    
    // Verificar colisão com paredes
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // Verificar colisão com própria cobra
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    snake.unshift(head);
    
    // Verificar se comeu a comida
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        generateFood();
        
        // Efeito visual ao comer
        canvas.style.filter = 'brightness(1.2)';
        setTimeout(() => {
            canvas.style.filter = 'brightness(1)';
        }, 100);
    } else {
        snake.pop();
    }
}

// Controles do teclado
function handleKeyPress(e) {
    if (!gameRunning) {
        if (e.key === ' ' || e.key === 'Enter') {
            startGame();
        }
        return;
    }
    
    const key = e.key;
    
    // Prevenir movimento reverso
    if (key === 'ArrowUp' && dy !== 1) {
        dx = 0;
        dy = -1;
    } else if (key === 'ArrowDown' && dy !== -1) {
        dx = 0;
        dy = 1;
    } else if (key === 'ArrowLeft' && dx !== 1) {
        dx = -1;
        dy = 0;
    } else if (key === 'ArrowRight' && dx !== -1) {
        dx = 1;
        dy = 0;
    }
}

// Iniciar jogo
function startGame() {
    snake = [{x: 10, y: 10}];
    dx = 0;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    gameRunning = true;
    gameOverElement.classList.add('hidden');
    generateFood();
}

// Game Over
function gameOver() {
    gameRunning = false;
    
    // Atualizar melhor pontuação
    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
    }
    
    finalScoreElement.textContent = score;
    gameOverElement.classList.remove('hidden');
    
    // Efeito visual de game over
    canvas.style.filter = 'brightness(0.5) blur(2px)';
    setTimeout(() => {
        canvas.style.filter = 'brightness(1) blur(0px)';
    }, 2000);
}

// Loop principal do jogo
function gameLoop() {
    update();
    draw();
    
    // Velocidade do jogo mais devagar e aumenta gradualmente com a pontuação
    const speed = Math.max(150, 300 - Math.floor(score / 100) * 15);
    setTimeout(gameLoop, speed);
}

// Event listeners
document.addEventListener('keydown', handleKeyPress);

restartBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', startGame);

// Controles touch para dispositivos móveis
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (!gameRunning) {
        startGame();
        return;
    }
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    const minSwipeDistance = 30;
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Movimento horizontal
        if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0 && dx !== -1) {
                dx = 1;
                dy = 0;
            } else if (deltaX < 0 && dx !== 1) {
                dx = -1;
                dy = 0;
            }
        }
    } else {
        // Movimento vertical
        if (Math.abs(deltaY) > minSwipeDistance) {
            if (deltaY > 0 && dy !== -1) {
                dx = 0;
                dy = 1;
            } else if (deltaY < 0 && dy !== 1) {
                dx = 0;
                dy = -1;
            }
        }
    }
});

// Polyfill para roundRect (compatibilidade com navegadores mais antigos)
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
        this.beginPath();
        this.moveTo(x + radius, y);
        this.lineTo(x + width - radius, y);
        this.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.lineTo(x + width, y + height - radius);
        this.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.lineTo(x + radius, y + height);
        this.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.lineTo(x, y + radius);
        this.quadraticCurveTo(x, y, x + radius, y);
        this.closePath();
    };
}

// Inicializar o jogo quando a página carregar
init();