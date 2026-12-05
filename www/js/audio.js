// Offline Web Audio API Sound Effects + Speech Synthesis (TTS)
class SoundManager {
  constructor() {
    this.muted = localStorage.getItem('etq_muted') === 'true';
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('etq_muted', String(this.muted));
    if (this.muted && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    return this.muted;
  }

  playTone(freq, type = 'sine', duration = 0.15, delay = 0, gainVal = 0.18) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playPop() {
    this.playTone(520, 'sine', 0.08, 0, 0.15);
    this.playTone(680, 'sine', 0.08, 0.04, 0.12);
  }

  playDrop() {
    this.playTone(420, 'triangle', 0.11, 0, 0.16);
  }

  playSuccess() {
    this.playTone(523.25, 'triangle', 0.16, 0, 0.2);
    this.playTone(659.25, 'triangle', 0.16, 0.11, 0.2);
    this.playTone(783.99, 'triangle', 0.26, 0.22, 0.22);
    this.playTone(1046.5, 'sine', 0.32, 0.34, 0.2);
  }

  playBoing() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.28);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.54, 0.68];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', 0.24, times[idx], 0.22);
    });
  }

  speak(text) {
    if (this.muted) return;
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.92;
    utter.pitch = 1.08;
    window.speechSynthesis.speak(utter);
  }
}

window.soundFX = new SoundManager();