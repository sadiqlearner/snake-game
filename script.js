
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement =
    document.getElementById("score");

const highScoreElement =
    document.getElementById("highScore");

const overlay =
    document.getElementById("gameOverlay");

const overlayTitle =
    document.getElementById("overlayTitle");

const overlayMessage =
    document.getElementById("overlayMessage");

const startBtn =
    document.getElementById("startBtn");

const pauseBtn =
    document.getElementById("pauseBtn");

const restartBtn =
    document.getElementById("restartBtn");

const muteBtn =
    document.getElementById("muteBtn");

const difficultySelect =
    document.getElementById("difficulty");


const GRID_SIZE = 25;

const TILE_SIZE =
    canvas.width / GRID_SIZE;


let snake = [];

let food = {
    x: 0,
    y: 0
};


let direction = {
    x: 1,
    y: 0
};


let nextDirection = {
    x: 1,
    y: 0
};


let score = 0;

let highScore =
    Number(
        localStorage.getItem(
            "snakeHighScore"
        )
    ) || 0;


let gameRunning = false;

let gamePaused = false;

let gameOver = false;

let muted = false;

let gameInterval = null;


const difficultySpeeds = {
    easy: 180,
    medium: 120,
    hard: 75
};


highScoreElement.textContent =
    highScore;


/* =========================
   INITIALIZE GAME
========================= */

function initializeGame() {

    snake = [
        {
            x: 12,
            y: 12
        },
        {
            x: 11,
            y: 12
        },
        {
            x: 10,
            y: 12
        }
    ];


    direction = {
        x: 1,
        y: 0
    };


    nextDirection = {
        x: 1,
        y: 0
    };


    score = 0;

    gamePaused = false;

    gameOver = false;


    scoreElement.textContent =
        score;


    pauseBtn.textContent =
        "Pause";


    generateFood();

    draw();
}


/* =========================
   START GAME
========================= */

function startGame() {

    clearInterval(gameInterval);


    initializeGame();


    gameRunning = true;

    gamePaused = false;

    gameOver = false;


    overlay.style.display =
        "none";


    startBtn.style.display =
        "inline-block";


    startBtn.textContent =
        "START GAME";


    startGameLoop();
}


/* =========================
   GAME LOOP
========================= */

function startGameLoop() {

    clearInterval(gameInterval);


    gameInterval = setInterval(
        function () {

            if (
                !gameRunning ||
                gamePaused ||
                gameOver
            ) {
                return;
            }


            updateGame();

            draw();

        },
        getCurrentSpeed()
    );
}


/* =========================
   CURRENT SPEED
========================= */

function getCurrentSpeed() {

    const baseSpeed =
        difficultySpeeds[
            difficultySelect.value
        ];


    const increase =
        Math.floor(score / 5) * 5;


    return Math.max(
        45,
        baseSpeed - increase
    );
}


/* =========================
   UPDATE SPEED
========================= */

function updateSpeed() {

    if (
        !gameRunning ||
        gamePaused ||
        gameOver
    ) {
        return;
    }


    startGameLoop();
}


/* =========================
   UPDATE GAME
========================= */

function updateGame() {

    direction =
        nextDirection;


    const head =
        snake[0];


    const newHead = {
        x:
            head.x +
            direction.x,

        y:
            head.y +
            direction.y
    };


    /* WALL COLLISION */

    if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
    ) {

        endGame();

        return;
    }


    /* BODY COLLISION */

    const hitBody =
        snake.some(
            function (segment) {

                return (
                    segment.x ===
                        newHead.x &&

                    segment.y ===
                        newHead.y
                );
            }
        );


    if (hitBody) {

        endGame();

        return;
    }


    /* ADD NEW HEAD */

    snake.unshift(newHead);


    /* FOOD */

    if (
        newHead.x === food.x &&
        newHead.y === food.y
    ) {

        score++;


        scoreElement.textContent =
            score;


        if (score > highScore) {

            highScore = score;


            highScoreElement.textContent =
                highScore;


            localStorage.setItem(
                "snakeHighScore",
                highScore
            );
        }


        playBeep(
            600,
            0.08
        );


        generateFood();


        updateSpeed();

    } else {

        snake.pop();
    }
}


/* =========================
   GENERATE FOOD
========================= */

function generateFood() {

    let positionIsValid =
        false;


    while (!positionIsValid) {

        food = {
            x:
                Math.floor(
                    Math.random() *
                    GRID_SIZE
                ),

            y:
                Math.floor(
                    Math.random() *
                    GRID_SIZE
                )
        };


        positionIsValid =
            !snake.some(
                function (segment) {

                    return (
                        segment.x ===
                            food.x &&

                        segment.y ===
                            food.y
                    );
                }
            );
    }
}


/* =========================
   DRAW
========================= */

function draw() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    drawGrid();

    drawFood();

    drawSnake();
}


/* =========================
   GRID
========================= */

function drawGrid() {

    ctx.strokeStyle =
        "rgba(101, 255, 122, 0.035)";


    ctx.lineWidth = 1;


    for (
        let i = 0;
        i <= GRID_SIZE;
        i++
    ) {

        const position =
            i * TILE_SIZE;


        ctx.beginPath();

        ctx.moveTo(
            position,
            0
        );

        ctx.lineTo(
            position,
            canvas.height
        );

        ctx.stroke();


        ctx.beginPath();

        ctx.moveTo(
            0,
            position
        );

        ctx.lineTo(
            canvas.width,
            position
        );

        ctx.stroke();
    }
}


/* =========================
   DRAW SNAKE
========================= */

function drawSnake() {

    snake.forEach(
        function (segment, index) {

            const x =
                segment.x *
                TILE_SIZE;

            const y =
                segment.y *
                TILE_SIZE;


            const padding = 2;


            if (index === 0) {

                ctx.fillStyle =
                    "#65ff7a";

                ctx.shadowColor =
                    "#65ff7a";

                ctx.shadowBlur = 12;

            } else {

                ctx.fillStyle =
                    index % 2 === 0
                        ? "#35d85b"
                        : "#43ed69";

                ctx.shadowBlur = 0;
            }


            roundedRect(
                x + padding,
                y + padding,
                TILE_SIZE -
                    padding * 2,
                TILE_SIZE -
                    padding * 2,
                6
            );


            ctx.fill();
        }
    );


    ctx.shadowBlur = 0;
}


/* =========================
   DRAW FOOD
========================= */

function drawFood() {

    const centerX =
        food.x *
            TILE_SIZE +
        TILE_SIZE / 2;


    const centerY =
        food.y *
            TILE_SIZE +
        TILE_SIZE / 2;


    ctx.beginPath();


    ctx.arc(
        centerX,
        centerY,
        TILE_SIZE * 0.32,
        0,
        Math.PI * 2
    );


    ctx.fillStyle =
        "#ff4d67";


    ctx.shadowColor =
        "#ff4d67";


    ctx.shadowBlur = 18;


    ctx.fill();


    ctx.shadowBlur = 0;
}


/* =========================
   CHANGE DIRECTION
========================= */

function changeDirection(
    newDirection
) {

    if (
        !gameRunning ||
        gamePaused ||
        gameOver
    ) {
        return;
    }


    if (
        newDirection.x ===
            -direction.x &&

        newDirection.y ===
            -direction.y
    ) {
        return;
    }


    nextDirection =
        newDirection;
}


/* =========================
   KEYBOARD
========================= */

document.addEventListener(
    "keydown",
    function (event) {

        const key =
            event.key.toLowerCase();


        if (
            key === "arrowup" ||
            key === "w"
        ) {

            event.preventDefault();


            changeDirection({
                x: 0,
                y: -1
            });
        }


        else if (
            key === "arrowdown" ||
            key === "s"
        ) {

            event.preventDefault();


            changeDirection({
                x: 0,
                y: 1
            });
        }


        else if (
            key === "arrowleft" ||
            key === "a"
        ) {

            event.preventDefault();


            changeDirection({
                x: -1,
                y: 0
            });
        }


        else if (
            key === "arrowright" ||
            key === "d"
        ) {

            event.preventDefault();


            changeDirection({
                x: 1,
                y: 0
            });
        }


        else if (key === " ") {

            event.preventDefault();

            togglePause();
        }
    }
);


/* =========================
   MOBILE CONTROLS
========================= */

document
    .querySelectorAll(
        ".direction-btn"
    )
    .forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    const value =
                        button.dataset
                            .direction;


                    if (
                        value === "up"
                    ) {

                        changeDirection({
                            x: 0,
                            y: -1
                        });
                    }


                    else if (
                        value === "down"
                    ) {

                        changeDirection({
                            x: 0,
                            y: 1
                        });
                    }


                    else if (
                        value === "left"
                    ) {

                        changeDirection({
                            x: -1,
                            y: 0
                        });
                    }


                    else if (
                        value === "right"
                    ) {

                        changeDirection({
                            x: 1,
                            y: 0
                        });
                    }
                }
            );
        }
    );


/* =========================
   PAUSE
========================= */

pauseBtn.addEventListener(
    "click",
    togglePause
);


function togglePause() {

    if (
        !gameRunning ||
        gameOver
    ) {
        return;
    }


    gamePaused =
        !gamePaused;


    if (gamePaused) {

        pauseBtn.textContent =
            "Resume";


        overlay.style.display =
            "flex";


        overlayTitle.textContent =
            "PAUSED";


        overlayMessage.textContent =
            "Click Resume to continue.";


        startBtn.style.display =
            "none";

    } else {

        pauseBtn.textContent =
            "Pause";


        overlay.style.display =
            "none";


        startBtn.style.display =
            "inline-block";
    }
}


/* =========================
   RESTART
========================= */

restartBtn.addEventListener(
    "click",
    function () {

        clearInterval(
            gameInterval
        );


        gameRunning = false;


        startGame();
    }
);


/* =========================
   GAME OVER
========================= */

function endGame() {

    gameOver = true;

    gameRunning = false;


    clearInterval(
        gameInterval
    );


    playBeep(
        150,
        0.25
    );


    overlay.style.display =
        "flex";


    overlayTitle.textContent =
        "GAME OVER";


    overlayMessage.innerHTML =
        "Final Score: <strong>" +
        score +
        "</strong><br>" +
        "High Score: <strong>" +
        highScore +
        "</strong>";


    startBtn.textContent =
        "PLAY AGAIN";


    startBtn.style.display =
        "inline-block";
}


/* =========================
   START BUTTON
========================= */

startBtn.addEventListener(
    "click",
    startGame
);


/* =========================
   DIFFICULTY
========================= */

difficultySelect.addEventListener(
    "change",
    function () {

        updateSpeed();
    }
);


/* =========================
   MUTE
========================= */

muteBtn.addEventListener(
    "click",
    function () {

        muted = !muted;


        muteBtn.textContent =
            muted
                ? "🔇"
                : "🔊";
    }
);


/* =========================
   SOUND
========================= */

function playBeep(
    frequency,
    duration
) {

    if (muted) {
        return;
    }


    try {

        const AudioContext =
            window.AudioContext ||
            window.webkitAudioContext;


        const audioContext =
            new AudioContext();


        const oscillator =
            audioContext
                .createOscillator();


        const gain =
            audioContext
                .createGain();


        oscillator.type =
            "square";


        oscillator.frequency.value =
            frequency;


        gain.gain.value =
            0.05;


        oscillator.connect(gain);


        gain.connect(
            audioContext.destination
        );


        oscillator.start();


        oscillator.stop(
            audioContext.currentTime +
            duration
        );

    } catch (error) {

        console.log(
            "Audio unavailable."
        );
    }
}


/* =========================
   ROUNDED RECTANGLE
========================= */

function roundedRect(
    x,
    y,
    width,
    height,
    radius
) {

    ctx.beginPath();


    ctx.moveTo(
        x + radius,
        y
    );


    ctx.lineTo(
        x + width - radius,
        y
    );


    ctx.quadraticCurveTo(
        x + width,
        y,
        x + width,
        y + radius
    );


    ctx.lineTo(
        x + width,
        y + height - radius
    );


    ctx.quadraticCurveTo(
        x + width,
        y + height,
        x + width - radius,
        y + height
    );


    ctx.lineTo(
        x + radius,
        y + height
    );


    ctx.quadraticCurveTo(
        x,
        y + height,
        x,
        y + height - radius
    );


    ctx.lineTo(
        x,
        y + radius
    );


    ctx.quadraticCurveTo(
        x,
        y,
        x + radius,
        y
    );


    ctx.closePath();
}


/* =========================
   INITIAL DRAW
========================= */

initializeGame();

