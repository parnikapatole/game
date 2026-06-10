/* ==========================================================================
   WIZARD'S QUESTS - MAGICAL LOGIC GAMES SUITE (CONSOLIDATED CORE)
   ========================================================================== */

/* ==========================================
   PART 1: AUDIO SYNTHESIZER
   ========================================== */

class MagicalAudioSynthesizer {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('magic_game_muted') === 'true';
    this.musicGain = null;
    this.musicIntervalId = null;
    this.initialized = false;
    this.activeOscillators = [];
  }

  init() {
    if (this.initialized) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
        this.initialized = true;
        
        // Start background music loop on first init
        if (!this.muted) {
          this.startMusic();
        }
      }
    } catch (e) {
      console.warn("Web Audio API not supported in this browser", e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.init();
    this.resume();
    this.muted = !this.muted;
    localStorage.setItem('magic_game_muted', this.muted);

    if (this.muted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.muted;
  }

  // --- Dynamic Audio Synthesis Helpers ---
  
  createOscillator(type, freq, duration, gainStart = 0.2, decayType = 'exponential') {
    if (!this.initialized || this.muted) return null;
    this.resume();

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gainNode.gain.setValueAtTime(gainStart, this.ctx.currentTime);
    if (decayType === 'exponential') {
      gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
    } else {
      gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + duration);
    }

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);

    this.activeOscillators.push(osc);
    setTimeout(() => {
      const idx = this.activeOscillators.indexOf(osc);
      if (idx > -1) this.activeOscillators.splice(idx, 1);
    }, duration * 1000 + 100);

    return { osc, gain: gainNode };
  }

  playClick() {
    this.init();
    const sound = this.createOscillator('triangle', 350, 0.08, 0.25);
    if (sound) {
      sound.osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.04);
    }
  }

  playMatch() {
    this.init();
    if (!this.initialized || this.muted) return;
    this.resume();

    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      const delay = idx * 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + delay);
      
      gain.gain.setValueAtTime(0.12, t + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t + delay);
      osc.stop(t + delay + 0.35);
    });
  }

  playError() {
    this.init();
    const sound = this.createOscillator('sawtooth', 180, 0.25, 0.15);
    if (sound) {
      sound.osc.frequency.linearRampToValueAtTime(60, this.ctx.currentTime + 0.2);
    }
  }

  playBuy() {
    this.init();
    if (!this.initialized || this.muted) return;
    this.resume();

    const t = this.ctx.currentTime;
    const notes = [987.77, 1318.51, 1567.98, 1975.53];
    notes.forEach((freq, idx) => {
      const delay = idx * 0.04;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + delay);
      gain.gain.setValueAtTime(0.15, t + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t + delay);
      osc.stop(t + delay + 0.25);
    });
  }

  playLevelUp() {
    this.init();
    if (!this.initialized || this.muted) return;
    this.resume();

    const t = this.ctx.currentTime;
    const chords = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
    
    chords.forEach((freq, idx) => {
      const delay = idx * 0.04;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t + delay);
      
      gain.gain.setValueAtTime(0.15, t + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 1.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t + delay);
      osc.stop(t + delay + 1.2);
    });
  }

  playVictory() {
    this.playLevelUp();
  }

  playDefeat() {
    this.init();
    if (!this.initialized || this.muted) return;
    this.resume();

    const t = this.ctx.currentTime;
    const notes = [311.13, 277.18, 233.08, 196.00];
    notes.forEach((freq, idx) => {
      const delay = idx * 0.1;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t + delay);
      
      gain.gain.setValueAtTime(0.12, t + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.5);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t + delay);
      osc.stop(t + delay + 0.5);
    });
  }

  // --- Background Magical Melody Loop ---
  startMusic() {
    this.init();
    if (!this.initialized || this.muted) return;
    this.resume();
    this.stopMusic();

    let step = 0;
    const progression = [
      [220.00, 261.63, 329.63], // Am
      [146.83, 174.61, 220.00], // Dm
      [196.00, 246.94, 293.66], // G
      [130.81, 164.81, 196.00]  // C
    ];

    const playMagicalPluck = () => {
      const t = this.ctx.currentTime;
      const chords = progression[step % progression.length];
      
      // Play root octave pad
      const rootOsc = this.ctx.createOscillator();
      const rootGain = this.ctx.createGain();
      rootOsc.type = 'sine';
      rootOsc.frequency.setValueAtTime(chords[0] / 2, t);
      rootGain.gain.setValueAtTime(0, t);
      rootGain.gain.linearRampToValueAtTime(0.05, t + 0.3);
      rootGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
      rootOsc.connect(rootGain);
      rootGain.connect(this.ctx.destination);
      rootOsc.start(t);
      rootOsc.stop(t + 2.9);

      // Play plucks
      chords.forEach((freq, idx) => {
        const arpeggioDelay = idx * 0.15;
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * 2, t + arpeggioDelay);

        gainNode.gain.setValueAtTime(0, t + arpeggioDelay);
        gainNode.gain.linearRampToValueAtTime(0.04, t + arpeggioDelay + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, t + arpeggioDelay + 1.2);

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.start(t + arpeggioDelay);
        osc.stop(t + arpeggioDelay + 1.3);
      });

      // Sparkle chime
      const sparkleOsc = this.ctx.createOscillator();
      const sparkleGain = this.ctx.createGain();
      sparkleOsc.type = 'sine';
      sparkleOsc.frequency.setValueAtTime(chords[step % 3] * 4, t + 0.6);
      sparkleGain.gain.setValueAtTime(0, t + 0.6);
      sparkleGain.gain.linearRampToValueAtTime(0.02, t + 0.7);
      sparkleGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      sparkleOsc.connect(sparkleGain);
      sparkleGain.connect(this.ctx.destination);
      sparkleOsc.start(t + 0.6);
      sparkleOsc.stop(t + 1.6);

      step++;
    };

    playMagicalPluck();
    this.musicIntervalId = setInterval(playMagicalPluck, 3000);
  }

  stopMusic() {
    if (this.musicIntervalId) {
      clearInterval(this.musicIntervalId);
      this.musicIntervalId = null;
    }
  }
}

const audio = new MagicalAudioSynthesizer();

/* ==========================================
   PART 2: WORD SEARCH GAME ENGINE
   ========================================== */

class WordSearchGame {
  constructor(containerId, onLevelComplete, onSelectCell) {
    this.container = document.getElementById(containerId);
    this.onLevelComplete = onLevelComplete;
    this.onSelectCell = onSelectCell;
    this.currentLevel = 1;
    this.selectedCells = [];
    this.isDragging = false;
    this.wordFound = false;

    // Expanded Levels 1-9
    this.levels = {
      1: {
        word: "COURAGE",
        grid: [
          ['M', 'A', 'N', 'I', 'C'],
          ['O', 'U', 'R', 'K', 'O'],
          ['C', 'H', 'A', 'S', 'K'],
          ['L', 'D', 'G', 'E', 'P'],
          ['H', 'X', 'Y', 'F', 'S']
        ],
        path: [
          { r: 2, c: 0 }, { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 1, c: 2 },
          { r: 2, c: 2 }, { r: 3, c: 2 }, { r: 3, c: 3 }
        ]
      },
      2: {
        word: "WIZARD",
        grid: [
          ['P', 'O', 'T', 'I', 'O'],
          ['W', 'I', 'Z', 'M', 'A'],
          ['B', 'E', 'A', 'R', 'D'],
          ['L', 'O', 'G', 'I', 'C'],
          ['S', 'H', 'O', 'P', 'S']
        ],
        path: [
          { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 1, c: 2 }, { r: 2, c: 2 },
          { r: 2, c: 3 }, { r: 2, c: 4 }
        ]
      },
      3: {
        word: "POTION",
        grid: [
          ['B', 'U', 'B', 'B', 'L'],
          ['P', 'O', 'T', 'E', 'S'],
          ['X', 'I', 'O', 'N', 'R'],
          ['K', 'E', 'Y', 'S', 'T'],
          ['M', 'A', 'G', 'I', 'C']
        ],
        path: [
          { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 1, c: 2 }, { r: 2, c: 1 },
          { r: 2, c: 2 }, { r: 2, c: 3 }
        ]
      },
      4: {
        word: "SPELLS",
        grid: [
          ['F', 'I', 'R', 'E', 'S'],
          ['L', 'O', 'W', 'P', 'E'],
          ['B', 'O', 'O', 'L', 'L'],
          ['T', 'A', 'S', 'K', 'S'],
          ['R', 'A', 'N', 'K', 'S']
        ],
        path: [
          { r: 0, c: 4 }, { r: 1, c: 3 }, { r: 1, c: 4 }, { r: 2, c: 4 },
          { r: 2, c: 3 }, { r: 3, c: 4 }
        ]
      },
      5: {
        word: "MAGIC",
        grid: [
          ['L', 'O', 'A', 'D', 'S'],
          ['M', 'A', 'K', 'E', 'R'],
          ['G', 'I', 'C', 'O', 'N'],
          ['S', 'H', 'O', 'P', 'S'],
          ['B', 'A', 'N', 'K', 'S']
        ],
        path: [
          { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 2, c: 0 }, { r: 2, c: 1 }, { r: 2, c: 2 }
        ]
      },
      6: {
        word: "WAND",
        grid: [
          ['W', 'A', 'N', 'D', 'S'],
          ['L', 'O', 'O', 'K', 'S'],
          ['B', 'A', 'N', 'K', 'S'],
          ['S', 'H', 'O', 'P', 'S'],
          ['C', 'O', 'I', 'N', 'S']
        ],
        path: [
          { r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 }
        ]
      },
      7: {
        word: "CAULDRON",
        grid: [
          ['C', 'A', 'U', 'L', 'D'],
          ['M', 'A', 'K', 'E', 'R'],
          ['S', 'H', 'O', 'P', 'O'],
          ['B', 'A', 'N', 'K', 'N'],
          ['M', 'A', 'G', 'I', 'S']
        ],
        path: [
          { r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 },
          { r: 0, c: 4 }, { r: 1, c: 4 }, { r: 2, c: 4 }, { r: 3, c: 4 }
        ]
      },
      8: {
        word: "ACADEMY",
        grid: [
          ['A', 'C', 'A', 'D', 'E'],
          ['L', 'O', 'W', 'M', 'Y'],
          ['B', 'A', 'N', 'K', 'S'],
          ['S', 'H', 'O', 'P', 'S'],
          ['C', 'O', 'I', 'N', 'S']
        ],
        path: [
          { r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 },
          { r: 0, c: 4 }, { r: 1, c: 3 }, { r: 1, c: 4 }
        ]
      },
      9: {
        word: "SPELLBOOK",
        grid: [
          ['S', 'P', 'E', 'L', 'L'],
          ['M', 'A', 'K', 'E', 'B'],
          ['C', 'O', 'O', 'N', 'O'],
          ['S', 'H', 'O', 'P', 'K'],
          ['B', 'A', 'N', 'K', 'S']
        ],
        path: [
          { r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 },
          { r: 0, c: 4 }, { r: 1, c: 4 }, { r: 2, c: 4 }, { r: 2, c: 3 }, { r: 3, c: 3 }
        ]
      }
    };

    this.initEvents();
  }

  startLevel(level) {
    this.currentLevel = level > 9 ? ((level - 1) % 9) + 1 : level;
    this.selectedCells = [];
    this.isDragging = false;
    this.wordFound = false;
    this.render();
  }

  revealHint() {
    if (this.wordFound) return false;
    
    const levelData = this.levels[this.currentLevel];
    for (let i = 0; i < levelData.path.length; i++) {
      const step = levelData.path[i];
      const isAlreadyInSelection = this.selectedCells.some(cell => cell.r === step.r && cell.c === step.c);
      
      if (!isAlreadyInSelection) {
        const cellEl = this.container.querySelector(`[data-row="${step.r}"][data-col="${step.c}"]`);
        if (cellEl) {
          cellEl.classList.add('hint-flash');
          setTimeout(() => cellEl.classList.remove('hint-flash'), 1200);
          audio.playClick();
          return true;
        }
      }
    }
    return false;
  }

  render() {
    const levelData = this.levels[this.currentLevel];
    if (!levelData) return;

    this.container.innerHTML = '';
    const gridEl = document.createElement('div');
    gridEl.className = 'wordsearch-grid';
    
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const cell = document.createElement('div');
        cell.className = 'wordsearch-cell';
        cell.textContent = levelData.grid[r][c];
        cell.dataset.row = r;
        cell.dataset.col = c;
        gridEl.appendChild(cell);
      }
    }

    this.container.appendChild(gridEl);
    this.updateTargetWordDisplay(levelData.word);
  }

  updateTargetWordDisplay(word) {
    const wordDisplay = document.getElementById('target-word-display');
    if (wordDisplay) {
      wordDisplay.textContent = word;
      wordDisplay.classList.remove('found');
    }
  }

  initEvents() {
    this.container.addEventListener('mousedown', (e) => this.handleStart(e));
    this.container.addEventListener('touchstart', (e) => this.handleStart(e), { passive: false });

    window.addEventListener('mousemove', (e) => this.handleMove(e));
    window.addEventListener('touchmove', (e) => this.handleMove(e), { passive: false });

    window.addEventListener('mouseup', () => this.handleEnd());
    window.addEventListener('touchend', () => this.handleEnd());
  }

  handleStart(e) {
    if (this.wordFound) return;
    
    const cellEl = this.getCellFromEvent(e);
    if (cellEl) {
      e.preventDefault();
      this.isDragging = true;
      this.selectedCells = [];
      this.addCellToSelection(cellEl, e);
    }
  }

  handleMove(e) {
    if (!this.isDragging || this.wordFound) return;

    const cellEl = this.getCellFromEvent(e);
    if (cellEl) {
      e.preventDefault();
      const r = parseInt(cellEl.dataset.row);
      const c = parseInt(cellEl.dataset.col);

      const selectIdx = this.selectedCells.findIndex(cell => cell.r === r && cell.c === c);
      
      if (selectIdx === -1) {
        const lastCell = this.selectedCells[this.selectedCells.length - 1];
        if (lastCell) {
          const dr = Math.abs(lastCell.r - r);
          const dc = Math.abs(lastCell.c - c);
          if (dr <= 1 && dc <= 1) {
            this.addCellToSelection(cellEl, e);
          }
        }
      } else if (selectIdx === this.selectedCells.length - 2) {
        this.removeLastCellFromSelection();
      }
    }
  }

  handleEnd() {
    if (!this.isDragging) return;
    this.isDragging = false;
    if (this.wordFound) return;

    const levelData = this.levels[this.currentLevel];
    const targetWord = levelData.word;
    const spelling = this.selectedCells.map(pos => levelData.grid[pos.r][pos.c]).join('');

    if (spelling === targetWord) {
      this.wordFound = true;
      audio.playMatch();
      
      this.selectedCells.forEach(pos => {
        const cellEl = this.container.querySelector(`[data-row="${pos.r}"][data-col="${pos.c}"]`);
        if (cellEl) cellEl.classList.add('cell-found');
      });

      const wordDisplay = document.getElementById('target-word-display');
      if (wordDisplay) wordDisplay.classList.add('found');

      setTimeout(() => {
        if (this.onLevelComplete) this.onLevelComplete();
      }, 1000);
    } else {
      if (this.onSelectCell) this.onSelectCell(null, true); // trigger error shake
      this.clearSelectionStyles();
      this.selectedCells = [];
    }
  }

  getCellFromEvent(e) {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const element = document.elementFromPoint(clientX, clientY);
    if (element && element.classList.contains('wordsearch-cell') && this.container.contains(element)) {
      return element;
    }
    return null;
  }

  addCellToSelection(cellEl, event) {
    const r = parseInt(cellEl.dataset.row);
    const c = parseInt(cellEl.dataset.col);
    this.selectedCells.push({ r, c });
    cellEl.classList.add('cell-selected');
    audio.playClick();
    this.drawSVGSelectionLine();

    // Trigger particle sparkles on cell selection
    if (this.onSelectCell) {
      this.onSelectCell(event, false);
    }
  }

  removeLastCellFromSelection() {
    if (this.selectedCells.length <= 1) return;
    const removed = this.selectedCells.pop();
    const cellEl = this.container.querySelector(`[data-row="${removed.r}"][data-col="${removed.c}"]`);
    if (cellEl) cellEl.classList.remove('cell-selected');
    audio.playClick();
    this.drawSVGSelectionLine();
  }

  clearSelectionStyles() {
    this.selectedCells.forEach(pos => {
      const cellEl = this.container.querySelector(`[data-row="${pos.r}"][data-col="${pos.c}"]`);
      if (cellEl) cellEl.classList.remove('cell-selected');
    });
    const svgLine = this.container.querySelector('.selection-svg-overlay');
    if (svgLine) svgLine.remove();
  }

  drawSVGSelectionLine() {
    let svgLine = this.container.querySelector('.selection-svg-overlay');
    if (svgLine) svgLine.remove();

    if (this.selectedCells.length < 2) return;

    svgLine = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgLine.setAttribute('class', 'selection-svg-overlay');
    
    const containerRect = this.container.getBoundingClientRect();
    svgLine.style.position = 'absolute';
    svgLine.style.top = '0';
    svgLine.style.left = '0';
    svgLine.style.width = '100%';
    svgLine.style.height = '100%';
    svgLine.style.pointerEvents = 'none';
    svgLine.style.zIndex = '5';

    // Wand Glow Filter Defs
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
      <filter id="wand-glow" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    `;
    svgLine.appendChild(defs);

    const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    let pathD = '';
    
    this.selectedCells.forEach((pos, idx) => {
      const cellEl = this.container.querySelector(`[data-row="${pos.r}"][data-col="${pos.c}"]`);
      if (cellEl) {
        const rect = cellEl.getBoundingClientRect();
        const cx = rect.left - containerRect.left + rect.width / 2;
        const cy = rect.top - containerRect.top + rect.height / 2;
        if (idx === 0) {
          pathD += `M ${cx} ${cy}`;
        } else {
          pathD += ` L ${cx} ${cy}`;
        }
      }
    });

    pathEl.setAttribute('d', pathD);
    pathEl.setAttribute('fill', 'none');
    pathEl.setAttribute('stroke', '#ffd700');
    pathEl.setAttribute('stroke-width', '10');
    pathEl.setAttribute('stroke-linecap', 'round');
    pathEl.setAttribute('stroke-linejoin', 'round');
    pathEl.setAttribute('filter', 'url(#wand-glow)');

    svgLine.appendChild(pathEl);
    this.container.appendChild(svgLine);
  }
}

/* ==========================================
   PART 3: MAZE MINI-GAME ENGINE
   ========================================== */

class MazeGame {
  constructor(containerId, onLevelComplete, onHitBarrier) {
    this.container = document.getElementById(containerId);
    this.onLevelComplete = onLevelComplete;
    this.onHitBarrier = onHitBarrier;
    this.playerPos = { r: 0, c: 0 };
    this.isWon = false;

    this.grid = [
      [0, 0, 1, 0, 0, 0],
      [1, 0, 1, 0, 1, 0],
      [1, 0, 0, 0, 1, 0],
      [1, 1, 1, 1, 1, 0],
      [1, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 0]
    ];

    this.rows = this.grid.length;
    this.cols = this.grid[0].length;
    this.initEvents();
  }

  start() {
    this.playerPos = { r: 0, c: 0 };
    this.isWon = false;
    this.render();
  }

  render() {
    this.container.innerHTML = '';
    const boardEl = document.createElement('div');
    boardEl.className = 'maze-board';

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = document.createElement('div');
        cell.className = 'maze-cell';
        cell.dataset.row = r;
        cell.dataset.col = c;

        if (this.grid[r][c] === 1) {
          cell.classList.add('maze-wall');
        } else {
          cell.classList.add('maze-path');
        }

        if (r === 0 && c === 0) {
          cell.classList.add('maze-start');
        } else if (r === 5 && c === 5) {
          cell.classList.add('maze-portal');
          cell.innerHTML = `
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path fill="#e040ff" d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6Z"/>
            </svg>
          `;
        }
        boardEl.appendChild(cell);
      }
    }

    this.container.appendChild(boardEl);
    this.updatePlayerPosition();
    this.createControls();
  }

  updatePlayerPosition() {
    const oldPlayer = this.container.querySelector('.maze-player');
    if (oldPlayer) oldPlayer.remove();

    const targetCell = this.container.querySelector(`[data-row="${this.playerPos.r}"][data-col="${this.playerPos.c}"]`);
    if (targetCell) {
      const player = document.createElement('div');
      player.className = 'maze-player';
      player.innerHTML = `
        <svg viewBox="0 0 24 24" width="22" height="22">
          <path fill="#ffd700" d="M12,1.7C10.8,1.7 9.8,2.7 9.8,3.9C9.8,4.7 10.3,5.4 11,5.8L7.2,16H5V18H19V16H16.8L13,5.8C13.7,5.4 14.2,4.7 14.2,3.9C14.2,2.7 13.2,1.7 12,1.7M12,7.2L14.7,14.6H9.3L12,7.2M12,3.2A0.7,0.7 0 0,1 12.7,3.9A0.7,0.7 0 0,1 12,4.6A0.7,0.7 0 0,1 11.3,3.9A0.7,0.7 0 0,1 12,3.2Z"/>
        </svg>
      `;
      targetCell.appendChild(player);
    }
  }

  createControls() {
    const controlPanel = document.createElement('div');
    controlPanel.className = 'maze-controls';

    const layout = [
      { id: 'maze-up', class: 'btn-up', label: '▲', dir: { r: -1, c: 0 } },
      { id: 'maze-left', class: 'btn-left', label: '◀', dir: { r: 0, c: -1 } },
      { id: 'maze-down', class: 'btn-down', label: '▼', dir: { r: 1, c: 0 } },
      { id: 'maze-right', class: 'btn-right', label: '▶', dir: { r: 0, c: 1 } }
    ];

    layout.forEach(item => {
      const btn = document.createElement('button');
      btn.id = item.id;
      btn.className = `maze-ctrl-btn ${item.class}`;
      btn.textContent = item.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.movePlayer(item.dir.r, item.dir.c);
      });
      controlPanel.appendChild(btn);
    });

    this.container.appendChild(controlPanel);
  }

  initEvents() {
    window.addEventListener('keydown', (e) => {
      if (this.isWon) return;
      let dr = 0, dc = 0;
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': dr = -1; break;
        case 'ArrowDown': case 's': case 'S': dr = 1; break;
        case 'ArrowLeft': case 'a': case 'A': dc = -1; break;
        case 'ArrowRight': case 'd': case 'D': dc = 1; break;
        default: return;
      }
      e.preventDefault();
      this.movePlayer(dr, dc);
    });

    let startX = 0, startY = 0;
    this.container.addEventListener('touchstart', (e) => {
      if (this.isWon) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });

    this.container.addEventListener('touchend', (e) => {
      if (this.isWon) return;
      const diffX = e.changedTouches[0].clientX - startX;
      const diffY = e.changedTouches[0].clientY - startY;

      if (Math.max(Math.abs(diffX), Math.abs(diffY)) > 35) {
        if (Math.abs(diffX) > Math.abs(diffY)) {
          this.movePlayer(0, diffX > 0 ? 1 : -1);
        } else {
          this.movePlayer(diffY > 0 ? 1 : -1, 0);
        }
      }
    }, { passive: true });
  }

  movePlayer(dr, dc) {
    if (this.isWon) return;
    const nr = this.playerPos.r + dr;
    const nc = this.playerPos.c + dc;

    if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
      if (this.grid[nr][nc] === 0) {
        this.playerPos.r = nr;
        this.playerPos.c = nc;
        this.updatePlayerPosition();
        audio.playClick();

        if (this.playerPos.r === 5 && this.playerPos.c === 5) {
          this.isWon = true;
          audio.playVictory();
          setTimeout(() => {
            if (this.onLevelComplete) this.onLevelComplete();
          }, 1000);
        }
      } else {
        if (this.onHitBarrier) this.onHitBarrier();
      }
    } else {
      if (this.onHitBarrier) this.onHitBarrier();
    }
  }
}

/* ==========================================
   PART 4: MEMORY MATCH GAME ENGINE
   ========================================== */

class MemoryMatchGame {
  constructor(containerId, onLevelComplete, onFlipCard) {
    this.container = document.getElementById(containerId);
    this.onLevelComplete = onLevelComplete;
    this.onFlipCard = onFlipCard;
    this.cards = [];
    this.selected = [];
    this.lockBoard = false;
    this.matchedPairs = 0;
  }

  start() {
    this.selected = [];
    this.lockBoard = false;
    this.matchedPairs = 0;
    this.setupCards();
    this.render();
  }

  setupCards() {
    const icons = ['pot', 'potion', 'hat', 'crystal', 'eye', 'pop'];
    const deck = [...icons, ...icons];
    
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    this.cards = deck.map((icon, idx) => ({
      id: idx,
      icon: icon,
      isFlipped: false,
      isMatched: false
    }));
  }

  render() {
    this.container.innerHTML = '';
    const gridEl = document.createElement('div');
    gridEl.className = 'memory-grid';

    this.cards.forEach(card => {
      const cardEl = document.createElement('div');
      cardEl.className = 'memory-card';
      cardEl.dataset.id = card.id;

      cardEl.innerHTML = `
        <div class="card-inner">
          <div class="card-face card-back"></div>
          <div class="card-face card-front">
            <div class="card-icon i-${card.icon}"></div>
          </div>
        </div>
      `;

      cardEl.addEventListener('click', (e) => this.flipCard(cardEl, card, e));
      gridEl.appendChild(cardEl);
    });

    this.container.appendChild(gridEl);
  }

  flipCard(cardEl, card, event) {
    if (this.lockBoard || card.isFlipped || card.isMatched) return;

    audio.playClick();
    cardEl.classList.add('flipped');
    card.isFlipped = true;
    this.selected.push({ el: cardEl, data: card });

    if (this.onFlipCard) {
      this.onFlipCard(event, false);
    }

    if (this.selected.length === 2) {
      this.checkMatch();
    }
  }

  checkMatch() {
    this.lockBoard = true;
    const [c1, c2] = this.selected;

    if (c1.data.icon === c2.data.icon) {
      c1.data.isMatched = true;
      c2.data.isMatched = true;
      c1.el.classList.add('matched');
      c2.el.classList.add('matched');
      
      this.matchedPairs++;
      this.selected = [];
      this.lockBoard = false;

      if (this.matchedPairs === 6) {
        audio.playVictory();
        setTimeout(() => {
          if (this.onLevelComplete) this.onLevelComplete();
        }, 1000);
      }
    } else {
      audio.playError();
      if (this.onFlipCard) this.onFlipCard(null, true); // trigger screen shake
      setTimeout(() => {
        c1.el.classList.remove('flipped');
        c2.el.classList.remove('flipped');
        c1.data.isFlipped = false;
        c2.data.isFlipped = false;
        this.selected = [];
        this.lockBoard = false;
      }, 800);
    }
  }
}

/* ==========================================
   PART 4.5: MAGICAL BACKGROUND STARFIELD
   ========================================== */

class MagicalBackgroundStarfield {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.stars = [];
    this.shootingStars = [];
    this.victoryStars = [];
    this.active = true;
    this.victoryMode = false;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    this.initStars();
    this.animate();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  initStars() {
    this.stars = [];
    const count = 45;
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.8 + 0.2,
        speed: Math.random() * 0.02 + 0.005,
        growing: Math.random() > 0.5
      });
    }
  }

  setVictoryMode(active) {
    this.victoryMode = active;
    if (active) {
      this.victoryStars = [];
      const colors = ['#ffd700', '#00f0ff', '#e040ff', '#ff3b30', '#4cd964', '#ff9500'];
      for (let i = 0; i < 40; i++) {
        this.victoryStars.push({
          x: Math.random() * this.canvas.width,
          y: Math.random() * -this.canvas.height - 20,
          size: Math.random() * 5 + 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          speedY: Math.random() * 3 + 2,
          speedX: Math.random() * 2 - 1,
          angle: Math.random() * Math.PI * 2,
          spinSpeed: Math.random() * 0.06 - 0.03
        });
      }
    } else {
      this.victoryStars = [];
    }
  }

  animate() {
    if (!this.active || !this.canvas || !this.ctx) return;
    requestAnimationFrame(() => this.animate());

    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Stars drift
    this.stars.forEach(s => {
      if (s.growing) {
        s.alpha += s.speed;
        if (s.alpha >= 1) s.growing = false;
      } else {
        s.alpha -= s.speed;
        if (s.alpha <= 0.1) s.growing = true;
      }

      ctx.fillStyle = `rgba(255, 215, 0, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();

      s.y -= s.size * 0.04;
      if (s.y < -10) {
        s.y = h + 10;
        s.x = Math.random() * w;
      }
    });

    // 2. Constellations
    ctx.strokeStyle = 'rgba(186, 104, 200, 0.04)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < this.stars.length; i++) {
      for (let j = i + 1; j < this.stars.length; j++) {
        const s1 = this.stars[i];
        const s2 = this.stars[j];
        const dx = s1.x - s2.x;
        const dy = s1.y - s2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 75) {
          ctx.beginPath();
          ctx.moveTo(s1.x, s1.y);
          ctx.lineTo(s2.x, s2.y);
          ctx.stroke();
        }
      }
    }

    // 3. Shooting Stars
    if (Math.random() < 0.003 && this.shootingStars.length < 2) {
      this.shootingStars.push({
        x: Math.random() * w,
        y: Math.random() * (h * 0.4),
        len: Math.random() * 40 + 20,
        speed: Math.random() * 3 + 3,
        angle: Math.PI / 4,
        alpha: 1
      });
    }

    this.shootingStars.forEach((ss, idx) => {
      ctx.strokeStyle = `rgba(0, 240, 255, ${ss.alpha})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      const endX = ss.x - Math.cos(ss.angle) * ss.len;
      const endY = ss.y - Math.sin(ss.angle) * ss.len;
      ctx.lineTo(endX, endY);
      ctx.stroke();

      ss.x += Math.cos(ss.angle) * ss.speed;
      ss.y += Math.sin(ss.angle) * ss.speed;
      ss.alpha -= 0.025;

      if (ss.alpha <= 0 || ss.x > w || ss.y > h) {
        this.shootingStars.splice(idx, 1);
      }
    });

    // 4. Victory Stars Confetti
    if (this.victoryMode && this.victoryStars.length > 0) {
      this.victoryStars.forEach(vs => {
        ctx.fillStyle = vs.color;
        ctx.save();
        ctx.translate(vs.x, vs.y);
        ctx.rotate(vs.angle);
        ctx.beginPath();
        for (let k = 0; k < 5; k++) {
          ctx.lineTo(Math.cos((18 + k * 72) * Math.PI / 180) * vs.size, Math.sin((18 + k * 72) * Math.PI / 180) * vs.size);
          ctx.lineTo(Math.cos((54 + k * 72) * Math.PI / 180) * (vs.size / 2.2), Math.sin((54 + k * 72) * Math.PI / 180) * (vs.size / 2.2));
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        vs.y += vs.speedY;
        vs.x += vs.speedX;
        vs.angle += vs.spinSpeed;

        if (vs.y > h + 20) {
          vs.y = -20;
          vs.x = Math.random() * w;
        }
      });
    }
  }
}

/* ==========================================
   PART 5: MAIN GAME COORDINATOR
   ========================================== */

class MagicGameCoordinator {
  constructor() {
    // State values with default fallbacks (Local Storage loaded below)
    this.gems = 500;
    this.level = 1;
    this.hints = 2;
    this.activeMode = 'wordsearch';
    
    this.questWordsProgress = 6;
    this.questMazeProgress = 6;
    this.questMemoryProgress = 1;

    this.leaderboardScore = 5000;
    this.chestCooldown = false;
    this.chestClicks = 0;

    // Equipped / Unlocked wizards shop
    this.unlockedWizards = ['none']; 
    this.equippedWizard = 'none'; // 'none', 'merlin', 'gandalf', 'dumbledore'
    
    // Achievements states: 'locked', 'ready', 'claimed'
    this.achievements = {
      words: 'locked',
      speed: 'locked',
      chest: 'locked'
    };

    // Timer variables
    this.timerInterval = null;
    this.timeLeft = 45;

    // Cache elements
    this.screens = {
      loading: document.getElementById('loading-screen'),
      play: document.getElementById('play-screen'),
      store: document.getElementById('store-screen'),
      bank: document.getElementById('bank-screen'),
      quests: document.getElementById('quests-screen'),
      social: document.getElementById('social-screen')
    };

    this.navTabs = document.querySelectorAll('.nav-tab');
    this.victoryModal = document.getElementById('victory-modal');
    this.settingsModal = document.getElementById('settings-modal');
    this.defeatModal = document.getElementById('defeat-modal');
    
    // Gnome Guide variables
    this.gnomeGuide = document.getElementById('gnome-guide-container');
    this.gnomeSpeech = document.getElementById('gnome-speech-text');

    // Instantiate game engines
    this.wordSearch = new WordSearchGame(
      'wordsearch-board-holder', 
      () => this.handleLevelComplete(),
      (e, shake) => this.handleGridInteraction(e, shake)
    );
    this.maze = new MazeGame(
      'maze-board-holder', 
      () => this.handleLevelComplete(),
      () => this.handleMazeError()
    );
    this.memory = new MemoryMatchGame(
      'memory-board-holder', 
      () => this.handleLevelComplete(),
      (e, shake) => this.handleGridInteraction(e, shake)
    );

    this.loadState();
    this.starfield = new MagicalBackgroundStarfield('magical-bg-canvas');
    this.speechTimeout = null;
    this.init();
  }

  init() {
    this.updateUI();
    this.bindEvents();
    this.startLoading();
  }

  loadState() {
    try {
      const saved = localStorage.getItem('wizard_quests_save_state');
      if (saved) {
        const state = JSON.parse(saved);
        this.gems = state.gems ?? 500;
        this.level = state.level ?? 1;
        this.hints = state.hints ?? 2;
        this.questWordsProgress = state.questWordsProgress ?? 6;
        this.questMazeProgress = state.questMazeProgress ?? 6;
        this.questMemoryProgress = state.questMemoryProgress ?? 1;
        this.leaderboardScore = state.leaderboardScore ?? 5000;
        this.chestClicks = state.chestClicks ?? 0;
        this.unlockedWizards = state.unlockedWizards ?? ['none'];
        this.equippedWizard = state.equippedWizard ?? 'none';
        this.achievements = state.achievements ?? { words: 'locked', speed: 'locked', chest: 'locked' };
      }
    } catch (e) {
      console.warn("Could not load save state from local storage", e);
    }
  }

  saveState() {
    try {
      const state = {
        gems: this.gems,
        level: this.level,
        hints: this.hints,
        questWordsProgress: this.questWordsProgress,
        questMazeProgress: this.questMazeProgress,
        questMemoryProgress: this.questMemoryProgress,
        leaderboardScore: this.leaderboardScore,
        chestClicks: this.chestClicks,
        unlockedWizards: this.unlockedWizards,
        equippedWizard: this.equippedWizard,
        achievements: this.achievements
      };
      localStorage.setItem('wizard_quests_save_state', JSON.stringify(state));
    } catch (e) {
      console.warn("Could not save state to local storage", e);
    }
  }

  startLoading() {
    const progressBar = document.getElementById('loading-progress');
    let progress = 0;

    const interval = setInterval(() => {
      progress += Math.random() * 15 + 5;
      if (progress >= 100) {
        progress = 100;
        progressBar.style.width = '100%';
        clearInterval(interval);
        
        setTimeout(() => {
          this.showScreen('play-screen');
          this.showGnomeGuide("Welcome apprentice! Tap and drag adjacent letters to spell words!");
        }, 500);
      } else {
        progressBar.style.width = `${progress}%`;
      }
    }, 120);
  }

  startActiveGame() {
    this.stopTimer();
    
    // Character Timer Modifier
    let baseTime = 45;
    if (this.equippedWizard === 'merlin') baseTime = 55;
    else if (this.equippedWizard === 'gandalf') baseTime = 60;
    
    this.timeLeft = baseTime;
    this.maxTime = baseTime;
    this.updateTimerUI();

    if (this.activeMode === 'wordsearch') {
      this.wordSearch.startLevel(this.level);
    } else if (this.activeMode === 'maze') {
      this.maze.start();
    } else if (this.activeMode === 'memory') {
      this.memory.start();
    }
    
    this.startTimer();
  }

  showScreen(screenId) {
    this.stopTimer();

    // Hide screens
    Object.keys(this.screens).forEach(key => {
      this.screens[key].classList.remove('active');
    });

    const targetScreen = document.getElementById(screenId);
    if (targetScreen) targetScreen.classList.add('active');

    // Update bottom nav
    this.navTabs.forEach(tab => {
      if (tab.dataset.target === screenId) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    const timerContainer = document.getElementById('game-timer-container');

    if (screenId === 'play-screen') {
      timerContainer.classList.remove('hidden');
      document.getElementById('wordsearch-board-holder').classList.add('hidden');
      document.getElementById('maze-board-holder').classList.add('hidden');
      document.getElementById('memory-board-holder').classList.add('hidden');
      
      const banner = document.querySelector('.target-word-banner');

      if (this.activeMode === 'wordsearch') {
        document.getElementById('wordsearch-board-holder').classList.remove('hidden');
        banner.classList.remove('hidden');
      } else if (this.activeMode === 'maze') {
        document.getElementById('maze-board-holder').classList.remove('hidden');
        banner.classList.add('hidden');
      } else if (this.activeMode === 'memory') {
        document.getElementById('memory-board-holder').classList.remove('hidden');
        banner.classList.add('hidden');
      }
      this.startActiveGame();
    } else {
      timerContainer.classList.add('hidden');
    }

    // Gnome guide popups based on screen selection
    if (screenId === 'store-screen') {
      this.showGnomeGuide("Unlock legendary Wizards in the store to get time extensions and double chest rewards!");
      this.showCompanionSpeech("Looking for advanced magical items?", 2500);
    } else if (screenId === 'quests-screen') {
      this.showGnomeGuide("Complete active quests and claim achievements for bonus gems!");
      this.showCompanionSpeech("Let's review our magical trials scroll.", 2500);
    } else if (screenId === 'social-screen') {
      this.showGnomeGuide("Spin the Daily Magic Wheel to win free gems and items, and check your leaderboard standing!");
      this.showCompanionSpeech("Let the stars decide our fortune!", 2500);
    } else if (screenId === 'bank-screen') {
      this.showCompanionSpeech("A wizard must manage gold carefully.", 2500);
    } else if (screenId === 'play-screen') {
      this.showCompanionSpeech("Cast your spell, apprentice!", 2500);
    }
  }

  showGnomeGuide(text) {
    this.gnomeSpeech.textContent = text;
    this.gnomeGuide.classList.remove('hidden');
  }

  showCompanionSpeech(text, duration = 3000) {
    const bubble = document.querySelector('.companion-speech-bubble');
    const speechText = document.getElementById('companion-speech-text');
    if (bubble && speechText) {
      speechText.textContent = text;
      bubble.classList.remove('hidden');
      
      if (this.speechTimeout) clearTimeout(this.speechTimeout);
      this.speechTimeout = setTimeout(() => {
        bubble.classList.add('hidden');
      }, duration);
    }
  }

  animateCompanionStaff() {
    const staff = document.querySelector('.wiz-staff');
    if (staff) {
      staff.classList.add('wave');
      setTimeout(() => staff.classList.remove('wave'), 600);
    }
  }

  // Particle System
  spawnParticles(clientX, clientY) {
    const container = document.getElementById('game-container');
    const containerRect = container.getBoundingClientRect();

    // Spawn 12 spark particles
    for (let i = 0; i < 12; i++) {
      const p = document.createElement('div');
      p.className = 'particle-effect';

      const x = clientX - containerRect.left;
      const y = clientY - containerRect.top;

      p.style.left = `${x}px`;
      p.style.top = `${y}px`;

      // Set random trajectories and colors
      const tx = (Math.random() * 120 - 60);
      const ty = (Math.random() * 120 - 60);
      p.style.setProperty('--tx', `${tx}px`);
      p.style.setProperty('--ty', `${ty}px`);

      const colors = ['#ffd700', '#00f0ff', '#e040ff', '#ff8c00', '#ba68c8'];
      p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

      container.appendChild(p);

      // Remove node after animation
      setTimeout(() => p.remove(), 800);
    }
  }

  // Screen Shake feedback
  triggerScreenShake() {
    const container = document.getElementById('game-container');
    container.classList.add('screen-shake');
    setTimeout(() => container.classList.remove('screen-shake'), 300);
  }

  handleGridInteraction(e, shake) {
    if (shake) {
      this.triggerScreenShake();
      this.showCompanionSpeech("Oh no! The spell broke.", 2500);
    } else if (e) {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      this.spawnParticles(clientX, clientY);
      this.animateCompanionStaff();
    }
  }

  handleMazeError() {
    audio.playError();
    this.triggerScreenShake();
    this.showCompanionSpeech("Watch the maze walls!", 2000);
  }

  // Timer Countdown Loops
  startTimer() {
    const fill = document.getElementById('game-timer-fill');
    fill.classList.remove('warning');
    
    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      this.updateTimerUI();

      if (this.timeLeft === 15) {
        this.showCompanionSpeech("Hurry! Mana is running out!", 2000);
      }

      if (this.timeLeft <= 10) {
        fill.classList.add('warning');
        if (this.timeLeft === 7) {
          this.showCompanionSpeech("Focus, apprentice!", 2000);
        }
      }

      if (this.timeLeft <= 0) {
        this.stopTimer();
        audio.playDefeat();
        this.showCompanionSpeech("The spell collapsed!", 3000);
        this.defeatModal.classList.remove('hidden');
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  updateTimerUI() {
    const fill = document.getElementById('game-timer-fill');
    const text = document.getElementById('game-timer-text');
    
    const percentage = (this.timeLeft / this.maxTime) * 100;
    fill.style.width = `${percentage}%`;
    text.textContent = `00:${this.timeLeft.toString().padStart(2, '0')}`;
  }

  // Achievement checking routines
  checkAchievements() {
    // 1. Word Wizard (level >= 5)
    if (this.level >= 5 && this.achievements.words === 'locked') {
      this.achievements.words = 'ready';
    }
    // 2. Speed Mage (completed level with time > 20s)
    // Checked dynamically in handleLevelComplete

    // 3. Chest Hunter (chest clicks >= 3)
    if (this.chestClicks >= 3 && this.achievements.chest === 'locked') {
      this.achievements.chest = 'ready';
    }

    this.saveState();
  }

  updateUI() {
    document.getElementById('player-gems-display').textContent = this.gems;
    document.getElementById('hint-count-badge').textContent = this.hints;
    document.getElementById('header-level-num').textContent = `L${this.level}`;
    
    const offset = 88 - (88 * (this.questWordsProgress / 9));
    document.getElementById('header-progress-ring').style.strokeDashoffset = offset;

    // Wizard Companion Skin Sync
    const companion = document.getElementById('wizard-companion');
    if (companion) {
      companion.className = `skin-${this.equippedWizard}`;
    }

    // Progress elements
    document.getElementById('quest-words-text').textContent = `${this.questWordsProgress}/9`;
    document.getElementById('quest-words-progress').style.width = `${(this.questWordsProgress / 9) * 100}%`;

    document.getElementById('quest-maze-text').textContent = `${this.questMazeProgress}/15`;
    document.getElementById('quest-maze-progress').style.width = `${(this.questMazeProgress / 15) * 100}%`;

    document.getElementById('quest-memory-text').textContent = `${this.questMemoryProgress}/4`;
    document.getElementById('quest-memory-progress').style.width = `${(this.questMemoryProgress / 4) * 100}%`;

    document.getElementById('user-leaderboard-score').textContent = this.leaderboardScore.toLocaleString();

    // Characters Card states
    const wizards = ['merlin', 'gandalf', 'dumbledore'];
    wizards.forEach(w => {
      const card = document.getElementById(`char-card-${w}`);
      const btn = card.querySelector('.char-buy-btn');

      if (this.equippedWizard === w) {
        card.classList.add('active-equipped');
        btn.textContent = 'Active';
        btn.className = 'char-buy-btn equipped';
      } else if (this.unlockedWizards.includes(w)) {
        card.classList.remove('active-equipped');
        btn.textContent = 'Equip';
        btn.className = 'char-buy-btn unlocked';
      } else {
        card.classList.remove('active-equipped');
        btn.textContent = `Buy ${btn.dataset.price}💎`;
        btn.className = 'char-buy-btn';
      }
    });

    // Achievements Button states
    const achs = ['words', 'speed', 'chest'];
    achs.forEach(a => {
      const btn = document.getElementById(`ach-claim-${a}`);
      const status = this.achievements[a];

      if (status === 'claimed') {
        btn.textContent = 'Claimed';
        btn.className = 'ach-claim-btn claimed';
      } else if (status === 'ready') {
        btn.textContent = `Claim ${btn.dataset.reward}💎`;
        btn.className = 'ach-claim-btn ready-to-claim';
      } else {
        btn.textContent = `Claim ${btn.dataset.reward}💎`;
        btn.className = 'ach-claim-btn locked';
      }
    });
  }

  bindEvents() {
    this.navTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        audio.playClick();
        this.showScreen(tab.dataset.target);
      });
    });

    // Gnome dialog close
    document.getElementById('gnome-guide-close').addEventListener('click', () => {
      audio.playClick();
      this.gnomeGuide.classList.add('hidden');
    });

    // Shaking Magic Chest
    const chestBtn = document.getElementById('magic-chest-btn');
    const floatText = document.getElementById('chest-floating-text');
    chestBtn.addEventListener('click', () => {
      if (this.chestCooldown) {
        audio.playError();
        return;
      }

      this.chestCooldown = true;
      this.chestClicks++;
      audio.playBuy();

      // Chest Reward Dumbledore Multiplier (+200 gems instead of +100)
      const claimAmount = this.equippedWizard === 'dumbledore' ? 200 : 100;
      this.gems += claimAmount;
      floatText.textContent = `+${claimAmount}`;
      
      this.checkAchievements();
      this.updateUI();

      // Floating particles on chest reward
      const btnRect = chestBtn.getBoundingClientRect();
      this.spawnParticles(btnRect.left + btnRect.width/2, btnRect.top + btnRect.height/2);

      floatText.classList.remove('hidden');
      chestBtn.classList.remove('shaking');
      chestBtn.classList.add('cooldown');

      setTimeout(() => floatText.classList.add('hidden'), 1000);

      // Cooldown reset
      setTimeout(() => {
        this.chestCooldown = false;
        chestBtn.classList.add('shaking');
        chestBtn.classList.remove('cooldown');
      }, 30000);
    });

    // Character Purchase and Equip
    const charBuyButtons = document.querySelectorAll('.char-buy-btn');
    charBuyButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const charName = btn.dataset.char;
        const price = parseInt(btn.dataset.price);

        if (this.unlockedWizards.includes(charName)) {
          // Equip Character
          this.equippedWizard = charName;
          audio.playClick();
          this.updateUI();
          this.saveState();
          this.showGnomeGuide(`Hero Equipped! ${charName.charAt(0).toUpperCase() + charName.slice(1)} stats successfully applied.`);
        } else {
          // Purchase Character
          if (this.gems >= price) {
            this.gems -= price;
            this.unlockedWizards.push(charName);
            this.equippedWizard = charName;
            audio.playBuy();
            this.updateUI();
            this.saveState();
            this.showGnomeGuide(`Hero Unlocked! Equipped ${charName.charAt(0).toUpperCase() + charName.slice(1)}.`);
          } else {
            audio.playError();
            this.triggerScreenShake();
            alert("Not enough gems! Claim sets in the Bank or win levels.");
          }
        }
      });
    });

    // Achievements Claim buttons
    const achClaimButtons = document.querySelectorAll('.ach-claim-btn');
    achClaimButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const achId = btn.dataset.ach;
        const reward = parseInt(btn.dataset.reward);

        if (this.achievements[achId] === 'ready') {
          this.achievements[achId] = 'claimed';
          this.gems += reward;
          audio.playBuy();
          this.updateUI();
          this.saveState();
          alert(`Achievement claimed! Rewarded +${reward} Gems.`);
        }
      });
    });

    // Settings
    document.getElementById('settings-btn').addEventListener('click', () => {
      audio.playClick();
      this.settingsModal.classList.remove('hidden');
    });

    document.getElementById('settings-close-btn').addEventListener('click', () => {
      audio.playClick();
      this.settingsModal.classList.add('hidden');
    });

    const soundToggle = document.getElementById('music-toggle-btn');
    soundToggle.addEventListener('click', () => {
      const isMuted = audio.toggleMute();
      soundToggle.textContent = isMuted ? 'OFF' : 'ON';
      if (isMuted) {
        soundToggle.classList.add('off');
      } else {
        soundToggle.classList.remove('off');
      }
      audio.playClick();
    });

    // Hints
    document.getElementById('booster-hint-btn').addEventListener('click', () => {
      if (this.activeMode !== 'wordsearch') {
        audio.playError();
        return;
      }
      if (this.hints > 0) {
        const revealed = this.wordSearch.revealHint();
        if (revealed) {
          this.hints--;
          this.updateUI();
          this.saveState();
        }
      } else {
        audio.playError();
        this.triggerScreenShake();
        alert("Not enough reveal hints! Get more in the Store.");
      }
    });

    document.getElementById('booster-basket-btn').addEventListener('click', () => {
      audio.playClick();
      this.showScreen('store-screen');
    });

    // Store boosters
    const buyButtons = document.querySelectorAll('.buy-btn');
    buyButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const itemType = btn.dataset.item;
        const price = parseInt(btn.dataset.price);

        if (this.gems >= price) {
          this.gems -= price;
          audio.playBuy();
          if (itemType === 'hint') this.hints++;
          this.updateUI();
          this.saveState();
          alert(`Successfully purchased item!`);
        } else {
          audio.playError();
          this.triggerScreenShake();
          alert("Not enough gems! Visit the Bank to get more.");
        }
      });
    });

    // Bank Claim
    const priceButtons = document.querySelectorAll('.pack-price-btn');
    priceButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const gemsReward = parseInt(btn.dataset.gems);
        const hintsReward = parseInt(btn.dataset.hints);
        this.gems += gemsReward;
        this.hints += hintsReward;
        audio.playBuy();
        this.updateUI();
        this.saveState();
        alert(`Simulated Transaction: Added ${gemsReward} Gems and ${hintsReward} Hints!`);
      });
    });

    // Quests buttons
    document.getElementById('quest-words-btn').addEventListener('click', () => {
      audio.playClick();
      this.activeMode = 'wordsearch';
      this.showScreen('play-screen');
    });

    document.getElementById('quest-maze-btn').addEventListener('click', () => {
      audio.playClick();
      this.activeMode = 'maze';
      this.showScreen('play-screen');
    });

    document.getElementById('quest-memory-btn').addEventListener('click', () => {
      audio.playClick();
      this.activeMode = 'memory';
      this.showScreen('play-screen');
    });

    // Victory Screen controls
    document.getElementById('victory-restart-btn').addEventListener('click', () => {
      audio.playClick();
      if (this.starfield) this.starfield.setVictoryMode(false);
      this.victoryModal.classList.add('hidden');
      this.startActiveGame();
    });

    document.getElementById('victory-next-btn').addEventListener('click', () => {
      audio.playClick();
      if (this.starfield) this.starfield.setVictoryMode(false);
      this.victoryModal.classList.add('hidden');
      this.leaderboardScore += 1000;

      if (this.activeMode === 'wordsearch') {
        if (this.questWordsProgress < 9) {
          this.questWordsProgress++;
        } else {
          this.questWordsProgress = 1;
        }
        this.level++;
        this.showScreen('play-screen');
      } else if (this.activeMode === 'maze') {
        if (this.questMazeProgress < 15) {
          this.questMazeProgress++;
        }
        this.showScreen('quests-screen');
      } else if (this.activeMode === 'memory') {
        if (this.questMemoryProgress < 4) {
          this.questMemoryProgress++;
        }
        this.showScreen('quests-screen');
      }

      this.checkAchievements();
      this.updateUI();
      this.saveState();
    });

    // Defeat/Timeout Modal retry button
    document.getElementById('defeat-retry-btn').addEventListener('click', () => {
      audio.playClick();
      this.defeatModal.classList.add('hidden');
      this.startActiveGame();
    });

    // Conic Daily Spin Wheel
    const spinBtn = document.getElementById('spin-btn');
    const wheel = document.getElementById('magic-wheel');
    const pointer = document.querySelector('.wheel-pointer');
    spinBtn.addEventListener('click', () => {
      audio.playClick();
      spinBtn.disabled = true;

      const slice = Math.floor(Math.random() * 6);
      const rotation = 360 * 5 + (slice * 60) + 30;

      this.showCompanionSpeech("May the stars guide the spin!", 2500);

      let currentRotation = 0;
      let start = null;
      const duration = 3000;
      let lastTickAngle = 0;

      const animateWheel = (timestamp) => {
        if (!start) start = timestamp;
        const elapsed = timestamp - start;
        const progress = Math.min(elapsed / duration, 1);
        
        // Cubic ease-out
        const easeOut = 1 - Math.pow(1 - progress, 3);
        currentRotation = easeOut * rotation;
        wheel.style.transform = `rotate(${currentRotation}deg)`;

        // Visual peg click/bend physics: a sector is every 60 degrees
        if (Math.floor(currentRotation / 60) > Math.floor(lastTickAngle / 60)) {
          if (pointer) {
            pointer.classList.add('peg-tick');
            setTimeout(() => pointer.classList.remove('peg-tick'), 50);
          }
          audio.playClick();
          lastTickAngle = currentRotation;
        }

        if (progress < 1) {
          requestAnimationFrame(animateWheel);
        } else {
          // Completed spin
          audio.playBuy();
          
          let rewardText = '';
          if (slice === 0) {
            this.gems += 50;
            rewardText = "+50 Gems";
          } else if (slice === 1) {
            this.gems += 100;
            rewardText = "+100 Gems";
          } else if (slice === 2) {
            this.hints += 2;
            rewardText = "+2 Hints";
          } else if (slice === 3) {
            this.gems += 200;
            rewardText = "+200 Gems";
          } else if (slice === 4) {
            this.hints += 5;
            rewardText = "+5 Hints";
          } else if (slice === 5) {
            this.gems += 300;
            rewardText = "+300 Gems";
          }

          this.updateUI();
          this.saveState();
          
          this.showCompanionSpeech(`Superb! You won ${rewardText}!`, 3000);
          alert(`Magical Reward: You won ${rewardText}!`);

          wheel.style.transform = `rotate(${rotation % 360}deg)`;
          spinBtn.disabled = false;
        }
      };

      requestAnimationFrame(animateWheel);
    });

    // Audio Resumers
    const initCtx = () => {
      audio.init();
      audio.resume();
    };
    window.addEventListener('click', initCtx, { once: true });
    window.addEventListener('touchstart', initCtx, { once: true });
  }

  handleLevelComplete() {
    this.stopTimer();

    // Check Speed Mage Achievement (>20s remaining)
    if (this.timeLeft > 20 && this.achievements.speed === 'locked') {
      this.achievements.speed = 'ready';
    }

    this.checkAchievements();
    this.updateUI();
    this.saveState();

    // Trigger starfield canvas victory confetti
    if (this.starfield) {
      this.starfield.setVictoryMode(true);
    }

    this.showCompanionSpeech("Magnificent casting! Open the chest!", 4000);

    // Reset stars to hidden
    const stars = [
      document.getElementById('victory-star-1'),
      document.getElementById('victory-star-2'),
      document.getElementById('victory-star-3')
    ];
    stars.forEach(s => {
      if (s) s.classList.remove('pop-active');
    });

    // Sequential pop-in animations with ascending chords
    setTimeout(() => {
      if (stars[0]) stars[0].classList.add('pop-active');
      audio.playClick();
    }, 500);

    setTimeout(() => {
      if (stars[1]) stars[1].classList.add('pop-active');
      audio.playBuy();
    }, 900);

    setTimeout(() => {
      if (stars[2]) stars[2].classList.add('pop-active');
      audio.playVictory();
    }, 1300);

    // Setup interactive chest claim
    const chestContainer = document.getElementById('victory-chest-container');
    const chest = document.getElementById('victory-chest');
    const victoryActions = document.querySelector('.victory-actions');

    if (chestContainer && chest && victoryActions) {
      chestContainer.classList.remove('hidden');
      chest.classList.remove('open');
      victoryActions.classList.add('hidden');
      
      const onChestClaim = () => {
        chest.classList.add('open');
        audio.playBuy();

        // Spawn gold explosion particles
        const rect = chest.getBoundingClientRect();
        for (let i = 0; i < 25; i++) {
          this.spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }

        const rewardGems = this.equippedWizard === 'dumbledore' ? 300 : 150;
        this.gems += rewardGems;

        // Show floating text
        const scoreEl = document.querySelector('.victory-score');
        if (scoreEl) {
          const floatReward = document.createElement('div');
          floatReward.className = 'floating-gain-text';
          floatReward.textContent = `+${rewardGems}💎`;
          floatReward.style.left = '50%';
          floatReward.style.top = '40%';
          scoreEl.appendChild(floatReward);
          setTimeout(() => floatReward.remove(), 1200);
        }

        this.updateUI();
        this.saveState();

        setTimeout(() => {
          chestContainer.classList.add('hidden');
          victoryActions.classList.remove('hidden');
        }, 1200);
      };

      chestContainer.addEventListener('click', onChestClaim, { once: true });
    }

    this.victoryModal.classList.remove('hidden');
  }
}

// Instantiate coordinator on DOM ready
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    new MagicGameCoordinator();
  });
} else {
  new MagicGameCoordinator();
}
