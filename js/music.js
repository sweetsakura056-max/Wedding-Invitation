/**
 * Unobtrusive Background Wedding Music Controller
 * - Starts playback ONLY after guest interaction.
 * - Plays user-provided audio file if configured in wedding-data.js (`music.audioSrc`).
 * - Otherwise synthesizes a gentle, royalty-free Indian Raag Bhupali tanpura & flute/shehnai ambience.
 * - Supports seamless Pause / Resume across header and floating buttons.
 */

export class WeddingMusicController {
  constructor(config, i18n) {
    this.audioSrc = config.music?.audioSrc || null;
    this.i18n = i18n;

    this.isPlaying = false;
    this.userPaused = false;
    this.usingHtmlAudio = false;
    this.audioEl = null;

    // Web Audio API synth state
    this.audioCtx = null;
    this.masterGain = null;
    this.droneNodes = [];
    this.melodyTimer = null;
    this.noteIndex = 0;

    this.buttons = [
      document.getElementById('headerMusicBtn'),
      document.getElementById('floatingMusicBtn'),
    ].filter(Boolean);
  }

  init() {
    this.buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.isPlaying) {
          this.pause(true);
        } else {
          this.play();
        }
      });
    });

    this.i18n.onChange(() => this.syncUI());
    this.syncUI();
  }

  startAfterInteraction() {
    if (this.userPaused || this.isPlaying) return;
    this.play();
  }

  async play() {
    this.userPaused = false;

    if (this.audioSrc) {
      const ok = await this.playHtmlAudio();
      if (ok) {
        this.isPlaying = true;
        this.syncUI();
        return;
      }
    }

    this.playSynthAmbience();
    this.isPlaying = true;
    this.syncUI();
  }

  pause(byUser = false) {
    if (byUser) {
      this.userPaused = true;
    }

    if (this.usingHtmlAudio && this.audioEl) {
      this.audioEl.pause();
    }

    if (this.audioCtx && this.audioCtx.state === 'running') {
      this.audioCtx.suspend();
    }

    this.isPlaying = false;
    this.syncUI();
  }

  stopAndReset() {
    this.userPaused = true;

    if (this.usingHtmlAudio && this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
    }

    if (this.audioCtx && this.audioCtx.state === 'running') {
      this.audioCtx.suspend();
    }
    this.noteIndex = 0;
    this.userPaused = false;

    this.isPlaying = false;
    this.syncUI();
  }

  attachAudioListeners(audio) {
    if (audio._listenersAttached) return;
    audio._listenersAttached = true;

    const restartLoop = () => {
      if (this.userPaused) return;
      try {
        audio.currentTime = 0;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            this.isPlaying = true;
            this.syncUI();
          }).catch(() => {
            this.isPlaying = false;
            this.syncUI();
          });
        }
      } catch {
        this.isPlaying = false;
        this.syncUI();
      }
    };

    // Explicit ended fallback in case the browser skips native `loop` on .mpeg containers
    audio.addEventListener('ended', restartLoop);

    // Some browsers fire `pause` instead of `ended` at the end of a track
    audio.addEventListener('pause', () => {
      if (this.userPaused) return;
      const atTrackEnd =
        audio.ended ||
        (Number.isFinite(audio.duration) &&
          audio.duration > 0 &&
          audio.currentTime >= audio.duration - 0.35);

      if (atTrackEnd) {
        restartLoop();
      } else {
        this.isPlaying = false;
        this.syncUI();
      }
    });

    audio.addEventListener('play', () => {
      if (!this.usingHtmlAudio) return;
      this.isPlaying = true;
      this.syncUI();
    });
  }

  async playHtmlAudio() {
    try {
      if (!this.audioEl) {
        this.audioEl = new Audio(this.audioSrc);
        this.audioEl.loop = true;
        this.audioEl.preload = 'auto';
        this.audioEl.volume = 0.45;
        this.attachAudioListeners(this.audioEl);
      }
      if (
        Number.isFinite(this.audioEl.duration) &&
        this.audioEl.duration > 0 &&
        this.audioEl.currentTime >= this.audioEl.duration - 0.2
      ) {
        this.audioEl.currentTime = 0;
      }
      await this.audioEl.play();
      this.usingHtmlAudio = true;
      if (this.melodyTimer) {
        window.clearInterval(this.melodyTimer);
        this.melodyTimer = null;
      }
      return true;
    } catch {
      this.usingHtmlAudio = false;
      return false;
    }
  }

  playSynthAmbience() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.audioCtx) {
      this.audioCtx = new AudioCtx();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = 0.08;
      this.masterGain.connect(this.audioCtx.destination);

      this.startTanpuraDrone();
      this.startRaagBhupaliLoop();
    } else if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  startTanpuraDrone() {
    // Gentle Sa (C4 = 261.63Hz), Pa (G3 = 196Hz), lower Sa (C3 = 130.81Hz)
    const freqs = [130.81, 196.0, 261.63];
    freqs.forEach((freq, idx) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = idx === 0 ? 0.16 : 0.07;

      // Soft lowpass to keep tone warm and non-intrusive
      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 650;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      this.droneNodes.push(osc);
    });
  }

  startRaagBhupaliLoop() {
    // Raag Bhupali (Sa Re Ga Pa Dha Sa') gentle frequencies in Hz
    const phrase = [
      261.63, // Sa
      293.66, // Re
      329.63, // Ga
      392.00, // Pa
      440.00, // Dha
      523.25, // Sa'
      440.00, // Dha
      392.00, // Pa
      329.63, // Ga
      293.66, // Re
      261.63, // Sa
      392.00, // Pa
      329.63, // Ga
      293.66, // Re
    ];

    const triggerNote = () => {
      if (!this.audioCtx || this.audioCtx.state !== 'running') return;

      const now = this.audioCtx.currentTime;
      const freq = phrase[this.noteIndex % phrase.length];
      this.noteIndex += 1;

      const osc = this.audioCtx.createOscillator();
      const harmonic = this.audioCtx.createOscillator();
      const filter = this.audioCtx.createBiquadFilter();
      const env = this.audioCtx.createGain();

      // Warm flute/shehnai-inspired blended waveform
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);

      const harmonicGain = this.audioCtx.createGain();
      harmonicGain.gain.value = 0.18;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.32, now + 0.45);
      env.gain.exponentialRampToValueAtTime(0.001, now + 2.35);

      osc.connect(filter);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 2.45);
      harmonic.stop(now + 2.45);
    };

    triggerNote();
    this.melodyTimer = window.setInterval(triggerNote, 2100);
  }

  syncUI() {
    const labelText = this.isPlaying
      ? this.i18n.t('musicPauseLabel')
      : this.i18n.t('musicPlayLabel');
    const ariaText = this.isPlaying
      ? this.i18n.t('musicOnAria')
      : this.i18n.t('musicOffAria');

    this.buttons.forEach((btn) => {
      btn.classList.toggle('is-playing', this.isPlaying);
      btn.setAttribute('aria-pressed', this.isPlaying ? 'true' : 'false');
      btn.setAttribute('aria-label', ariaText);
      const labelSpan = btn.querySelector('.music-label, .floating-music-text');
      if (labelSpan) {
        labelSpan.textContent = labelText;
      }
    });
  }
}
