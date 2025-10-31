const bg = document.getElementById("playground");
const programmer = document.getElementById("programmer");
const programmerImg = programmer.querySelector("img");
const fallingItems = document.getElementById("falling-items");
const lightnings = document.querySelectorAll(".lightning");
const scoreValue = document.getElementById("score-value");
const timerValue = document.getElementById("timer-value");

// game variables
let programmerIndex = 0;
let walkingAnimation;
let timer;
let score = 0;
let time = 30;
let x = 0;
let speed = 100;
let activeItems = [];
let healthCount = 3;
let spawnInterval;
let spawnTimeout;
let victoryCans = 20;
let energizedUntil = 0;
let wateredUntil = 0;

const walkingSprites = [
  "Programmer-simple.png",
  "Programmer-simple-walk-1.png",
  "Programmer-simple-walk-2.png",
  "Programmer-simple-walk-3.png",
];

programmer.style.display = "none";
document.getElementById("stats").style.visibility = "hidden";

// start game 
function startGameScreen() {
  const darkerBg = bg.querySelector(".game-bg");
  darkerBg.style.opacity = "60%";

  const startBtn = document.createElement("div");
  startBtn.className = "start-btn";
  startBtn.innerHTML = `<img src="./Start-btn.png" alt="Start" width="190" />`;
  const rulesContainer = document.createElement("div");
  rulesContainer.className = "rules-container";
  rulesContainer.innerHTML = `
                            <h1>Rules:</h1>
                              <div class="buttons-container">
                                <img src="./Left-btn.png" alt="Left" width="80" class="left-btn" />
                                <img src="./Right-btn.png" alt="Right" width="80" class="right-btn" />
                              </div>
                                <p>catch(<img src="./Energy-drink.png" alt="Left" width="20" />) { score++; }</p>
                                <p>catch(<img src="./Glass-of-water.png" alt="Left" width="20" />) { health--; }</p>
                                <p>if (score === 20) return "VICTORY";</p>
                              `;
  bg.appendChild(rulesContainer);

  bg.appendChild(startBtn);

  startBtn.addEventListener("click", () => {
    startBtn.remove();
    rulesContainer.remove();
    darkerBg.style.opacity = "100%";
    startGame();
  });
}

function startGame() {
  programmer.style.display = "block";
  document.getElementById("stats").style.visibility = "visible";

  walkingAnimation = setInterval(() => {
    if (Date.now() < energizedUntil) {
      programmerImg.src = "./Programmer-energy.png";
      return;
    } else if (Date.now() < wateredUntil) {
      programmerImg.src = "./Programmer-water.png";
      return;
    }

    programmerIndex = (programmerIndex + 1) % walkingSprites.length;
    programmerImg.src = `./${walkingSprites[programmerIndex]}`;
  }, 120);


  timer = setInterval(() => {
    timerValue.textContent = time;

    if (time <= 0) {
      clearInterval(timer);
      gameOver();
    }

    time--;
  }, 1000);

  document.addEventListener("keydown", movement);
  spawnWave();
}

// replay
function replayAndStart() {
  score = 0;
  time = 30;
  x = 0;
  healthCount = 3;
  programmerIndex = 0;
  activeItems = [];

  scoreValue.textContent = score;
  timerValue.textContent = time;

  lightnings.forEach(lightning => {
    lightning.src = "./Lightning.png";
  });

  programmerImg.src = `./${walkingSprites[0]}`;
  programmerImg.style.width = "160px";
  programmerImg.style.height = "282px";
  programmerImg.style.display = "block";
  programmer.style.transform = "translateX(0px)";

  const existingElements = bg.querySelectorAll('.replay-btn, .game-over-title, .victory-title, .victory-can');
  existingElements.forEach(el => el.remove());

  const darkerBg = bg.querySelector(".game-bg");
  darkerBg.style.opacity = "100%";

  startGame();
}

scoreValue.textContent = score;

// charachter movement
function movement(e) {
  const playground = bg.clientWidth;
  const player = programmer.clientWidth;

  switch (e.key) {
    case "ArrowLeft":
      if (x > -80) {
        x -= speed;
        programmerImg.style.transform = "scaleX(-1)";
      }
      break;
    case "ArrowRight":
      if (x < playground - player - 80) {
        x += speed;
        programmerImg.style.transform = "scaleX(1)";
      }
      break;
  }

  programmer.style.transform = `translateX(${x}px)`;
};

// falling items
function fallingItemsGenerator(type) {
  const item = document.createElement("div");
  item.className = `falling-item ${type}`;
  item.innerHTML = `<img src="./${type}.png" alt="${type}" width="34" />`;

  const bgWidth = bg.offsetWidth - 50;
  const xPosition = Math.random() * bgWidth;

  item.style.left = xPosition + "px";
  item.style.top = "0px";

  fallingItems.appendChild(item);
  activeItems.push(item);

  let yPosition = 0;
  const fallingSpeed = 8;

  const fallingInterval = setInterval(() => {
    yPosition += fallingSpeed;
    item.style.top = `${yPosition}px`;

    // сollision with programmer
    const itemRect = item.getBoundingClientRect();
    const programmerRect = programmer.getBoundingClientRect();

    if (itemRect.left < programmerRect.right &&
      itemRect.right > programmerRect.left &&
      itemRect.top < programmerRect.bottom &&
      itemRect.bottom > programmerRect.top) {

      // сollision with items
      if (type === "Energy-drink") {
        score++;
        scoreValue.textContent = score;

        energizedUntil = Date.now() + 400;

        if (score === victoryCans) {
          victory();
        }
      } else {
        healthCount--;

        wateredUntil = Date.now() + 400;

        if (healthCount >= 0) {
          lightnings[healthCount].src = "./No-energy.png";
        }

        if (healthCount === 0) {
          gameOver("water");
        }
      }

      item.remove();
      clearInterval(fallingInterval);
      const index = activeItems.indexOf(item);
      if (index > -1) {
        activeItems.splice(index, 1);
      }
    }

    if (yPosition > bg.offsetHeight) {
      item.remove();
      clearInterval(fallingInterval);

      const index = activeItems.indexOf(item);
      if (index > -1) {
        activeItems.splice(index, 1);
      }
    }
  }, 16);

  return item;
}

// falling items spawning
function spawnWave() {
  let itemsToSpawn = 2;
  let spawned = 0;

  spawnInterval = setInterval(() => {
    if (spawned < itemsToSpawn) {
      const type = Math.random() > 0.3 ? "Energy-drink" : "Glass-of-water";
      fallingItemsGenerator(type);
      spawned++;
    } else {
      clearInterval(spawnInterval);
      spawnInterval = setTimeout(spawnWave, 500);
    }
  }, 600);
}

// game over
function gameOver(reason = "deadline") {
  clearInterval(walkingAnimation);
  programmerImg.src = "./Programmer-dead.png";
  programmerImg.style.width = "288px";
  programmerImg.style.height = "160px";
  clearInterval(timer);
  clearInterval(spawnInterval);
  clearInterval(spawnTimeout);

  activeItems.forEach(item => {
    item.remove();
  });
  activeItems = [];

  document.removeEventListener("keydown", movement);
  console.log("game over");

  setTimeout(() => {
    programmerImg.style.display = "none";
    const darkerBg = bg.querySelector(".game-bg");
    darkerBg.style.opacity = "45%";

    const gameOverTitle = document.createElement("div");
    gameOverTitle.className = "game-over-title";

    if (reason === "water") {
      gameOverTitle.innerHTML = `<h1 class="hydration">Hydration === Death</h1>`;
    } else {
      gameOverTitle.innerHTML = `<h1 class="deadline">Deadline missed!</h1>`;
    }

    const replayBtn = document.createElement("div");
    replayBtn.className = "replay-btn";
    replayBtn.innerHTML = `<img src="./Replay-btn.png" alt="Replay" width="140" />`;

    bg.appendChild(replayBtn);
    bg.appendChild(gameOverTitle);

    replayBtn.addEventListener("click", () => {
      replayAndStart();
    });
  }, 1000);
}

// victory
function victory() {
  clearInterval(walkingAnimation);
  programmerImg.style.display = "none";
  programmerImg.style.width = "160px";
  programmerImg.style.height = "282px";
  clearInterval(timer);
  clearInterval(spawnInterval);
  clearTimeout(spawnTimeout);

  activeItems.forEach(item => {
    item.remove();
  });
  activeItems = [];

  document.removeEventListener("keydown", movement);
  console.log("Victory!");

  setTimeout(() => {
    programmerImg.style.display = "none";
    const darkerBg = bg.querySelector(".game-bg");
    darkerBg.style.opacity = "45%";

    const victoryCan = document.createElement("div");
    victoryCan.className = "victory-can";

    victoryCan.innerHTML = `<img src="./Victory.png" alt="Victory" width="300" />`;
    bg.appendChild(victoryCan);

    const victoryTitle = document.createElement("div");
    victoryTitle.className = "victory-title";
    victoryTitle.innerHTML = `<h1>status: "CANNED" // 200 OK</h1>`;

    const replayBtn = document.createElement("div");
    replayBtn.className = "replay-btn";
    replayBtn.innerHTML = `<img src="./Replay-btn.png" alt="Replay" width="140" />`;

    bg.appendChild(replayBtn);
    bg.appendChild(victoryTitle);

    replayBtn.addEventListener("click", () => {
      replayAndStart();
    });
  }, 0);
}

startGameScreen();