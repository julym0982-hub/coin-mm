const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreSpan = document.getElementById('score');
const timerSpan = document.getElementById('timer');
const levelSpan = document.getElementById('level');
const balanceSpan = document.getElementById('balance');
const gameOverModal = document.getElementById('gameOverModal');
const finalScoreSpan = document.getElementById('finalScore');
const coinsEarnedSpan = document.getElementById('coinsEarned');
const tickOverlay = document.getElementById('tickOverlay');
const tickMessage = document.getElementById('tickMessage');

canvas.width = 400;
canvas.height = 600;

// Game state
let gameActive = true;
let score = 0;
let timeLeft = 60;
let level = 1;
let coinsEarned = 0;
let currentBalance = parseInt(localStorage.getItem('coinBalance')) || 12365;

balanceSpan.textContent = currentBalance.toLocaleString();

let objects = [];
const objectTypes = { COIN: 'coin', BOMB: 'bomb' };

const baseSpeed = 2;
const levelSpeedMultiplier = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.8, 4.4, 5.0];
let bombChance = 0.1; // Start with 10%

// Timer
const timerInterval = setInterval(() => {
    if (!gameActive) return;
    
    timeLeft--;
    if (timeLeft <= 0) {
        // Level up instead of game over
        level++;
        if (level > 50) bombChance = Math.min(0.5, 0.1 + (level * 0.01)); // Increase bomb chance after level 50
        levelSpan.textContent = level;
        timeLeft = 60; // Reset timer
        
        // Show level up message (tick overlay as ad simulation)
        tickMessage.textContent = `LEVEL ${level}!`;
        tickOverlay.classList.add('show');
        setTimeout(() => tickOverlay.classList.remove('show'), 2000);
    }
    
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;
    timerSpan.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
}, 1000);

// Spawn objects
setInterval(() => {
    if (!gameActive) return;
    
    let type = Math.random() < bombChance ? objectTypes.BOMB : objectTypes.COIN;
    let x = 20 + Math.random() * (canvas.width - 60);
    let speed = baseSpeed * levelSpeedMultiplier[Math.min(level-1, levelSpeedMultiplier.length-1)];
    
    objects.push({
        type: type,
        x: x,
        y: 0,
        size: 30,
        speed: speed,
        value: type === objectTypes.COIN ? Math.floor(Math.random() * 10) + 1 : 0
    });
}, 500);

// Draw
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    objects.forEach(obj => {
        if (obj.type === objectTypes.COIN) {
            // Draw coin
            ctx.save();
            ctx.shadowColor = '#ffd700';
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(obj.x, obj.y, obj.size/2, 0, Math.PI * 2);
            const gradient = ctx.createRadialGradient(obj.x-5, obj.y-5, 5, obj.x, obj.y, obj.size);
            gradient.addColorStop(0, '#ffd700');
            gradient.addColorStop(1, '#b8860b');
            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#000';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowBlur = 0;
            ctx.fillText(obj.value, obj.x, obj.y);
            ctx.restore();
        } else {
            // Draw bomb
            ctx.save();
            ctx.shadowColor = '#ff0000';
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(obj.x, obj.y, obj.size/2, 0, Math.PI * 2);
            ctx.fillStyle = '#2c3e50';
            ctx.fill();
            // Fuse
            ctx.beginPath();
            ctx.moveTo(obj.x + 10, obj.y - 15);
            ctx.lineTo(obj.x + 20, obj.y - 25);
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#8B4513';
            ctx.stroke();
            // Spark
            ctx.beginPath();
            ctx.arc(obj.x + 22, obj.y - 27, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#ff4500';
            ctx.fill();
            ctx.restore();
        }
    });
    
    requestAnimationFrame(draw);
}

// Update
function update() {
    if (!gameActive) return;
    
    for (let i = objects.length - 1; i >= 0; i--) {
        objects[i].y += objects[i].speed;
        if (objects[i].y > canvas.height + 50) {
            objects.splice(i, 1);
        }
    }
}

// Touch/mouse handling
canvas.addEventListener('touchstart', handleInput);
canvas.addEventListener('mousedown', handleInput);

function handleInput(e) {
    e.preventDefault();
    if (!gameActive) return;
    
    let rect = canvas.getBoundingClientRect();
    let scaleX = canvas.width / rect.width;
    let scaleY = canvas.height / rect.height;
    
    let clientX, clientY;
    if (e.touches) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }
    
    let canvasX = (clientX - rect.left) * scaleX;
    let canvasY = (clientY - rect.top) * scaleY;
    
    for (let i = objects.length - 1; i >= 0; i--) {
        let obj = objects[i];
        let dist = Math.hypot(canvasX - obj.x, canvasY - obj.y);
        if (dist < obj.size/2) {
            if (obj.type === objectTypes.COIN) {
                score += obj.value;
                coinsEarned += obj.value;
                scoreSpan.textContent = score;
            } else {
                // Bomb hit - game over
                endGame();
                return;
            }
            objects.splice(i, 1);
            break;
        }
    }
}

function endGame() {
    gameActive = false;
    clearInterval(timerInterval);
    
    finalScoreSpan.textContent = score;
    coinsEarnedSpan.textContent = coinsEarned;
    
    // Add earned coins to balance only after game over
    currentBalance += coinsEarned;
    localStorage.setItem('coinBalance', currentBalance);
    
    gameOverModal.classList.add('show');
}

// Play again
document.getElementById('playAgainBtn').addEventListener('click', function() {
    location.reload();
});

// Game loop
function gameLoop() {
    update();
    requestAnimationFrame(gameLoop);
}

draw();
gameLoop();