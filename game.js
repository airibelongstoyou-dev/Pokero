let pikachuSelected = true;
let wave = 1;
let money = 1000;
let isBusy = false;

// --- SISTEM AUTO-DETEKSI & ANIMASI IDLE FRAME (6 FPS) ---
const IDLE_FPS = 6;
const IDLE_SPEED_MS = Math.round(1000 / IDLE_FPS); // ~167ms per frame (6 FPS)
let pikachuFrames = ["assets/pikachu/00.png"];
let enemyFrames = ["assets/enemy/00.png"];
let pFrameIndex = 0;
let eFrameIndex = 0;

function loadSequenceFrames(folderPath, targetArray) {
  let index = 0;
  function tryLoadNext() {
    if (index > 99) return;
    const numStr = String(index).padStart(2, "0");
    const imgPath = `${folderPath}/${numStr}.png`;
    const tester = new Image();
    tester.onload = () => {
      if (index === 0) targetArray.length = 0;
      targetArray.push(imgPath);
      index++;
      tryLoadNext();
    };
    tester.onerror = () => {
      // Berhenti otomatis jika nomor frame berikutnya tidak ditemukan
    };
    tester.src = imgPath;
  }
  tryLoadNext();
}

// Mulai pindai folder saat game dibuka
loadSequenceFrames("assets/pikachu", pikachuFrames);
loadSequenceFrames("assets/enemy", enemyFrames);

// Jalankan loop animasi idle pada 6 FPS
setInterval(() => {
  if (pikachuFrames.length > 0) {
    pFrameIndex = (pFrameIndex + 1) % pikachuFrames.length;
    const currentP = pikachuFrames[pFrameIndex];
    document.querySelectorAll(".pikachu-anim").forEach(el => {
      el.src = currentP;
    });
  }

  if (enemyFrames.length > 0) {
    eFrameIndex = (eFrameIndex + 1) % enemyFrames.length;
    const currentE = enemyFrames[eFrameIndex];
    document.querySelectorAll(".enemy-anim").forEach(el => {
      el.src = currentE;
    });
  }
}, IDLE_SPEED_MS);

// --- DATA GAME ---
const player = {
  name: "Pikachu ♂",
  lv: 5,
  hp: 35,
  maxHp: 35,
  atk: 14,
  exp: 0,
  maxExp: 50,
  moves: [
    { name: "Thunder Shock", power: 40, type: "attack" },
    { name: "Quick Attack", power: 30, type: "attack" },
    { name: "Tail Whip", power: 0, type: "debuff" }
  ]
};

const enemyPool = [
  { name: "Wild Combee", baseHp: 26, baseAtk: 9 },
  { name: "Wild Rattata", baseHp: 24, baseAtk: 10 },
  { name: "Boss Dracozolt", baseHp: 48, baseAtk: 15 }
];

let enemy = {};

function switchScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function goToStarter() {
  switchScreen("screen-starter");
  updateStarterUI();
}

function togglePikachu() {
  pikachuSelected = !pikachuSelected;
  updateStarterUI();
}

function updateStarterUI() {
  const cell = document.querySelector(".grid-cell.unlocked");
  const slot1 = document.getElementById("party-slot-1");
  const points = document.getElementById("used-points");
  const btnStart = document.getElementById("btn-start-run");

  if (pikachuSelected) {
    cell.classList.add("selected");
    slot1.innerHTML = `<img src="${pikachuFrames[0]}" alt="Pikachu" class="slot-img pikachu-anim" />`;
    slot1.classList.add("filled");
    points.textContent = "4";
    btnStart.disabled = false;
  } else {
    cell.classList.remove("selected");
    slot1.textContent = "?";
    slot1.classList.remove("filled");
    points.textContent = "0";
    btnStart.disabled = true;
  }
}

function startBattleRun() {
  wave = 1;
  money = 1000;
  player.lv = 5;
  player.maxHp = 35;
  player.hp = 35;
  player.atk = 14;
  player.exp = 0;
  player.maxExp = 50;

  switchScreen("screen-battle");
  spawnEnemy();
}

function spawnEnemy() {
  const template = (wave % 5 === 0)
    ? enemyPool[2]
    : enemyPool[Math.floor(Math.random() * 2)];

  const enemyLv = 4 + wave;
  enemy = {
    name: template.name,
    lv: enemyLv,
    maxHp: template.baseHp + (wave * 4),
    hp: template.baseHp + (wave * 4),
    atk: template.baseAtk + Math.floor(wave * 1.5),
    defMod: 1.0
  };

  isBusy = false;
  backToMain();
  updateBattleHUD();
  setLog(`Wave ${wave}: ${enemy.name} muncul! Apa yang akan Pikachu lakukan?`);
}

function updateBattleHUD() {
  document.getElementById("wave-num").textContent = wave;
  document.getElementById("money-num").textContent = money;

  document.getElementById("player-name").textContent = player.name;
  document.getElementById("player-lv").textContent = player.lv;
  document.getElementById("player-hp-text").textContent = `${player.hp}/${player.maxHp}`;
  const pPct = Math.max(0, (player.hp / player.maxHp) * 100);
  const pBar = document.getElementById("player-hp-bar");
  pBar.style.width = `${pPct}%`;
  pBar.style.background = pPct > 50 ? "#38b000" : pPct > 20 ? "#ffb703" : "#d62828";

  const expPct = Math.min(100, (player.exp / player.maxExp) * 100);
  document.getElementById("player-exp-bar").style.width = `${expPct}%`;

  document.getElementById("enemy-name").textContent = enemy.name;
  document.getElementById("enemy-lv").textContent = enemy.lv;
  document.getElementById("enemy-hp-text").textContent = `${enemy.hp}/${enemy.maxHp}`;
  const ePct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
  const eBar = document.getElementById("enemy-hp-bar");
  eBar.style.width = `${ePct}%`;
  eBar.style.background = ePct > 50 ? "#38b000" : ePct > 20 ? "#ffb703" : "#d62828";
}

function setLog(text) {
  document.getElementById("battle-log").textContent = text;
}

function showMoves() {
  if (isBusy) return;
  document.getElementById("menu-main").classList.add("hidden");
  document.getElementById("menu-moves").classList.remove("hidden");
}

function backToMain() {
  document.getElementById("menu-moves").classList.add("hidden");
  document.getElementById("menu-main").classList.remove("hidden");
}

function animateHit(elementId) {
  const el = document.getElementById(elementId);
  el.classList.remove("hit-anim");
  void el.offsetWidth;
  el.classList.add("hit-anim");
}

function useMove(index) {
  if (isBusy) return;
  isBusy = true;
  backToMain();

  const move = player.moves[index];
  if (move.type === "attack") {
    const rawDmg = Math.floor(((player.atk * move.power) / 35) * enemy.defMod) + Math.floor(Math.random() * 4);
    enemy.hp = Math.max(0, enemy.hp - rawDmg);
    animateHit("enemy-sprite");
    setLog(`Pikachu menggunakan ${move.name}! (-${rawDmg} HP)`);
  } else {
    enemy.defMod += 0.25;
    setLog(`Pikachu menggunakan ${move.name}! Pertahanan ${enemy.name} turun!`);
  }

  updateBattleHUD();

  setTimeout(() => {
    if (enemy.hp <= 0) {
      handleEnemyDefeated();
    } else {
      enemyTurn();
    }
  }, 1000);
}

function enemyTurn() {
  const dmg = Math.max(2, enemy.atk - Math.floor(player.lv * 0.5) + Math.floor(Math.random() * 3));
  player.hp = Math.max(0, player.hp - dmg);
  animateHit("player-sprite");
  setLog(`${enemy.name} menyerang balik! Pikachu terkena ${dmg} damage!`);
  updateBattleHUD();

  setTimeout(() => {
    if (player.hp <= 0) {
      setLog("Pikachu pingsan! Game Over. Kembali ke menu utama...");
      setTimeout(() => switchScreen("screen-title"), 1800);
    } else {
      isBusy = false;
      setLog("Apa yang akan Pikachu lakukan?");
    }
  }, 1000);
}

function handleEnemyDefeated() {
  const gainedExp = 25 + (wave * 8);
  const gainedMoney = 150 + (wave * 50);
  player.exp += gainedExp;
  money += gainedMoney;

  let msg = `${enemy.name} kalah! +${gainedExp} EXP & +₽${gainedMoney}.`;

  if (player.exp >= player.maxExp) {
    player.exp -= player.maxExp;
    player.lv += 1;
    player.maxHp += 6;
    player.hp = Math.min(player.maxHp, player.hp + 10);
    player.atk += 3;
    player.maxExp = Math.floor(player.maxExp * 1.25);
    msg += ` Pikachu naik ke Lv. ${player.lv}!`;
  }

  setLog(msg);
  updateBattleHUD();

  setTimeout(() => {
    document.getElementById("reward-modal").classList.remove("hidden");
  }, 1100);
}

function pickReward(type) {
  document.getElementById("reward-modal").classList.add("hidden");
  if (type === "potion") {
    player.hp = Math.min(player.maxHp, player.hp + 20);
  } else if (type === "rarecandy") {
    player.lv += 1;
    player.maxHp += 6;
    player.hp = player.maxHp;
    player.atk += 3;
  } else if (type === "protein") {
    player.atk += 2;
  }
  wave += 1;
  spawnEnemy();
}

function throwBall() {
  if (isBusy) return;
  isBusy = true;
  const catchRate = 1 - (enemy.hp / enemy.maxHp);
  if (Math.random() < catchRate + 0.15) {
    money += 300;
    setLog(`Gotcha! ${enemy.name} tertangkap! Bonus +₽300!`);
    updateBattleHUD();
    setTimeout(() => {
      document.getElementById("reward-modal").classList.remove("hidden");
    }, 1100);
  } else {
    setLog(`Oh tidak! ${enemy.name} keluar dari Pokéball!`);
    setTimeout(enemyTurn, 1000);
  }
}

function runAway() {
  if (isBusy) return;
  setLog("Kamu kabur dari pertarungan!");
  setTimeout(() => switchScreen("screen-title"), 1000);
}
