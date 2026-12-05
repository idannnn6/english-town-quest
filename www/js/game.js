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
      hintEl.classList.add('hidden');
    }

    this.renderTaskDots();
    this.renderTaskItems(task);
    this.renderTaskActionBar(task);
    this.speakEnglish(task.speakText || task.prompt);
  }

  renderTaskDots() {
    const dotsEl = document.getElementById('task-dots');
    if (!dotsEl || !this.currentLevel) return;
    dotsEl.innerHTML = '';
    this.currentLevel.tasks.forEach((_, idx) => {
      const dot = document.createElement('div');
      dot.className = 'task-dot';
      if (idx < this.currentTaskIndex) dot.classList.add('done');
      else if (idx === this.currentTaskIndex) dot.classList.add('current');
      dotsEl.appendChild(dot);
    });
  }

  renderTaskItems(task) {
    const itemsContainer = document.getElementById('scene-items');
    if (!itemsContainer) return;
    itemsContainer.innerHTML = '';

    const poolIds = task.itemPool || this.currentLevel.items.map((i) => i.id);
    const itemsToShow = this.currentLevel.items.filter((i) => poolIds.includes(i.id));

    itemsToShow.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'draggable-item';
      card.dataset.itemId = item.id;
      card.innerHTML = `
        <div class="item-emoji">${item.emoji}</div>
        <div class="item-label">${item.label}</div>
      `;

      card.addEventListener('pointerdown', (e) => this.onItemPointerDown(e, item, card));
      card.addEventListener('click', () => {
        this.unlockAudio();
        this.playSfx('pop');
        this.speakEnglish(item.label);
      });

      itemsContainer.appendChild(card);
    });
  }

  renderTaskActionBar(task) {
    const bar = document.getElementById('stage-action-bar');
    if (!bar) return;
    bar.innerHTML = '';

    if (task.type === 'multi-collect') {
      const clearBtn = document.createElement('button');
      clearBtn.className = 'pill-btn white-btn';
      clearBtn.textContent = '↺ Clear';
      clearBtn.addEventListener('click', () => {
        this.playSfx('pop');
        this.taskStepState.collectedItems = [];
        const targetZone = document.getElementById(`zone-contents-${task.targetZone}`);
        if (targetZone) targetZone.innerHTML = '';
        this.showFeedback('Tray cleared! Try again.', 'retry');
      });

      const checkBtn = document.createElement('button');
      checkBtn.className = 'pill-btn green-btn';
      checkBtn.textContent = '✓ Check Order';
      checkBtn.addEventListener('click', () => this.evaluateMultiCollect(task));

      bar.appendChild(clearBtn);
      bar.appendChild(checkBtn);
    }
  }

  /* ---------------- DRAG & DROP (POINTER EVENTS) ---------------- */
  onItemPointerDown(e, item, sourceCard) {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    this.unlockAudio();
    this.playSfx('pickup');
    this.speakEnglish(item.label);

    const rect = sourceCard.getBoundingClientRect();
    const clone = sourceCard.cloneNode(true);
    clone.classList.add('dragging-clone');
    clone.style.width = `${rect.width}px`;
    clone.style.left = `${e.clientX - rect.width / 2}px`;
    clone.style.top = `${e.clientY - rect.height / 2}px`;
    document.body.appendChild(clone);

    this.dragInfo = {
      item,
      sourceCard,
      clone,
      width: rect.width,
      height: rect.height,
      lastZone: null
    };
  }

  onDocumentPointerMove(e) {
    if (!this.dragInfo) return;
    const { clone, width, height } = this.dragInfo;
    clone.style.left = `${e.clientX - width / 2}px`;
    clone.style.top = `${e.clientY - height / 2}px`;

    const hitZone = this.findDropZoneAtPoint(e.clientX, e.clientY);
    document.querySelectorAll('.drop-zone.drag-over').forEach((z) => {
      if (z !== hitZone) z.classList.remove('drag-over');
    });
    if (hitZone) {
      hitZone.classList.add('drag-over');
    }
    this.dragInfo.lastZone = hitZone;
  }

  onDocumentPointerUp(e) {
    if (!this.dragInfo) return;
    const { item, clone } = this.dragInfo;
    const targetZoneEl = this.findDropZoneAtPoint(e.clientX, e.clientY);

    document.querySelectorAll('.drop-zone.drag-over').forEach((z) => z.classList.remove('drag-over'));
    if (clone && clone.parentNode) {
      clone.parentNode.removeChild(clone);
    }
    this.dragInfo = null;

    if (targetZoneEl) {
      const zoneId = targetZoneEl.dataset.zoneId;
      this.handleItemDroppedInZone(item, zoneId);
    }
  }

  findDropZoneAtPoint(x, y) {
    const zones = Array.from(document.querySelectorAll('.drop-zone'));
    for (const z of zones) {
      const r = z.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        return z;
      }
    }
    return null;
  }

  /* ---------------- TASK EVALUATION ---------------- */
  handleItemDroppedInZone(item, zoneId) {
    const task = this.getCurrentTask();
    if (!task) return;

    if (task.type === 'place-item') {
      const isCorrect = item.id === task.requiredItem && zoneId === task.targetZone;
      if (isCorrect) {
        this.appendEmojiToZone(zoneId, item.emoji);
        this.onTaskSuccess(item, task.successMessage || `Great job! ${item.label}!`);
      } else {
        this.onTaskMistake(task.retryMessage || 'Oops! Check the clue and try another spot or item.');
      }
      return;
    }

    if (task.type === 'multi-collect') {
      if (zoneId !== task.targetZone) {
        this.onTaskMistake(`Drag the items onto the ${this.getZoneLabel(task.targetZone)}!`);
        return;
      }
      this.taskStepState.collectedItems.push(item.id);
      this.appendEmojiToZone(zoneId, item.emoji);
      this.playSfx('pop');
      this.showFeedback(`Added ${item.label} (${this.taskStepState.collectedItems.length}/${task.requiredItems.length})`, 'success');
      return;
    }

    if (task.type === 'multi-place') {
      const expectedZone = task.assignments[item.id];
      if (!expectedZone) {
        this.onTaskMistake(`${item.label} doesn't belong in this step. Try another item!`);
        return;
      }
      if (zoneId !== expectedZone) {
        this.onTaskMistake(`Not quite! Where does ${item.label} go?`);
        return;
      }
      if (this.taskStepState.placedMap[item.id]) {
        this.showFeedback(`${item.label} is already placed!`, 'success');
        return;
      }
      this.taskStepState.placedMap[item.id] = zoneId;
      this.appendEmojiToZone(zoneId, item.emoji);
      this.unlockWord(item.id);
      this.playSfx('pop');

      const totalNeeded = Object.keys(task.assignments).length;
      const doneCount = Object.keys(this.taskStepState.placedMap).length;
      if (doneCount >= totalNeeded) {
        this.onTaskSuccess(item, task.successMessage || 'Awesome! Everything is in the right place!');
      } else {
        this.showFeedback(`Nice! ${doneCount}/${totalNeeded} placed!`, 'success');
      }
    }
  }

  evaluateMultiCollect(task) {
    const collected = [...this.taskStepState.collectedItems].sort();
    const required = [...task.requiredItems].sort();

    const matches =
      collected.length === required.length &&
      collected.every((val, idx) => val === required[idx]);

    if (matches) {
      const firstReqItem = this.currentLevel.items.find((i) => i.id === task.requiredItems[0]);
      task.requiredItems.forEach((id) => this.unlockWord(id));
      this.onTaskSuccess(firstReqItem, task.successMessage || 'Spot on! You got every item!');
    } else {
      this.taskStepState.collectedItems = [];
      const targetZone = document.getElementById(`zone-contents-${task.targetZone}`);
      if (targetZone) targetZone.innerHTML = '';
      this.onTaskMistake(task.retryMessage || 'Not quite the right items. Let’s clear and try again!');
    }
  }

  appendEmojiToZone(zoneId, emoji) {
    const container = document.getElementById(`zone-contents-${zoneId}`);
    if (!container) return;
    const span = document.createElement('span');
    span.textContent = emoji;
    container.appendChild(span);
  }

  getZoneLabel(zoneId) {
    const z = (this.currentLevel.zones || []).find((zn) => zn.id === zoneId);
    return z ? z.label : 'target area';
  }

  onTaskSuccess(item, message) {
    this.playSfx('success');
    if (item) this.unlockWord(item.id);
    if (this.currentLevel.characters && this.currentLevel.characters[0]) {
      this.setCharacterMood(this.currentLevel.characters[0].id, 'happy', '⭐');
    }
    this.showFeedback(`🌟 ${message}`, 'success');
    this.speakEnglish(message);

    setTimeout(() => {
      this.loadTask(this.currentTaskIndex + 1);
    }, 1350);
  }

  onTaskMistake(message) {
    this.mistakesInLevel += 1;
    this.playSfx('retry');
    if (this.currentLevel.characters && this.currentLevel.characters[0]) {
      this.setCharacterMood(this.currentLevel.characters[0].id, 'confused', '❓');
    }
    this.showFeedback(`💡 ${message}`, 'retry');
  }

  unlockWord(wordId) {
    if (!wordId) return;
    const existsInDict = GAME_DATA.allWords.some((w) => w.id === wordId);
    if (existsInDict && !this.state.unlockedWords.includes(wordId)) {
      this.state.unlockedWords.push(wordId);
      this.saveState();
    }
  }

  showHint() {
    const task = this.getCurrentTask();
    if (!task) return;
    this.unlockAudio();
    this.playSfx('pop');
    this.hintsUsedInLevel += 1;

    const hintEl = document.getElementById('task-hint-text');
    if (hintEl) {
      hintEl.textContent = `Hint: ${task.hint || 'Listen to the clue and drag the matching item!'}`;
      hintEl.classList.remove('hidden');
    }

    document.querySelectorAll('.highlight-hint').forEach((el) => el.classList.remove('highlight-hint'));

    const highlightItemIds = [];
    const highlightZoneIds = [];

    if (task.type === 'place-item') {
      if (task.requiredItem) highlightItemIds.push(task.requiredItem);
      if (task.targetZone) highlightZoneIds.push(task.targetZone);
    } else if (task.type === 'multi-collect') {
      (task.requiredItems || []).forEach((id) => highlightItemIds.push(id));
      if (task.targetZone) highlightZoneIds.push(task.targetZone);
    } else if (task.type === 'multi-place' && task.assignments) {
      Object.entries(task.assignments).forEach(([itemId, zoneId]) => {
        if (!this.taskStepState.placedMap[itemId]) {
          highlightItemIds.push(itemId);
          highlightZoneIds.push(zoneId);
        }
      });
    }

    highlightItemIds.forEach((id) => {
      const card = document.querySelector(`.draggable-item[data-item-id="${id}"]`);
      if (card) card.classList.add('highlight-hint');
    });

    highlightZoneIds.forEach((zId) => {
      const zone = document.querySelector(`.drop-zone[data-zone-id="${zId}"]`);
      if (zone) zone.classList.add('highlight-hint');
    });

    if (task.hint) this.speakEnglish(task.hint);
  }

  showFeedback(text, kind = 'success') {
    const banner = document.getElementById('feedback-banner');
    if (!banner) return;
    banner.textContent = text;
    banner.className = `feedback-banner ${kind}`;
    banner.classList.remove('hidden');

    clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(() => {
      banner.classList.add('hidden');
    }, 1800);
  }

  /* ---------------- LEVEL COMPLETION & STARS ---------------- */
  completeLevel() {
    const lvl = this.currentLevel;
    if (!lvl) return;

    this.playSfx('win');

    (lvl.unlockWordsOnComplete || []).forEach((wId) => this.unlockWord(wId));

    let earnedStars = 3;
    if (this.hintsUsedInLevel >= 3 || this.mistakesInLevel >= 4) {
      earnedStars = 1;
    } else if (this.hintsUsedInLevel >= 1 || this.mistakesInLevel >= 2) {
      earnedStars = 2;
    }

    const prevStars = this.state.levelStars[lvl.id] || 0;
    if (earnedStars > prevStars) {
      this.state.levelStars[lvl.id] = earnedStars;
    }

    const nextLevelId = lvl.id + 1;
    const hasNext = GAME_DATA.levels.some((l) => l.id === nextLevelId);
    if (hasNext && !this.state.unlockedLevels.includes(nextLevelId)) {
      this.state.unlockedLevels.push(nextLevelId);
    }

    this.saveState();

    const modal = document.getElementById('modal-celebration');
    const titleEl = document.getElementById('celeb-title');
    const subEl = document.getElementById('celeb-subtitle');
    const starsRow = document.getElementById('celeb-stars');
    const wordsPreview = document.getElementById('celeb-words-preview');
    const nextBtn = document.getElementById('btn-next-level');

    if (titleEl) titleEl.textContent = `${lvl.title} Complete!`;
    if (subEl) subEl.textContent = `Fantastic English skills in ${lvl.topic}!`;
    if (starsRow) {
      starsRow.textContent = '⭐'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars);
    }

    if (wordsPreview) {
      wordsPreview.innerHTML = '';
      const lvlWords = GAME_DATA.allWords.filter((w) => w.level === lvl.id);
      lvlWords.forEach((w) => {
        const chip = document.createElement('div');
        chip.className = 'word-chip';
        chip.textContent = `${w.emoji} ${w.word}`;
        wordsPreview.appendChild(chip);
      });
    }

    if (nextBtn) {
      if (hasNext) {
        nextBtn.classList.remove('hidden');
        nextBtn.textContent = `Next: Level ${nextLevelId} ▶`;
        nextBtn.onclick = () => {
          modal.classList.add('hidden');
          this.startLevel(nextLevelId);
        };
      } else {
        nextBtn.classList.add('hidden');
      }
    }

    if (modal) modal.classList.remove('hidden');
  }

  /* ---------------- WORDBOOK MODAL ---------------- */
  openWordbook() {
    this.unlockAudio();
    this.playSfx('pop');
    const grid = document.getElementById('wordbook-grid');
    const modal = document.getElementById('modal-wordbook');
    if (!grid || !modal) return;

    grid.innerHTML = '';
    GAME_DATA.allWords.forEach((entry) => {
      const unlocked = this.state.unlockedWords.includes(entry.id);
      const card = document.createElement('div');
      card.className = `wb-card ${unlocked ? '' : 'locked-word'}`;
      card.innerHTML = `
        <div class="wb-emoji">${unlocked ? entry.emoji : '🔒'}</div>
        <div class="wb-word">${unlocked ? entry.word : '???'}</div>
        <div class="wb-cat">${entry.category}</div>
      `;
      if (unlocked) {
        card.addEventListener('click', () => {
          this.playSfx('pop');
          this.speakEnglish(entry.word);
        });
      }
      grid.appendChild(card);
    });

    modal.classList.remove('hidden');
  }

  /* ---------------- GLOBAL EVENT BINDINGS ---------------- */
  bindGlobalEvents() {
    document.addEventListener('pointermove', (e) => this.onDocumentPointerMove(e));
    document.addEventListener('pointerup', (e) => this.onDocumentPointerUp(e));
    document.addEventListener('pointercancel', (e) => this.onDocumentPointerUp(e));

    const btnPlay = document.getElementById('btn-play-town');
    if (btnPlay) {
      btnPlay.addEventListener('click', () => {
        this.unlockAudio();
        this.playSfx('success');
        this.renderMap();
        this.showScreen('map');
      });
    }

    const btnBackHome = document.getElementById('btn-back-home');
    if (btnBackHome) {
      btnBackHome.addEventListener('click', () => {
        this.playSfx('pop');
        this.renderHome();
        this.showScreen('home');
      });
    }

    const btnBackMap = document.getElementById('btn-back-map');
    if (btnBackMap) {
      btnBackMap.addEventListener('click', () => {
        this.playSfx('pop');
        this.renderMap();
        this.showScreen('map');
      });
    }

    ['btn-mute-home', 'btn-mute-map', 'btn-mute-game'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => this.toggleMute());
    });

    ['btn-wordbook-home', 'btn-wordbook-map'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => this.openWordbook());
    });

    const btnCloseWb = document.getElementById('btn-close-wordbook');
    if (btnCloseWb) {
      btnCloseWb.addEventListener('click', () => {
        document.getElementById('modal-wordbook').classList.add('hidden');
      });
    }

    const btnSpeak = document.getElementById('btn-speak-task');
    if (btnSpeak) {
      btnSpeak.addEventListener('click', () => {
        const task = this.getCurrentTask();
        if (task) {
          this.unlockAudio();
          this.playSfx('pop');
          this.speakEnglish(task.speakText || task.prompt);
        }
      });
    }

    const btnHint = document.getElementById('btn-hint');
    if (btnHint) {
      btnHint.addEventListener('click', () => this.showHint());
    }

    const btnCelebMap = document.getElementById('btn-celeb-map');
    if (btnCelebMap) {
      btnCelebMap.addEventListener('click', () => {
        document.getElementById('modal-celebration').classList.add('hidden');
        this.renderMap();
        this.showScreen('map');
      });
    }

    const btnReset = document.getElementById('btn-reset-progress');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.playSfx('pop');
        document.getElementById('modal-reset').classList.remove('hidden');
      });
    }

    const btnCancelReset = document.getElementById('btn-cancel-reset');
    if (btnCancelReset) {
      btnCancelReset.addEventListener('click', () => {
        document.getElementById('modal-reset').classList.add('hidden');
      });
    }

    const btnConfirmReset = document.getElementById('btn-confirm-reset');
    if (btnConfirmReset) {
      btnConfirmReset.addEventListener('click', () => {
        document.getElementById('modal-reset').classList.add('hidden');
        this.resetProgress();
      });
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.gameApp = new EnglishTownGame();
});
