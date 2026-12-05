// Main Game Engine - English Town Quest (5th Grade)
class EnglishTownGame {
  constructor() {
    this.state = this.loadState();
    this.currentLevel = null;
    this.currentTaskIndex = 0;
    this.zoneContents = {};
    this.hintShown = false;

    this.initElements();
    this.bindEvents();
    this.renderHome();
    this.updateMuteButtons();
  }

  loadState() {
    const defaultState = {
      selectedChar: 'char1',
      unlockedLevel: 1,
      levelStars: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      unlockedWords: []
    };
    try {
      const saved = JSON.parse(localStorage.getItem('etq_save_v1'));
      return saved ? { ...defaultState, ...saved } : defaultState;
    } catch {
      return defaultState;
    }
  }

  saveState() {
    localStorage.setItem('etq_save_v1', JSON.stringify(this.state));
  }

  initElements() {
    this.screens = {
      home: document.getElementById('screen-home'),
      map: document.getElementById('screen-map'),
      game: document.getElementById('screen-game')
    };

    this.charCardsContainer = document.getElementById('character-cards');
    this.homeStarsEl = document.getElementById('home-stars');
    this.homeLevelsEl = document.getElementById('home-levels');
    this.homeStickersEl = document.getElementById('home-stickers');
    this.wordCountHomeEl = document.getElementById('word-count-home');

    this.mapBuildingsEl = document.getElementById('map-buildings');
    this.mapStarsEl = document.getElementById('map-stars');
    this.mapAvatarEl = document.getElementById('map-player-avatar');
    this.mapPlayerNameEl = document.getElementById('map-player-name');

    this.gameLevelTitleEl = document.getElementById('game-level-title');
    this.taskCurrentNumEl = document.getElementById('task-current-num');
    this.taskTotalNumEl = document.getElementById('task-total-num');
    this.taskPromptTextEl = document.getElementById('task-prompt-text');
    this.taskHintTextEl = document.getElementById('task-hint-text');
    this.taskDotsEl = document.getElementById('task-progress-dots');
    this.sceneBgEl = document.getElementById('scene-background');
    this.sceneZonesEl = document.getElementById('scene-zones');
    this.stageCharsEl = document.getElementById('stage-characters');
    this.sceneItemsEl = document.getElementById('scene-items');
    this.stageActionBarEl = document.getElementById('stage-action-bar');
    this.feedbackBannerEl = document.getElementById('feedback-banner');

    this.modalComplete = document.getElementById('modal-level-complete');
    this.modalWordbook = document.getElementById('modal-wordbook');
  }

  bindEvents() {
    document.getElementById('btn-play-town').addEventListener('click', () => {
      window.soundFX.playPop();
      this.showScreen('map');
      this.renderMap();
    });

    document.getElementById('btn-back-home').addEventListener('click', () => {
      window.soundFX.playPop();
      this.showScreen('home');
      this.renderHome();
    });

    document.getElementById('btn-exit-level').addEventListener('click', () => {
      window.soundFX.playPop();
      this.showScreen('map');
      this.renderMap();
    });

    ['btn-mute-home', 'btn-mute-map', 'btn-mute-game'].forEach(id => {
      document.getElementById(id).addEventListener('click', () => {
        window.soundFX.toggleMute();
        this.updateMuteButtons();
      });
    });

    ['btn-wordbook-home', 'btn-wordbook-map'].forEach(id => {
      document.getElementById(id).addEventListener('click', () => {
        window.soundFX.playPop();
        this.openWordBook();
      });
    });

    document.getElementById('btn-close-wordbook').addEventListener('click', () => {
      window.soundFX.playPop();
      this.modalWordbook.classList.add('hidden');
    });

    document.getElementById('btn-speak-task').addEventListener('click', () => {
      const task = this.getCurrentTask();
      if (task) window.soundFX.speak(task.prompt);
    });

    document.getElementById('btn-hint').addEventListener('click', () => {
      window.soundFX.playPop();
      this.showHint();
    });

    document.getElementById('btn-clear-zone').addEventListener('click', () => {
      window.soundFX.playPop();
      const task = this.getCurrentTask();
      if (task && task.targetZone) {
        this.zoneContents[task.targetZone] = [];
        this.renderZones();
      }
    });

    document.getElementById('btn-check-answer').addEventListener('click', () => {
      this.evaluateMultiTask();
    });

    document.getElementById('btn-replay-level').addEventListener('click', () => {
      window.soundFX.playPop();
      this.modalComplete.classList.add('hidden');
      this.startLevel(this.currentLevel.id);
    });

    document.getElementById('btn-next-map').addEventListener('click', () => {
      window.soundFX.playPop();
      this.modalComplete.classList.add('hidden');
      this.showScreen('map');
      this.renderMap();
    });
  }

  updateMuteButtons() {
    const icon = window.soundFX.muted ? '🔇' : '🔊';
    ['btn-mute-home', 'btn-mute-map', 'btn-mute-game'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = icon;
    });
  }

  showScreen(name) {
    Object.values(this.screens).forEach(s => s.classList.remove('active'));
    this.screens[name].classList.add('active');
  }

  getTotalStars() {
    return Object.values(this.state.levelStars).reduce((a, b) => a + b, 0);
  }

  renderHome() {
    this.charCardsContainer.innerHTML = '';
    CHARACTERS.forEach(char => {
      const card = document.createElement('div');
      card.className = 'char-card' + (this.state.selectedChar === char.id ? ' selected' : '');

      const avatarBox = document.createElement('div');
      avatarBox.className = 'char-avatar-box';
      renderCharacterVisual(avatarBox, char.id);

      const nameEl = document.createElement('div');
      nameEl.className = 'char-card-name';
      nameEl.textContent = char.name;

      const traitEl = document.createElement('div');
      traitEl.className = 'char-card-trait';
      traitEl.textContent = char.trait;

      card.append(avatarBox, nameEl, traitEl);
      card.addEventListener('click', () => {
        window.soundFX.playPop();
        this.state.selectedChar = char.id;
        this.saveState();
        this.renderHome();
      });

      this.charCardsContainer.appendChild(card);
    });

    this.homeStarsEl.textContent = this.getTotalStars();
    this.homeLevelsEl.textContent = this.state.unlockedLevel;
    this.homeStickersEl.textContent = this.state.unlockedWords.length;
    this.wordCountHomeEl.textContent = this.state.unlockedWords.length;
  }

  renderMap() {
    const activeChar = CHARACTERS.find(c => c.id === this.state.selectedChar) || CHARACTERS[0];
    renderCharacterVisual(this.mapAvatarEl, activeChar.id);
    this.mapPlayerNameEl.textContent = activeChar.name;
    this.mapStarsEl.textContent = this.getTotalStars();

    this.mapBuildingsEl.innerHTML = '';
    LEVELS.forEach(lvl => {
      const unlocked = lvl.id <= this.state.unlockedLevel;
      const stars = this.state.levelStars[lvl.id] || 0;

      const node = document.createElement('div');
      node.className = 'building-node' + (unlocked ? '' : ' locked');

      node.innerHTML = `
        <div class="building-level-tag">${unlocked ? 'LEVEL ' + lvl.id : '🔒 LOCKED'}</div>
        <div class="building-icon">${lvl.icon}</div>
        <div class="building-title">${lvl.shortName}</div>
        <div class="building-topic">${lvl.topicLabel}</div>
        <div class="building-stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      `;

      if (unlocked) {
        node.addEventListener('click', () => {
          window.soundFX.playPop();
          this.startLevel(lvl.id);
        });
      } else {
        node.addEventListener('click', () => {
          window.soundFX.playBoing();
        });
      }

      this.mapBuildingsEl.appendChild(node);
    });
  }

  startLevel(levelId) {
    this.currentLevel = LEVELS.find(l => l.id === levelId) || LEVELS[0];
    this.currentTaskIndex = 0;
    this.zoneContents = {};
    this.currentLevel.zones.forEach(z => {
      this.zoneContents[z.id] = [];
    });

    this.showScreen('game');
    this.gameLevelTitleEl.textContent = `Level ${this.currentLevel.id}: ${this.currentLevel.shortName}`;
    this.sceneBgEl.style.background = this.currentLevel.bgStyle;

    this.renderStageCharacters();
    this.renderItemsShelf();
    this.loadTask(0);
  }

  getCurrentTask() {
    if (!this.currentLevel) return null;
    return this.currentLevel.tasks[this.currentTaskIndex] || null;
  }

  loadTask(index) {
    this.currentTaskIndex = index;
    this.hintShown = false;
    this.clearHighlights();

    const task = this.getCurrentTask();
    if (!task) return;

    if (task.mode === 'multi' && task.targetZone) {
      this.zoneContents[task.targetZone] = [];
      this.stageActionBarEl.classList.remove('hidden');
    } else {
      this.stageActionBarEl.classList.add('hidden');
    }

    this.taskCurrentNumEl.textContent = index + 1;
    this.taskTotalNumEl.textContent = this.currentLevel.tasks.length;
    this.taskPromptTextEl.textContent = task.prompt;
    this.taskHintTextEl.textContent = '';
    this.taskHintTextEl.classList.add('hidden');

    this.renderTaskDots();
    this.renderZones();
    window.soundFX.speak(task.prompt);
  }

  renderTaskDots() {
    this.taskDotsEl.innerHTML = '';
    this.currentLevel.tasks.forEach((_, idx) => {
      const dot = document.createElement('div');
      dot.className = 'task-dot';
      if (idx < this.currentTaskIndex) dot.classList.add('done');
      if (idx === this.currentTaskIndex) dot.classList.add('current');
      this.taskDotsEl.appendChild(dot);
    });
  }

  renderStageCharacters() {
    this.stageCharsEl.innerHTML = '';
    const playerChar = CHARACTERS.find(c => c.id === this.state.selectedChar) || CHARACTERS[0];
    const friendChar = CHARACTERS.find(c => c.id === this.currentLevel.friendCharId) || CHARACTERS[1];

    const charsToPlace = [
      { char: playerChar, left: '84%', top: '34%', id: 'player-stage-char' },
      { char: friendChar, left: '3%', top: '36%', id: 'friend-stage-char' }
    ];

    charsToPlace.forEach(entry => {
      if (entry.char.id === playerChar.id && entry.id === 'friend-stage-char') return;
      const wrap = document.createElement('div');
      wrap.className = 'stage-char-wrapper';
      wrap.id = entry.id;
      wrap.style.left = entry.left;
      wrap.style.top = entry.top;

      const body = document.createElement('div');
      body.className = 'stage-char-body';
      renderCharacterVisual(body, entry.char.id);

      const tag = document.createElement('div');
      tag.className = 'stage-char-tag';
      tag.textContent = entry.char.name;

      wrap.append(body, tag);
      wrap.addEventListener('click', () => {
        window.soundFX.playPop();
        this.animateCharacter(entry.id, 'happy', '👋');
      });

      this.stageCharsEl.appendChild(wrap);
    });
  }

  animateCharacter(wrapperId, animClass, emoji) {
    const el = document.getElementById(wrapperId) || document.getElementById('player-stage-char');
    if (!el) return;

    el.classList.remove('happy', 'confused');
    void el.offsetWidth;
    el.classList.add(animClass);

    const oldBadge = el.querySelector('.char-emotion-badge');
    if (oldBadge) oldBadge.remove();

    const badge = document.createElement('div');
    badge.className = 'char-emotion-badge';
    badge.textContent = emoji;
    el.appendChild(badge);

    setTimeout(() => {
      badge.remove();
      el.classList.remove(animClass);
    }, 1300);
  }

  renderZones() {
    this.sceneZonesEl.innerHTML = '';
    this.currentLevel.zones.forEach(zone => {
      const zEl = document.createElement('div');
      zEl.className = 'drop-zone';
      zEl.dataset.zoneId = zone.id;
      zEl.style.left = zone.x + '%';
      zEl.style.top = zone.y + '%';
      zEl.style.width = zone.w + '%';
      zEl.style.height = zone.h + '%';

      const label = document.createElement('div');
      label.className = 'zone-label';
      label.textContent = zone.label;

      const contents = document.createElement('div');
      contents.className = 'zone-contents';
      const placedIds = this.zoneContents[zone.id] || [];
      placedIds.forEach(itemId => {
        const itemObj = this.currentLevel.items.find(i => i.id === itemId);
        if (itemObj) {
          const span = document.createElement('span');
          span.textContent = itemObj.emoji;
          contents.appendChild(span);
        }
      });

      zEl.append(label, contents);
      this.sceneZonesEl.appendChild(zEl);
    });
  }

  renderItemsShelf() {
    this.sceneItemsEl.innerHTML = '';
    this.currentLevel.items.forEach(item => {
      const el = document.createElement('div');
      el.className = 'draggable-item';
      el.dataset.itemId = item.id;
      el.innerHTML = `
        <div class="item-emoji">${item.emoji}</div>
        <div class="item-label">${item.label}</div>
      `;

      this.enableTouchAndMouseDrag(el, item);
      this.sceneItemsEl.appendChild(el);
    });
  }

  enableTouchAndMouseDrag(el, item) {
    let clone = null;
    let isDragging = false;

    const onStart = (clientX, clientY) => {
      isDragging = true;
      window.soundFX.playPop();

      clone = el.cloneNode(true);
      clone.classList.add('dragging-clone');
      clone.style.width = el.offsetWidth + 'px';
      clone.style.left = (clientX - el.offsetWidth / 2) + 'px';
      clone.style.top = (clientY - el.offsetHeight / 2) + 'px';
      document.body.appendChild(clone);
    };

    const onMove = (clientX, clientY) => {
      if (!isDragging || !clone) return;
      clone.style.left = (clientX - clone.offsetWidth / 2) + 'px';
      clone.style.top = (clientY - clone.offsetHeight / 2) + 'px';

      document.querySelectorAll('.drop-zone').forEach(z => {
        const rect = z.getBoundingClientRect();
        const inside = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
        z.classList.toggle('drag-over', inside);
      });
    };

    const onEnd = (clientX, clientY) => {
      if (!isDragging) return;
      isDragging = false;
      if (clone) {
        clone.remove();
        clone = null;
      }

      let droppedZoneId = null;
      document.querySelectorAll('.drop-zone').forEach(z => {
        z.classList.remove('drag-over');
        const rect = z.getBoundingClientRect();
        if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
          droppedZoneId = z.dataset.zoneId;
        }
      });

      if (droppedZoneId) {
        this.handleItemDropped(item, droppedZoneId);
      }
    };

    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      onStart(e.clientX, e.clientY);
    });

    el.addEventListener('pointermove', e => {
      if (!isDragging) return;
      onMove(e.clientX, e.clientY);
    });

    el.addEventListener('pointerup', e => {
      onEnd(e.clientX, e.clientY);
    });

    el.addEventListener('pointercancel', () => {
      isDragging = false;
      if (clone) clone.remove();
    });
  }

  handleItemDropped(item, zoneId) {
    const task = this.getCurrentTask();
    if (!task) return;

    window.soundFX.playDrop();

    if (task.mode === 'single') {
      if (item.id === task.targetItem && zoneId === task.targetZone) {
        this.zoneContents[zoneId].push(item.id);
        this.renderZones();
        this.completeCurrentTask();
      } else {
        this.handleMistake(item, zoneId);
      }
    } else if (task.mode === 'multi') {
      if (zoneId === task.targetZone) {
        if (this.zoneContents[zoneId].length < 8) {
          this.zoneContents[zoneId].push(item.id);
          this.renderZones();
        }
      } else {
        this.handleMistake(item, zoneId);
      }
    }
  }

  evaluateMultiTask() {
    const task = this.getCurrentTask();
    if (!task || task.mode !== 'multi') return;

    const placed = [...(this.zoneContents[task.targetZone] || [])].sort();
    const expected = [...task.requiredItems].sort();

    const isMatch = placed.length === expected.length && placed.every((val, idx) => val === expected[idx]);
    if (isMatch) {
      this.completeCurrentTask();
    } else {
      window.soundFX.playBoing();
      this.animateCharacter('player-stage-char', 'confused', '🤔');
      this.showFeedback('Almost! Check the exact items and numbers, then try again!', 'retry');
    }
  }

  handleMistake(item, zoneId) {
    window.soundFX.playBoing();
    this.animateCharacter('player-stage-char', 'confused', '😜');
    this.showFeedback(`Oops! "${item.label}" does not go there. Read the clue carefully!`, 'retry');
  }

  completeCurrentTask() {
    const task = this.getCurrentTask();
    window.soundFX.playSuccess();
    this.animateCharacter('player-stage-char', 'happy', '🌟');
    this.showFeedback('Awesome! Great English reading!', 'success');

    if (task.unlockWord && !this.state.unlockedWords.includes(task.unlockWord)) {
      this.state.unlockedWords.push(task.unlockWord);
      this.saveState();
    }

    setTimeout(() => {
      if (this.currentTaskIndex + 1 < this.currentLevel.tasks.length) {
        this.loadTask(this.currentTaskIndex + 1);
      } else {
        this.finishLevel();
      }
    }, 1150);
  }

  finishLevel() {
    window.soundFX.playFanfare();
    this.state.levelStars[this.currentLevel.id] = 3;
    if (this.currentLevel.id < LEVELS.length && this.state.unlockedLevel <= this.currentLevel.id) {
      this.state.unlockedLevel = this.currentLevel.id + 1;
    }
    this.saveState();

    document.getElementById('complete-title').textContent = `${this.currentLevel.title} Complete!`;
    document.getElementById('complete-subtitle').textContent =
      `You completed all ${this.currentLevel.tasks.length} English challenges and earned 3 stars!`;

    const wordsPreview = document.getElementById('complete-words-list');
    wordsPreview.innerHTML = '';
    this.currentLevel.tasks.forEach(t => {
      const wObj = WORD_BOOK_CARDS.find(w => w.id === t.unlockWord);
      if (wObj) {
        const chip = document.createElement('span');
        chip.className = 'word-chip';
        chip.textContent = `${wObj.emoji} ${wObj.word}`;
        wordsPreview.appendChild(chip);
      }
    });

    this.modalComplete.classList.remove('hidden');
  }

  showFeedback(msg, type) {
    this.feedbackBannerEl.textContent = msg;
    this.feedbackBannerEl.className = `feedback-banner ${type}`;
    clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(() => {
      this.feedbackBannerEl.classList.add('hidden');
    }, 2400);
  }

  showHint() {
    const task = this.getCurrentTask();
    if (!task) return;

    this.taskHintTextEl.textContent = '💡 Hint: ' + task.hint;
    this.taskHintTextEl.classList.remove('hidden');

    if (task.targetZone) {
      const zEl = document.querySelector(`.drop-zone[data-zone-id="${task.targetZone}"]`);
      if (zEl) zEl.classList.add('highlight-hint');
    }
    if (task.targetItem) {
      const iEl = document.querySelector(`.draggable-item[data-item-id="${task.targetItem}"]`);
      if (iEl) iEl.classList.add('highlight-hint');
    }
  }

  clearHighlights() {
    document.querySelectorAll('.highlight-hint').forEach(el => el.classList.remove('highlight-hint'));
  }

  openWordBook() {
    const grid = document.getElementById('wordbook-grid');
    grid.innerHTML = '';

    WORD_BOOK_CARDS.forEach(card => {
      const isUnlocked = this.state.unlockedWords.includes(card.id);
      const div = document.createElement('div');
      div.className = 'wb-card' + (isUnlocked ? '' : ' locked-word');

      if (isUnlocked) {
        div.innerHTML = `
          <div class="wb-emoji">${card.emoji}</div>
          <div class="wb-word">${card.word}</div>
          <div class="wb-cat">${card.category} 🔊</div>
        `;
        div.addEventListener('click', () => {
          window.soundFX.speak(card.word);
        });
      } else {
        div.innerHTML = `
          <div class="wb-emoji">🔒</div>
          <div class="wb-word">???</div>
          <div class="wb-cat">${card.category}</div>
        `;
      }

      grid.appendChild(div);
    });

    this.modalWordbook.classList.remove('hidden');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.gameApp = new EnglishTownGame();
});