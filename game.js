// --- 0. DAFTAR BACKGROUND ARENA (BIOME) ---
const ARENA_BACKGROUNDS = [
  {
    id: "plains",
    name: "Grassy Plains",
    desc: "Padang rumput hijau klasik",
    file: "assets/background/battle.png",
    fallbackColor: "#52b788"
  },
  {
    id: "volcano",
    name: "Volcano Caldera",
    desc: "Kawah lava & batu obsidian",
    file: "assets/background/battle_volcano.png",
    fallbackColor: "#7f1d1d"
  },
  {
    id: "space",
    name: "Cosmic Space",
    desc: "Luar angkasa & kristal kosmik",
    file: "assets/background/battle_space.png",
    fallbackColor: "#1e1b4b"
  },
  {
    id: "auto_cycle",
    name: "Auto Biome (Tiap 5 Wave)",
    desc: "Berubah otomatis tiap 5 wave",
    file: "assets/background/battle.png",
    fallbackColor: "#2b3040"
  }
];

let selectedBgId = "plains";
let isBgOpenedFromBattle = false;

function getResolvedBackground() {
  if (selectedBgId === "auto_cycle") {
    const biomes = ARENA_BACKGROUNDS.filter(b => b.id !== "auto_cycle");
    const idx = Math.floor((wave - 1) / 5) % biomes.length;
    return biomes[idx];
  }
  return ARENA_BACKGROUNDS.find(b => b.id === selectedBgId) || ARENA_BACKGROUNDS[0];
}

function applyArenaBackground() {
  const bg = getResolvedBackground();
  const field = document.getElementById("battle-field");
  if (field) {
    field.style.backgroundColor = bg.fallbackColor;
    field.style.backgroundImage = `url('${bg.file}')`;
  }
  const titleLbl = document.getElementById("title-bg-label");
  if (titleLbl) {
    const chosenObj = ARENA_BACKGROUNDS.find(b => b.id === selectedBgId) || bg;
    titleLbl.textContent = chosenObj.name;
  }
  const battleLbl = document.getElementById("battle-bg-label");
  if (battleLbl) {
    battleLbl.textContent = bg.name;
  }
}

function openBgModal(fromBattle) {
  if (fromBattle && isBusy) return;
  isBgOpenedFromBattle = fromBattle;

  const grid = document.getElementById("bg-select-grid");
  grid.innerHTML = "";

  ARENA_BACKGROUNDS.forEach(bg => {
    const isActive = selectedBgId === bg.id;
    const card = document.createElement("button");
    card.className = `bg-card ${isActive ? "active-bg" : ""}`;
    card.onclick = () => selectArenaBackground(bg.id);
    card.innerHTML =
      `<img src="${bg.file}" alt="${bg.name}" class="bg-thumb" />` +
      `<span>${bg.name} ${isActive ? "✓" : ""}</span>` +
      `<small>${bg.desc}</small>`;
    grid.appendChild(card);
  });

  document.getElementById("bg-select-modal").classList.remove("hidden");
}

function closeBgModal() {
  document.getElementById("bg-select-modal").classList.add("hidden");
}

function selectArenaBackground(bgId) {
  selectedBgId = bgId;
  applyArenaBackground();
  closeBgModal();

  if (isBgOpenedFromBattle) {
    const bg = getResolvedBackground();
    setLog(`Arena berpindah ke biome ${bg.name}!`);
  }
}

let wave = 1;
let money = 1000;
let isBusy = false;
let forcedSwitch = false;
let selectedEnemyMode = "random";

// --- 1. DAFTAR KARAKTER TIM (HERO ROSTER) ---
const HERO_ROSTER = [
  {
    id: "pikachu",
    dex: "No. 0025",
    name: "Pikachu",
    type: "ELECTR",
    ability: "Static",
    cost: 4,
    folder: "assets/pikachu",
    baseHp: 35,
    baseAtk: 14,
    moves: [
      { name: "Thunder Shock", power: 40, type: "attack", elem: "ELECTR", skillFolder: "thunder", flash: "rgba(255, 230, 50, 0.55)" },
      { name: "Quick Attack",  power: 30, type: "attack", elem: "NORMAL", skillFolder: "slash",   flash: "rgba(255, 255, 255, 0.4)" },
      { name: "Tail Whip",     power: 0,  type: "debuff", elem: "NORMAL", skillFolder: "debuff",  flash: "rgba(199, 125, 255, 0.35)" }
    ]
  },
  {
    id: "charmander",
    dex: "No. 0004",
    name: "Charmander",
    type: "FIRE",
    ability: "Blaze",
    cost: 3,
    folder: "assets/charmander",
    baseHp: 34,
    baseAtk: 16,
    moves: [
      { name: "Ember",   power: 40, type: "attack", elem: "FIRE",   skillFolder: "fire",   flash: "rgba(255, 90, 40, 0.5)" },
      { name: "Scratch", power: 30, type: "attack", elem: "NORMAL", skillFolder: "slash",  flash: "rgba(255, 100, 120, 0.4)" },
      { name: "Growl",   power: 0,  type: "debuff", elem: "NORMAL", skillFolder: "debuff", flash: "rgba(199, 125, 255, 0.35)" }
    ]
  },
  {
    id: "squirtle",
    dex: "No. 0007",
    name: "Squirtle",
    type: "WATER",
    ability: "Torrent",
    cost: 3,
    folder: "assets/squirtle",
    baseHp: 38,
    baseAtk: 13,
    moves: [
      { name: "Water Gun", power: 40, type: "attack", elem: "WATER",  skillFolder: "water",  flash: "rgba(72, 202, 228, 0.5)" },
      { name: "Tackle",    power: 30, type: "attack", elem: "NORMAL", skillFolder: "slash",  flash: "rgba(255, 255, 255, 0.4)" },
      { name: "Tail Whip", power: 0,  type: "debuff", elem: "NORMAL", skillFolder: "debuff", flash: "rgba(199, 125, 255, 0.35)" }
    ]
  },
  {
    id: "bulbasaur",
    dex: "No. 0001",
    name: "Bulbasaur",
    type: "GRASS",
    ability: "Overgrow",
    cost: 3,
    folder: "assets/bulbasaur",
    baseHp: 40,
    baseAtk: 13,
    moves: [
      { name: "Vine Whip", power: 42, type: "attack", elem: "GRASS",  skillFolder: "leaf",   flash: "rgba(82, 183, 136, 0.45)" },
      { name: "Tackle",    power: 30, type: "attack", elem: "NORMAL", skillFolder: "slash",  flash: "rgba(255, 255, 255, 0.4)" },
      { name: "Growl",     power: 0,  type: "debuff", elem: "NORMAL", skillFolder: "debuff", flash: "rgba(199, 125, 255, 0.35)" }
    ]
  }
];

// --- 2. DAFTAR MUSUH YANG BEBAS DIPILIH ---
const ENEMY_ROSTER = [
  {
    id: "combee",
    name: "Wild Combee",
    elem: "BUG",
    tag: "Bug/Flying",
    folder: "assets/enemy",
    filterCss: "none",
    baseHp: 28,
    baseAtk: 9,
    enemyMove: { name: "Gust Sting", skillFolder: "leaf", flash: "rgba(138, 201, 38, 0.4)" }
  },
  {
    id: "enemy_charmander",
    name: "Wild Charmander",
    elem: "FIRE",
    tag: "Fire Rival",
    folder: "assets/charmander",
    filterCss: "none",
    baseHp: 34,
    baseAtk: 12,
    enemyMove: { name: "Ember", skillFolder: "fire", flash: "rgba(255, 90, 40, 0.5)" }
  },
  {
    id: "enemy_squirtle",
    name: "Wild Squirtle",
    elem: "WATER",
    tag: "Water Rival",
    folder: "assets/squirtle",
    filterCss: "none",
    baseHp: 36,
    baseAtk: 11,
    enemyMove: { name: "Water Gun", skillFolder: "water", flash: "rgba(72, 202, 228, 0.5)" }
  },
  {
    id: "enemy_bulbasaur",
    name: "Wild Bulbasaur",
    elem: "GRASS",
    tag: "Grass Rival",
    folder: "assets/bulbasaur",
    filterCss: "none",
    baseHp: 38,
    baseAtk: 11,
    enemyMove: { name: "Vine Whip", skillFolder: "leaf", flash: "rgba(82, 183, 136, 0.45)" }
  },
  {
    id: "boss_combee",
    name: "Queen Boss Combee",
    elem: "BUG",
    tag: "BOSS (HP Tinggi)",
    folder: "assets/enemy",
    filterCss: "hue-rotate(-40deg) saturate(1.6)",
    baseHp: 56,
    baseAtk: 15,
    enemyMove: { name: "Royal Thunder", skillFolder: "thunder", flash: "rgba(255, 230, 50, 0.55)" }
  }
];

const SKILL_FOLDERS = ["thunder", "fire", "water", "leaf", "slash", "debuff"];

function getTypeMultiplier(moveElem, targetElem) {
  if (moveElem === "ELECTR" && (targetElem === "WATER" || targetElem === "BUG")) return 1.5;
  if (moveElem === "FIRE"   && (targetElem === "GRASS" || targetElem === "BUG")) return 1.5;
  if (moveElem === "WATER"  && targetElem === "FIRE")  return 1.5;
  if (moveElem === "GRASS"  && targetElem === "WATER") return 1.5;
  if (moveElem === "FIRE"   && targetElem === "WATER") return 0.65;
  if (moveElem === "WATER"  && targetElem === "GRASS") return 0.65;
  if (moveElem === "GRASS"  && (targetElem === "FIRE" || targetElem === "BUG")) return 0.65;
  if (moveElem === "ELECTR" && targetElem === "GRASS") return 0.65;
  return 1.0;
}

// --- 3. SISTEM AUTO-DETEKSI & ANIMASI IDLE + SKILL DARI FOLDER (6 FPS) ---
const IDLE_FPS = 6;
const IDLE_SPEED_MS = Math.round(1000 / IDLE_FPS);
const spriteCache = {};
let animTick = 0;

function registerFolderSequence(cacheKey, folderPath, fallbackImg) {
  spriteCache[cacheKey] = [fallbackImg];
  let index = 0;

  function tryLoadNext() {
    if (index > 99) return;
    const numStr = String(index).padStart(2, "0");
    const imgPath = `${folderPath}/${numStr}.png`;
    const tester = new Image();
    tester.onload = () => {
      if (index === 0) spriteCache[cacheKey] = [];
      spriteCache[cacheKey].push(imgPath);
      index++;
      tryLoadNext();
    };
    tester.onerror = () => {};
    tester.src = imgPath;
  }

  tryLoadNext();
}

// Daftarkan folder idle Hero, Enemy, dan folder efek Skill
HERO_ROSTER.forEach(h => registerFolderSequence(h.id, h.folder, "assets/pikachu/00.png"));
ENEMY_ROSTER.forEach(e => registerFolderSequence(e.id, e.folder, "assets/enemy/00.png"));
SKILL_FOLDERS.forEach(sk =>
  registerFolderSequence(`skill_${sk}`, `assets/skills/${sk}`, `assets/skills/${sk}/00.png`)
);

function getAnimatedSrc(cacheKey) {
  const frames = spriteCache[cacheKey] || ["assets/pikachu/00.png"];
  return frames[animTick % frames.length];
}

// Loop 6 FPS untuk karakter idle
setInterval(() => {
  animTick++;

  const detailImg = document.getElementById("detail-sprite");
  if (detailImg && previewCharId) {
    detailImg.src = getAnimatedSrc(previewCharId);
  }

  for (let i = 0; i < 3; i++) {
    const slotImg = document.getElementById(`slot-img-${i}`);
    if (slotImg && selectedStarterIds[i]) {
      slotImg.src = getAnimatedSrc(selectedStarterIds[i]);
    }
  }

  HERO_ROSTER.forEach(h => {
    const gImg = document.getElementById(`grid-img-${h.id}`);
    if (gImg) gImg.src = getAnimatedSrc(h.id);
  });

  if (party.length > 0 && party[activePartyIndex]) {
    const pImg = document.getElementById("player-sprite");
    if (pImg) pImg.src = getAnimatedSrc(party[activePartyIndex].id);
  }

  if (enemy && enemy.id) {
    const eImg = document.getElementById("enemy-sprite");
    if (eImg) {
      eImg.src = getAnimatedSrc(enemy.id);
      eImg.style.filter = enemy.filterCss || "none";
    }
  }
}, IDLE_SPEED_MS);

// --- 4. PEMUTAR ANIMASI EFEK SKILL DARI FOLDER (00.png, 01.png, dst.) ---
function triggerFlash(color) {
  const flash = document.getElementById("screen-flash");
  flash.style.background = color;
  flash.classList.remove("flash-active");
  void flash.offsetWidth;
  flash.classList.add("flash-active");
}

function playFolderSkillAnimation(skillFolderName, flashColor, isPlayerAttacker) {
  const attackerEl = document.getElementById(isPlayerAttacker ? "player-sprite" : "enemy-sprite");
  const targetEl   = document.getElementById(isPlayerAttacker ? "enemy-sprite"  : "player-sprite");
  const fxImgEl    = document.getElementById(isPlayerAttacker ? "enemy-skill-fx" : "player-skill-fx");

  const lungeClass = isPlayerAttacker ? "lunge-player" : "lunge-enemy";
  attackerEl.classList.remove(lungeClass);
  void attackerEl.offsetWidth;
  attackerEl.classList.add(lungeClass);

  if (flashColor) {
    triggerFlash(flashColor);
  }

  // Ambil urutan frame dari folder assets/skills/<skillFolderName>/
  const frames = spriteCache[`skill_${skillFolderName}`] ||
                 [`assets/skills/${skillFolderName}/00.png`];

  let step = 0;
  fxImgEl.src = frames[0];
  fxImgEl.classList.remove("hidden");

  const skillTimer = setInterval(() => {
    step++;
    if (step < frames.length) {
      fxImgEl.src = frames[step];
    } else {
      clearInterval(skillTimer);
      fxImgEl.classList.add("hidden");
    }
  }, 110); // Putar frame efek skill ~9 FPS

  // Getarkan sprite target saat efek skill mengenai sasaran
  if (skillFolderName !== "debuff") {
    setTimeout(() => {
      targetEl.classList.remove("hit-anim");
      void targetEl.offsetWidth;
      targetEl.classList.add("hit-anim");
    }, 150);
  }
}

// --- 5. PEMILIHAN KARAKTER TIM ---
let previewCharId = "pikachu";
let selectedStarterIds = ["pikachu"];
const MAX_POINTS = 10;

function switchScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function goToStarter() {
  switchScreen("screen-starter");
  renderStarterGrid();
  updateDetailPanel(previewCharId);
  updatePartySlotsUI();
}

function updateDetailPanel(charId) {
  previewCharId = charId;
  const c = HERO_ROSTER.find(item => item.id === charId);
  if (!c) return;

  document.getElementById("detail-dex").textContent = c.dex;
  document.getElementById("detail-name").textContent = c.name;

  const badge = document.getElementById("detail-type");
  badge.textContent = c.type;
  badge.className = `type-badge type-${c.type}`;

  document.getElementById("detail-stat").innerHTML =
    `Ability: ${c.ability}<br>Cost: ${c.cost} Pts`;

  document.getElementById("detail-moves").innerHTML =
    c.moves.map(m => `<div>• ${m.name}</div>`).join("");

  document.getElementById("detail-sprite").src = getAnimatedSrc(charId);
}

function renderStarterGrid() {
  const grid = document.getElementById("starter-grid");
  grid.innerHTML = "";

  HERO_ROSTER.forEach(c => {
    const isSelected = selectedStarterIds.includes(c.id);
    const cell = document.createElement("div");
    cell.className = `grid-cell unlocked ${isSelected ? "selected" : ""}`;
    cell.onclick = () => toggleStarterCharacter(c.id);
    cell.innerHTML =
      `<span class="cost-num">${c.cost}</span> ` +
      `<img id="grid-img-${c.id}" src="${getAnimatedSrc(c.id)}" alt="${c.name}" class="grid-img" />`;
    grid.appendChild(cell);
  });

  const emptyCount = Math.max(0, 9 - HERO_ROSTER.length);
  for (let i = 0; i < emptyCount; i++) {
    const locked = document.createElement("div");
    locked.className = "grid-cell locked";
    locked.textContent = "?";
    grid.appendChild(locked);
  }
}

function getUsedPoints() {
  return selectedStarterIds.reduce((sum, id) => {
    const c = HERO_ROSTER.find(item => item.id === id);
    return sum + (c ? c.cost : 0);
  }, 0);
}

function toggleStarterCharacter(charId) {
  updateDetailPanel(charId);
  const idx = selectedStarterIds.indexOf(charId);

  if (idx !== -1) {
    selectedStarterIds.splice(idx, 1);
  } else {
    const charObj = HERO_ROSTER.find(c => c.id === charId);
    if (selectedStarterIds.length >= 3) {
      alert("Maksimal 3 Pokémon dalam 1 tim!");
      return;
    }
    if (getUsedPoints() + charObj.cost > MAX_POINTS) {
      alert("Poin tidak cukup! Maksimal 10 poin.");
      return;
    }
    selectedStarterIds.push(charId);
  }

  renderStarterGrid();
  updatePartySlotsUI();
}

function removePartySlot(slotIndex) {
  if (selectedStarterIds[slotIndex]) {
    selectedStarterIds.splice(slotIndex, 1);
    renderStarterGrid();
    updatePartySlotsUI();
  }
}

function updatePartySlotsUI() {
  for (let i = 0; i < 3; i++) {
    const slotEl = document.getElementById(`party-slot-${i}`);
    const charId = selectedStarterIds[i];
    if (charId) {
      slotEl.className = "party-slot filled";
      slotEl.innerHTML =
        `<img id="slot-img-${i}" src="${getAnimatedSrc(charId)}" class="slot-img" />`;
    } else {
      slotEl.className = "party-slot";
      slotEl.textContent = "?";
    }
  }
  document.getElementById("used-points").textContent = getUsedPoints();
  document.getElementById("btn-start-run").disabled = selectedStarterIds.length === 0;
}

// --- 6. PEMILIHAN MUSUH BEBAS ---
function buildEnemyCards(containerId, onSelectCallback) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  const randomCard = document.createElement("button");
  randomCard.className = "enemy-card";
  randomCard.onclick = () => onSelectCallback("random");
  randomCard.innerHTML =
    `<div style="font-size:2rem;height:48px;display:flex;align-items:center;">🎲</div>` +
    ` <span>Acak (Wave)</span>` +
    ` <small>Musuh Berganti Tiap Wave</small>`;
  container.appendChild(randomCard);

  ENEMY_ROSTER.forEach(en => {
    const card = document.createElement("button");
    card.className = "enemy-card";
    card.onclick = () => onSelectCallback(en.id);
    card.innerHTML =
      `<img src="${getAnimatedSrc(en.id)}" style="width:48px;height:48px;filter:${en.filterCss}" />` +
      ` <span>${en.name}</span>` +
      ` <small>${en.tag}</small>`;
    container.appendChild(card);
  });
}

function openEnemySelect() {
  buildEnemyCards("enemy-select-grid", (chosenEnemyId) => {
    selectedEnemyMode = chosenEnemyId;
    document.getElementById("enemy-select-modal").classList.add("hidden");
    startBattleRun();
  });
  document.getElementById("enemy-select-modal").classList.remove("hidden");
}

function closeEnemySelect() {
  document.getElementById("enemy-select-modal").classList.add("hidden");
}

function openEnemySelectInBattle() {
  if (isBusy) return;
  buildEnemyCards("battle-enemy-grid", (chosenEnemyId) => {
    selectedEnemyMode = chosenEnemyId;
    document.getElementById("battle-enemy-modal").classList.add("hidden");
    spawnEnemy();
  });
  document.getElementById("battle-enemy-modal").classList.remove("hidden");
}

function closeEnemySelectInBattle() {
  document.getElementById("battle-enemy-modal").classList.add("hidden");
}

// --- 7. SISTEM PERTARUNGAN ---
let party = [];
let activePartyIndex = 0;
let enemy = {};

function startBattleRun() {
  wave = 1;
  money = 1000;
  activePartyIndex = 0;

  party = selectedStarterIds.map(id => {
    const base = HERO_ROSTER.find(c => c.id === id);
    return {
      id: base.id,
      name: base.name,
      elem: base.type,
      lv: 5,
      hp: base.baseHp,
      maxHp: base.baseHp,
      atk: base.baseAtk,
      exp: 0,
      maxExp: 50,
      moves: JSON.parse(JSON.stringify(base.moves))
    };
  });

  switchScreen("screen-battle");
  loadActiveCharacterUI();
  spawnEnemy();
}

function getActiveMon() {
  return party[activePartyIndex];
}

function loadActiveCharacterUI() {
  const mon = getActiveMon();
  document.getElementById("player-sprite").src = getAnimatedSrc(mon.id);

  for (let i = 0; i < 3; i++) {
    const btn = document.getElementById(`move-btn-${i}`);
    btn.textContent = mon.moves[i] ? mon.moves[i].name : "-";
  }
  updateBattleHUD();
}

function spawnEnemy() {
  let template;

  if (selectedEnemyMode === "random") {
    if (wave % 5 === 0) {
      template = ENEMY_ROSTER.find(e => e.id === "boss_combee");
    } else {
      const normals = ENEMY_ROSTER.filter(e => e.id !== "boss_combee");
      template = normals[Math.floor(Math.random() * normals.length)];
    }
  } else {
    template = ENEMY_ROSTER.find(e => e.id === selectedEnemyMode) || ENEMY_ROSTER[0];
  }

  const enemyLv = 4 + wave;
  enemy = {
    id: template.id,
    name: template.name,
    elem: template.elem,
    filterCss: template.filterCss,
    enemyMove: template.enemyMove,
    lv: enemyLv,
    maxHp: template.baseHp + (wave * 4),
    hp: template.baseHp + (wave * 4),
    atk: template.baseAtk + Math.floor(wave * 1.5),
    defMod: 1.0
  };

  const eImg = document.getElementById("enemy-sprite");
  eImg.src = getAnimatedSrc(enemy.id);
  eImg.style.filter = enemy.filterCss;

  isBusy = false;
  backToMain();
  updateBattleHUD();
  setLog(`Wave ${wave}: ${enemy.name} muncul! Maju, ${getActiveMon().name}!`);
}

function updateBattleHUD() {
  const mon = getActiveMon();
  document.getElementById("wave-num").textContent = wave;
  document.getElementById("money-num").textContent = money;

  document.getElementById("player-name").textContent = mon.name;
  document.getElementById("player-lv").textContent = mon.lv;
  document.getElementById("player-hp-text").textContent = `${mon.hp}/${mon.maxHp}`;

  const pPct = Math.max(0, (mon.hp / mon.maxHp) * 100);
  const pBar = document.getElementById("player-hp-bar");
  pBar.style.width = `${pPct}%`;
  pBar.style.background = pPct > 50 ? "#38b000" : pPct > 20 ? "#ffb703" : "#d62828";

  const expPct = Math.min(100, (mon.exp / mon.maxExp) * 100);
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

function openPartyModal(isForced) {
  if (isBusy && !isForced) return;
  forcedSwitch = isForced;

  const list = document.getElementById("party-switch-list");
  list.innerHTML = "";

  party.forEach((mon, idx) => {
    const btn = document.createElement("button");
    const isCurrent = idx === activePartyIndex;
    const isFainted = mon.hp <= 0;

    btn.className = `switch-card ${isCurrent ? "active-mon" : ""}`;
    btn.disabled = isCurrent || isFainted;
    btn.onclick = () => switchActiveCharacter(idx);
    btn.innerHTML =
      `<img src="${getAnimatedSrc(mon.id)}" style="width:48px;height:48px;" />` +
      ` <span>${mon.name}</span>` +
      ` <small>Lv.${mon.lv} | HP: ${mon.hp}/${mon.maxHp}</small>` +
      ` <small>${isFainted ? "(Pingsan)" : isCurrent ? "(Aktif)" : "Pilih"}</small>`;
    list.appendChild(btn);
  });

  document.getElementById("btn-close-party").style.display = isForced ? "none" : "inline-block";
  document.getElementById("party-modal").classList.remove("hidden");
}

function closePartyModal() {
  if (forcedSwitch) return;
  document.getElementById("party-modal").classList.add("hidden");
}

function switchActiveCharacter(newIndex) {
  document.getElementById("party-modal").classList.add("hidden");
  activePartyIndex = newIndex;
  loadActiveCharacterUI();
  const mon = getActiveMon();
  setLog(`Ganti karakter! ${mon.name} masuk ke arena!`);

  if (!forcedSwitch) {
    isBusy = true;
    setTimeout(enemyTurn, 1000);
  } else {
    forcedSwitch = false;
    isBusy = false;
  }
}

function useMove(index) {
  if (isBusy) return;
  isBusy = true;
  backToMain();

  const mon = getActiveMon();
  const move = mon.moves[index];

  // Putar urutan gambar efek skill dari folder assets/skills/<skillFolder>/
  playFolderSkillAnimation(move.skillFolder, move.flash, true);

  if (move.type === "attack") {
    const mult = getTypeMultiplier(move.elem, enemy.elem);
    const baseDmg =
      Math.floor(((mon.atk * move.power) / 35) * enemy.defMod * mult) +
      Math.floor(Math.random() * 4);
    enemy.hp = Math.max(0, enemy.hp - baseDmg);

    let effText = "";
    if (mult > 1.0) effText = " Super efektif!";
    else if (mult < 1.0) effText = " Kurang efektif...";

    setLog(`${mon.name} menggunakan ${move.name}! (-${baseDmg} HP)${effText}`);
  } else {
    enemy.defMod += 0.25;
    setLog(`${mon.name} menggunakan ${move.name}! Pertahanan ${enemy.name} turun!`);
  }

  updateBattleHUD();

  setTimeout(() => {
    if (enemy.hp <= 0) {
      handleEnemyDefeated();
    } else {
      enemyTurn();
    }
  }, 1050);
}

function enemyTurn() {
  const mon = getActiveMon();
  const eMove = enemy.enemyMove || {
    name: "Serangan Liar",
    skillFolder: "slash",
    flash: "rgba(255,255,255,0.4)"
  };

  // Putar urutan gambar efek skill musuh pada pemain
  playFolderSkillAnimation(eMove.skillFolder, eMove.flash, false);

  const dmg = Math.max(
    2,
    enemy.atk - Math.floor(mon.lv * 0.5) + Math.floor(Math.random() * 3)
  );
  mon.hp = Math.max(0, mon.hp - dmg);
  setLog(`${enemy.name} memakai ${eMove.name}! ${mon.name} terkena ${dmg} damage!`);
  updateBattleHUD();

  setTimeout(() => {
    if (mon.hp <= 0) {
      const hasAlive = party.some(p => p.hp > 0);
      if (hasAlive) {
        setLog(`${mon.name} pingsan! Pilih karakter lain dari tim!`);
        setTimeout(() => openPartyModal(true), 1000);
      } else {
        setLog("Semua karakter pingsan! Game Over...");
        setTimeout(() => switchScreen("screen-title"), 1800);
      }
    } else {
      isBusy = false;
      setLog(`Apa yang akan ${mon.name} lakukan?`);
    }
  }, 1050);
}

function handleEnemyDefeated() {
  const mon = getActiveMon();
  const gainedExp = 25 + (wave * 8);
  const gainedMoney = 150 + (wave * 50);
  mon.exp += gainedExp;
  money += gainedMoney;

  let msg = `${enemy.name} kalah! +${gainedExp} EXP & +₽${gainedMoney}.`;

  if (mon.exp >= mon.maxExp) {
    mon.exp -= mon.maxExp;
    mon.lv += 1;
    mon.maxHp += 6;
    mon.hp = Math.min(mon.maxHp, mon.hp + 10);
    mon.atk += 3;
    mon.maxExp = Math.floor(mon.maxExp * 1.25);
    msg += ` ${mon.name} naik ke Lv. ${mon.lv}!`;
  }

  setLog(msg);
  updateBattleHUD();

  setTimeout(() => {
    document.getElementById("reward-modal").classList.remove("hidden");
  }, 1100);
}

function pickReward(type) {
  document.getElementById("reward-modal").classList.add("hidden");
  const mon = getActiveMon();

  if (type === "potion") {
    party.forEach(p => {
      if (p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + 20);
    });
  } else if (type === "rarecandy") {
    mon.lv += 1;
    mon.maxHp += 6;
    mon.hp = mon.maxHp;
    mon.atk += 3;
  } else if (type === "protein") {
    mon.atk += 2;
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

window.addEventListener('DOMContentLoaded', applyArenaBackground);

window.addEventListener('DOMContentLoaded', applyArenaBackground);
