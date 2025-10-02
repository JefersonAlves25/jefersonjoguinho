const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const gameOverText = document.getElementById("gameOver");

// Personagem (jogador)
let player = {
    x: 230,
    y: 350,
    width: 40,
    height: 40,
    color: "black", // Cor do jogador preta
    speed: 5
};

// Listas
let bullets = [];
let enemies = [];

// Controle de pontuação
let score = 0;
let gameOver = false;

// Teclas pressionadas
let keys = {};

window.addEventListener("keydown", function(e) {
    keys[e.key] = true;
    if (e.key === " " && !gameOver) {
        shoot();
    }
});

window.addEventListener("keyup", function(e) {
    keys[e.key] = false;
});

// Função de atirar
function shoot() {
    let bullet = {
        x: player.x + player.width / 2 - 3,
        y: player.y,
        width: 6,
        height: 15,
        color: "red", // Cor vermelha para os tiros
        speed: 7
    };
    bullets.push(bullet);
}

// Criar inimigos
function spawnEnemy() {
    if (gameOver) return; // Não cria inimigos após o game over
    let enemy = {
        x: Math.random() * (canvas.width - 40),
        y: -40,
        width: 40,
        height: 40,
        color: "#808080", // Cor cinza para os inimigos
        speed: 2 + Math.random() * 3
    };
    enemies.push(enemy);
}
setInterval(spawnEnemy, 2000); // Cria inimigo a cada 2 segundos

// Colisão retângulo-retângulo
function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

// Atualizar posição do jogador, inimigos e tiros
function update() {
    if (gameOver) return;

    // Movimento do jogador
    if (keys["ArrowUp"]) player.y -= player.speed;
    if (keys["ArrowDown"]) player.y += player.speed;
    if (keys["ArrowLeft"]) player.x -= player.speed;
    if (keys["ArrowRight"]) player.x += player.speed;

    // Impedir o jogador de sair da tela
    if (player.x < 0) player.x = 0;
    if (player.y < 0) player.y = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
    if (player.y + player.height > canvas.height) player.y = canvas.height - player.height;

    // Atualizar posição dos tiros
    for (let i = 0; i < bullets.length; i++) {
        bullets[i].y -= bullets[i].speed;
        if (bullets[i].y + bullets[i].height < 0) {
            bullets.splice(i, 1);
            i--;
        }
    }

    // Atualizar posição dos inimigos
    for (let i = 0; i < enemies.length; i++) {
        enemies[i].y += enemies[i].speed;
        if (enemies[i].y > canvas.height) {
            enemies.splice(i, 1);
            i--;
        }
    }

    // Colisão tiros com inimigos
    for (let i = 0; i < bullets.length; i++) {
        for (let j = 0; j < enemies.length; j++) {
            if (isColliding(bullets[i], enemies[j])) {
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                score += 10;
                scoreElement.textContent = score;
                i--;
                break;
            }
        }
    }

    // Colisão inimigos com jogador
    for (let j = 0; j < enemies.length; j++) {
        if (isColliding(player, enemies[j])) {
            endGame();
        }
    }
}

// Fim do jogo
function endGame() {
    gameOver = true;
    gameOverText.style.display = "block";
}

// Desenhar os elementos no canvas
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Desenhar jogador
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Desenhar tiros
    bullets.forEach(bullet => {
        ctx.fillStyle = bullet.color;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });

    // Desenhar inimigos
    enemies.forEach(enemy => {
        ctx.fillStyle = enemy.color;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    });
}

// Loop do jogo
function gameLoop() {
    update();
    draw();
    if (!gameOver) requestAnimationFrame(gameLoop);
}

gameLoop();
