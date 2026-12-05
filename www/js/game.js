/* ==========================================================================
   English Town Quest - Main Game Engine (Toca-Style Interactive World)
   ========================================================================== */

class EnglishTownGame {
  constructor() {
    this.storageKey = 'englishTownQuestSave_v1';
    this.state = this.loadState();

    this.currentLevel = null;
    this.currentTaskIndex = 0;
    this.taskStepState = {};
    this.hintsUsedInLevel = 0;
    this.mistakesInLevel = 0;

    // Drag state
    this.dragInfo = null;
    this.feedbackTimer = null;

    this.initAudio();
    this.bindGlobalEvents();
    this.renderHome();
    this.updateMuteButtons();
    this.fitViewport();
    window.addEventListener('resize', () => this.fitViewport());
  }

  fitViewport() {
    const baseWidth = 844;
    const baseHeight = 390;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / baseWidth, vh / baseHeight);

    document.documentElement.style.setProperty('--ui-scale', scale.toFixed(4));
    document.documentElement.style.setProperty('--ui-width', `${(vw / scale).toFixed(1)}px`);
    document.documentElement.style.setProperty('--ui-height', `${(vh / scale).toFixed(1)}px`);
  }

  /* ---------------- SAVE & LOAD STATE ---------------- */
  getDefaultState() {
    return {
      selectedCharacter: 'maya',
      unlockedLevels: [1],
      levelStars: {}, // { 1: 3, 2: 0 ... }
      unlockedWords: [],
      muted: false,
      totalStars: 0
    };
  }

  loadState() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return this.getDefaultState();
      const parsed = JSON.parse(raw);
      return { ...this.getDefaultState(), ...parsed };
    } catch (e) {
      return this.getDefaultState();
    }
  }

  saveState() {
    let stars = 0;
    Object.values(this.state.levelStars).forEach((s) => {
      stars += Number(s) || 0;
    });
    this.state.totalStars = stars;
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  resetProgress() {
    this.state = this.getDefaultState();
    this.saveState();
    this.renderHome();
    this.renderMap();
  }

  /* ---------------- AUDIO (Web Audio API + SpeechSynthesis) ---------------- */
  initAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.audioCtx = AudioCtx ? new AudioCtx() : null;
  }

  unlockAudio() {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
  }

  playTone(freq, duration = 0.16, type = 'sine', delay = 0, gainVal = 0.12) {
    if (this.state.muted || !this.audioCtx) return;
    this.unlockAudio();

    const now = this.audioCtx.currentTime + delay;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSfx(kind) {
    if (this.state.muted) return;
    switch (kind) {
      case 'pop':
        this.playTone(520, 0.08, 'sine', 0, 0.1);
        break;
      case 'pickup':
        this.playTone(440, 0.09, 'triangle', 0, 0.1);
        this.playTone(587, 0.09, 'triangle', 0.06, 0.1);
        break;
      case 'success':
        this.playTone(523.25, 0.14, 'triangle', 0, 0.14);
        this.playTone(659.25, 0.14, 'triangle', 0.11, 0.14);
        this.playTone(783.99, 0.25, 'triangle', 0.22, 0.16);
        break;
      case 'retry':
        this.playTone(260, 0.16, 'sawtooth', 0, 0.09);
        this.playTone(210, 0.2, 'sawtooth', 0.14, 0.09);
        break;
      case 'win':
        [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
          this.playTone(n, 0.2, 'triangle', idx * 0.12, 0.15);
        });
        break;
      default:
        break;
    }
  }

  speakEnglish(text) {
    if (this.state.muted || !text) return;
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.92;
      utter.pitch = 1.08;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      // Speech synthesis fallback silently ignored
    }
  }

  toggleMute() {
    this.state.muted = !this.state.muted;
    if (this.state.muted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.saveState();
    this.updateMuteButtons();
  }

  updateMuteButtons() {
    const icon = this.state.muted ? '🔇' : '🔊';
    ['btn-mute-home', 'btn-mute-map', 'btn-mute-game'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = icon;
    });
  }

  /* ---------------- SCREEN NAVIGATION ---------------- */
  showScreen(screenName) {
    document.querySelectorAll('.screen').forEach((sec) => {
      sec.classList.remove('active');
    });
    const target = document.getElementById(`screen-${screenName}`);
    if (target) target.classList.add('active');
    this.fitViewport();
  }

  getSelectedCharacterObj() {
    return GAME_DATA.characters.find((c) => c.id === this.state.selectedCharacter) || GAME_DATA.characters[0];
  }

  /* ---------------- HOME SCREEN ---------------- */
  renderHome() {
    const cardsContainer = document.getElementById('character-cards');
    if (!cardsContainer) return;
    cardsContainer.innerHTML = '';

    GAME_DATA.characters.forEach((char) => {
      const isSelected = char.id === this.state.selectedCharacter;
      const card = document.createElement('div');
      card.className = `char-card ${isSelected ? 'selected' : ''}`;
      card.dataset.charId = char.id;
      card.innerHTML = `
        <div class="char-avatar-box">${renderCharacterSVG(char.id, 'happy')}</div>
        <div class="char-card-name">${char.name}</div>
        <div class="char-card-trait">${char.trait}</div>
      `;
      card.addEventListener('click', () => {
        this.unlockAudio();
        this.playSfx('pop');
        this.state.selectedCharacter = char.id;
        this.saveState();
        this.renderHome();
        this.speakEnglish(`Hi! I am ${char.name}!`);
      });
      cardsContainer.appendChild(card);
    });

    const starsEl = document.getElementById('home-total-stars');
    const wordsEl = document.getElementById('home-words-count');
    if (starsEl) starsEl.textContent = `⭐ ${this.state.totalStars} / 15`;
    if (wordsEl) wordsEl.textContent = `📖 ${this.state.unlockedWords.length} / ${GAME_DATA.allWords.length} Words`;
  }

  /* ---------------- CITY MAP SCREEN ---------------- */
  renderMap() {
    const char = this.getSelectedCharacterObj();
    const avatarEl = document.getElementById('map-player-avatar');
    const nameEl = document.getElementById('map-player-name');
    const starsEl = document.getElementById('map-total-stars');

    if (avatarEl) avatarEl.innerHTML = renderCharacterSVG(char.id, 'happy');
    if (nameEl) nameEl.textContent = char.name;
    if (starsEl) starsEl.textContent = `⭐ ${this.state.totalStars} / 15`;

    const buildingsContainer = document.getElementById('map-buildings');
    if (!buildingsContainer) return;
    buildingsContainer.innerHTML = '';

    GAME_DATA.levels.forEach((lvl) => {
      const unlocked = this.state.unlockedLevels.includes(lvl.id);
      const earned = this.state.levelStars[lvl.id] || 0;
      const starIcons = '⭐'.repeat(earned) + '☆'.repeat(Math.max(0, 3 - earned));

      const node = document.createElement('div');
      node.className = `building-node ${unlocked ? '' : 'locked'}`;
      node.innerHTML = `
        <div class="building-level-tag">${unlocked ? `LEVEL ${lvl.id}` : '🔒 LOCKED'}</div>
        <div class="building-icon">${lvl.icon}</div>
        <div class="building-title">${lvl.title}</div>
        <div class="building-topic">${lvl.topic}</div>
        <div class="building-stars">${starIcons}</div>
      `;

      node.addEventListener('click', () => {
        this.unlockAudio();
        if (!unlocked) {
          this.playSfx('retry');
          this.speakEnglish('Complete the previous building first!');
          return;
        }
        this.playSfx('pop');
        this.startLevel(lvl.id);
      });

      buildingsContainer.appendChild(node);
    });
  }

  /* ---------------- GAMEPLAY ENGINE ---------------- */
  startLevel(levelId) {
    const lvl = GAME_DATA.levels.find((l) => l.id === levelId);
    if (!lvl) return;

    this.currentLevel = lvl;
    this.currentTaskIndex = 0;
    this.taskStepState = {};
    this.hintsUsedInLevel = 0;
    this.mistakesInLevel = 0;

    const badgeEl = document.getElementById('game-level-badge');
    if (badgeEl) badgeEl.textContent = `Level ${lvl.id}: ${lvl.title}`;

    this.showScreen('game');
    this.renderSceneBase();
    this.loadTask(0);
  }

  renderSceneBase() {
    const lvl = this.currentLevel;
    if (!lvl) return;

    const bgEl = document.getElementById('scene-background');
    if (bgEl) bgEl.innerHTML = renderSceneBackgroundSVG(lvl.theme);

    const zonesEl = document.getElementById('scene-zones');
    if (zonesEl) {
      zonesEl.innerHTML = '';
      (lvl.zones || []).forEach((z) => {
        const zoneDiv = document.createElement('div');
        zoneDiv.className = 'drop-zone';
        zoneDiv.dataset.zoneId = z.id;
        zoneDiv.style.left = z.x;
        zoneDiv.style.top = z.y;
        zoneDiv.style.width = z.w;
        zoneDiv.style.height = z.h;
        zoneDiv.innerHTML = `
          <div class="zone-label">${z.label}</div>
          <div class="zone-contents" id="zone-contents-${z.id}"></div>
        `;
        zonesEl.appendChild(zoneDiv);
      });
    }

    const charsEl = document.getElementById('stage-characters');
    if (charsEl) {
      charsEl.innerHTML = '';
      const selectedChar = this.getSelectedCharacterObj();

      (lvl.characters || []).forEach((c) => {
        const charIdToRender = c.id === 'player' ? selectedChar.id : c.id;
        const displayName = c.id === 'player' ? selectedChar.name : c.name;

        const wrap = document.createElement('div');
        wrap.className = 'stage-char-wrapper';
        wrap.dataset.charSlotId = c.id;
        wrap.style.left = c.x;
        wrap.style.top = c.y;
        wrap.innerHTML = `
          <div class="char-emotion-badge hidden" id="emotion-${c.id}">😊</div>
          <div class="stage-char-body" id="char-body-${c.id}">${renderCharacterSVG(charIdToRender, 'happy')}</div>
          <div class="stage-char-tag">${displayName}</div>
        `;

        wrap.addEventListener('click', () => {
          this.unlockAudio();
          this.playSfx('pop');
          this.setCharacterMood(c.id, 'happy', '💬');
          if (c.greeting) this.speakEnglish(c.greeting);
        });

        charsEl.appendChild(wrap);
      });
    }
  }

  setCharacterMood(slotId, mood, badgeEmoji = '😊') {
    const wrap = document.querySelector(`.stage-char-wrapper[data-char-slot-id="${slotId}"]`);
    const badge = document.getElementById(`emotion-${slotId}`);
    if (!wrap) return;

    wrap.classList.remove('happy', 'confused');
    void wrap.offsetWidth;
    if (mood === 'happy') wrap.classList.add('happy');
    if (mood === 'confused') wrap.classList.add('confused');

    if (badge) {
      badge.textContent = badgeEmoji;
      badge.classList.remove('hidden');
      clearTimeout(badge._hideTimer);
      badge._hideTimer = setTimeout(() => {
        badge.classList.add('hidden');
      }, 1600);
    }
  }

  getCurrentTask() {
    if (!this.currentLevel) return null;
    return this.currentLevel.tasks[this.currentTaskIndex] || null;
  }

  loadTask(index) {
    this.currentTaskIndex = index;
    this.taskStepState = {
      collectedItems: [],
      placedMap: {}
    };

    const task = this.getCurrentTask();
    if (!task) {
      this.completeLevel();
      return;
    }

    document.querySelectorAll('.zone-contents').forEach((zc) => {
      zc.innerHTML = '';
    });
    document.querySelectorAll('.highlight-hint').forEach((el) => {
      el.classList.remove('highlight-hint');
    });

    const stepInd = document.getElementById('task-step-indicator');
    const promptEl = document.getElementById('task-prompt-text');
    const hintEl = document.getElementById('task-hint-text');

    if (stepInd) stepInd.textContent = `TASK ${this.currentTaskIndex + 1} OF ${this.currentLevel.tasks.length}`;
    if (promptEl) promptEl.textContent = task.prompt;
    if (hintEl) {
      hintEl.textContent = '';
      hintEl.classList
