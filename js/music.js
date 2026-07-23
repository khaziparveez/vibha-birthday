/**
 * Premium Cinematic Birthday Animation - Web Audio API Sound Engine
 * Author: Antigravity
 * Co-developed with the USER.
 * 
 * Provides:
 * - Dynamic, ambient background music (dreamy piano sequence)
 * - Procedural sound effects (no external MP3 asset dependencies)
 * - Volume control and mute capability
 */

class BirthdayAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.delayFeedback = null;
    
    this.isMuted = false;
    this.isPlayingMusic = false;
    this.musicInterval = null;
    this.ambientNodes = [];
    this.noiseBuffer = null;
    
    // Sequence state for ambient piano melody
    this.currentStep = 0;
    this.tempo = 70; // BPM
    
    // Configuration options
    this.pianoNotes = [
      // Slow ambient chords & melody references (A minor -> F Major -> C Major -> G Major)
      // Array structure: { note: NameOrFreq, timeOffset: beats, duration: beats, velocity: 0-1 }
      // Measure 1: A minor ambient chords
      { note: 'A2', time: 0, dur: 4, vel: 0.35 },
      { note: 'E3', time: 0.5, dur: 3.5, vel: 0.3 },
      { note: 'A3', time: 1, dur: 3, vel: 0.25 },
      { note: 'C4', time: 2, dur: 2, vel: 0.25 },
      { note: 'E4', time: 2.5, dur: 1.5, vel: 0.3 },
      { note: 'A4', time: 3, dur: 1, vel: 0.4 },
      
      // Measure 2: F Major ambient chords
      { note: 'F2', time: 4, dur: 4, vel: 0.35 },
      { note: 'C3', time: 4.5, dur: 3.5, vel: 0.3 },
      { note: 'F3', time: 5, dur: 3, vel: 0.25 },
      { note: 'A3', time: 6, dur: 2, vel: 0.25 },
      { note: 'C4', time: 6.5, dur: 1.5, vel: 0.3 },
      { note: 'F4', time: 7, dur: 1, vel: 0.4 },
      
      // Measure 3: C Major ambient chords
      { note: 'C2', time: 8, dur: 4, vel: 0.35 },
      { note: 'G3', time: 8.5, dur: 3.5, vel: 0.3 },
      { note: 'C4', time: 9, dur: 3, vel: 0.25 },
      { note: 'E4', time: 10, dur: 2, vel: 0.25 },
      { note: 'G4', time: 10.5, dur: 1.5, vel: 0.3 },
      { note: 'C5', time: 11, dur: 1, vel: 0.4 },
      
      // Measure 4: G Major ambient chords
      { note: 'G2', time: 12, dur: 4, vel: 0.35 },
      { note: 'D3', time: 12.5, dur: 3.5, vel: 0.3 },
      { note: 'G3', time: 13, dur: 3, vel: 0.25 },
      { note: 'B3', time: 14, dur: 2, vel: 0.25 },
      { note: 'D4', time: 14.5, dur: 1.5, vel: 0.3 },
      { note: 'B4', time: 15, dur: 1, vel: 0.4 }
    ];

    this.birthdayMelody = [
      // Ambient slow rendition of "Happy Birthday" starting at measure 5
      // Format: { note: string, time: beats, dur: beats, vel: float }
      { note: 'C3', time: 16, dur: 4, vel: 0.3 },
      { note: 'G3', time: 16.5, dur: 3.5, vel: 0.25 },
      { note: 'C4', time: 17, dur: 0.75, vel: 0.3 },
      { note: 'C4', time: 17.75, dur: 0.25, vel: 0.3 },
      { note: 'D4', time: 18, dur: 1, vel: 0.35 },
      { note: 'C4', time: 19, dur: 1, vel: 0.35 },
      { note: 'F4', time: 20, dur: 1.5, vel: 0.4 },
      { note: 'E4', time: 21.5, dur: 2.5, vel: 0.4 },

      { note: 'F2', time: 20, dur: 4, vel: 0.3 },
      { note: 'C3', time: 20.5, dur: 3.5, vel: 0.25 },

      { note: 'C4', time: 24, dur: 0.75, vel: 0.3 },
      { note: 'C4', time: 24.75, dur: 0.25, vel: 0.3 },
      { note: 'D4', time: 25, dur: 1, vel: 0.35 },
      { note: 'C4', time: 26, dur: 1, vel: 0.35 },
      { note: 'G4', time: 27, dur: 1.5, vel: 0.4 },
      { note: 'F4', time: 28.5, dur: 2.5, vel: 0.4 },

      { note: 'C2', time: 24, dur: 4, vel: 0.3 },
      { note: 'G3', time: 24.5, dur: 3.5, vel: 0.25 },

      { note: 'C4', time: 32, dur: 0.75, vel: 0.3 },
      { note: 'C4', time: 32.75, dur: 0.25, vel: 0.3 },
      { note: 'C5', time: 33, dur: 1, vel: 0.45 },
      { note: 'A4', time: 34, dur: 1, vel: 0.4 },
      { note: 'F4', time: 35, dur: 1, vel: 0.35 },
      { note: 'E4', time: 36, dur: 1, vel: 0.35 },
      { note: 'D4', time: 37, dur: 2, vel: 0.35 },

      { note: 'A2', time: 32, dur: 4, vel: 0.3 },
      { note: 'E3', time: 32.5, dur: 3.5, vel: 0.25 },
      { note: 'A3', time: 33, dur: 3, vel: 0.25 },

      { note: 'A#4', time: 40, dur: 0.75, vel: 0.4 },
      { note: 'A#4', time: 40.75, dur: 0.25, vel: 0.4 },
      { note: 'A4', time: 41, dur: 1, vel: 0.4 },
      { note: 'F4', time: 42, dur: 1, vel: 0.35 },
      { note: 'G4', time: 43, dur: 1.5, vel: 0.4 },
      { note: 'F4', time: 44.5, dur: 3.5, vel: 0.45 },

      { note: 'A#2', time: 40, dur: 4, vel: 0.3 },
      { note: 'F3', time: 40.5, dur: 3.5, vel: 0.25 },
      { note: 'C3', time: 43, dur: 4, vel: 0.3 },
      { note: 'G3', time: 43.5, dur: 3.5, vel: 0.25 }
    ];

    // Combine notes
    this.fullScore = [...this.pianoNotes, ...this.birthdayMelody];
    this.scoreDuration = 48; // Total beats in loop
  }

  /**
   * Initializes the AudioContext. Must be triggered via user gesture.
   */
  async init() {
    if (this.ctx) return;
    
    // Create Audio Context
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    // Create Master Gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    
    // Set up master delay effect for dreamy space
    this.delayNode = this.ctx.createDelay(2.0);
    this.delayNode.delayTime.setValueAtTime(0.45, this.ctx.currentTime);
    
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.setValueAtTime(0.4, this.ctx.currentTime);
    
    // Connect delay feedback loop
    this.masterGain.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode); // Feedback loop
    
    // Mix delay and direct signal
    const delayDryWet = this.ctx.createGain();
    delayDryWet.gain.setValueAtTime(0.25, this.ctx.currentTime);
    this.delayNode.connect(delayDryWet);
    
    this.masterGain.connect(this.ctx.destination);
    delayDryWet.connect(this.ctx.destination);
    
    // Generate white noise buffer
    this.createNoiseBuffer();
    
    // Start ambient sounds (wind & crickets)
    this.startAmbient();
  }

  /**
   * Generates a noise buffer used for SFX.
   */
  createNoiseBuffer() {
    const bufferSize = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  /**
   * Converts a note name (e.g., "A4", "C#3") into a frequency (Hz).
   */
  noteToFreq(note) {
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const match = note.match(/^([A-G]#?)(\d+)$/);
    if (!match) return 440;
    
    const keyName = match[1];
    const octave = parseInt(match[2]);
    let semitoneOffset = notes.indexOf(keyName);
    
    // Calculate MIDI note number (C0 is MIDI note 12)
    const midi = 12 + octave * 12 + semitoneOffset;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /**
   * Synthesizes a realistic piano-like tone.
   */
  playPianoNote(freq, startTime, duration, velocity = 0.5) {
    if (!this.ctx || this.isMuted) return;

    const time = startTime;
    
    // Multiple oscillators to create rich harmonic content
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();
    
    // Fundamental
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    
    // First overtone (octave)
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, time);
    
    // Second overtone (octave + fifth) - very subtle
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, time);

    // Gain nodes for voicing
    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    const g3 = this.ctx.createGain();
    
    g1.gain.setValueAtTime(velocity * 0.7, time);
    g2.gain.setValueAtTime(velocity * 0.25, time);
    g3.gain.setValueAtTime(velocity * 0.08, time);
    
    // Sound Envelope
    const noteGain = this.ctx.createGain();
    noteGain.gain.setValueAtTime(0, time);
    // Instant attack for piano strike
    noteGain.gain.linearRampToValueAtTime(1.0, time + 0.008);
    // Exponential decay/release
    noteGain.gain.setValueAtTime(1.0, time + 0.05);
    noteGain.gain.exponentialRampToValueAtTime(0.001, time + duration * 1.5);
    
    // Lowpass filter to simulate warmth over time (piano strings get warmer/darker as they decay)
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.2, time + duration);
    filter.Q.setValueAtTime(1, time);

    // Connections
    osc1.connect(g1);
    osc2.connect(g2);
    osc3.connect(g3);
    
    g1.connect(filter);
    g2.connect(filter);
    g3.connect(filter);
    
    filter.connect(noteGain);
    noteGain.connect(this.masterGain);

    // Start/Stop
    osc1.start(time);
    osc2.start(time);
    osc3.start(time);
    
    osc1.stop(time + duration * 1.6);
    osc2.stop(time + duration * 1.6);
    osc3.stop(time + duration * 1.6);
  }

  /**
   * Starts the background piano loops.
   */
  startMusic() {
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    
    const beatDuration = 60 / this.tempo;
    const lookAhead = 0.3; // schedule ahead by 300ms
    let nextNoteTime = this.ctx.currentTime + 0.2;
    let nextScheduleIndex = 0;
    
    const scheduler = () => {
      if (!this.isPlayingMusic) return;
      
      const currentTime = this.ctx.currentTime;
      
      while (nextNoteTime < currentTime + lookAhead) {
        // Schedule all events that happen at this absolute beat
        const currentBeatIndex = nextScheduleIndex % this.scoreDuration;
        
        // Find notes within the current beat window
        const notesToPlay = this.fullScore.filter(n => {
          return n.time >= currentBeatIndex && n.time < currentBeatIndex + 0.25;
        });
        
        notesToPlay.forEach(note => {
          const freq = typeof note.note === 'number' ? note.note : this.noteToFreq(note.note);
          // Calculate playback time relative to current playback anchor
          const playTime = nextNoteTime + (note.time - currentBeatIndex) * beatDuration;
          this.playPianoNote(freq, playTime, note.dur * beatDuration, note.vel);
        });
        
        nextScheduleIndex += 0.25; // Check every sixteenth note grid
        nextNoteTime += 0.25 * beatDuration;
      }
      
      this.musicInterval = setTimeout(scheduler, 50);
    };
    
    scheduler();
  }

  /**
   * Stops the background music.
   */
  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicInterval) {
      clearTimeout(this.musicInterval);
    }
  }

  /**
   * Starts ambient sounds (wind rustle and soft synth pad)
   */
  startAmbient() {
    if (!this.ctx || this.isMuted) return;

    // --- Scene 1 Ambient Wind Sound ---
    const windSource = this.ctx.createBufferSource();
    windSource.buffer = this.noiseBuffer;
    windSource.loop = true;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(300, this.ctx.currentTime);
    windFilter.Q.setValueAtTime(2, this.ctx.currentTime);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.04, this.ctx.currentTime);

    // Modulate wind cutoff using a low frequency oscillator (LFO) for wind gusts
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime); // very slow oscillation
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(150, this.ctx.currentTime); // sweep range

    lfo.connect(lfoGain);
    lfoGain.connect(windFilter.frequency);
    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.ctx.destination);

    lfo.start();
    windSource.start();

    // --- Soft Ambient Drone/Pad ---
    const droneOsc = this.ctx.createOscillator();
    droneOsc.type = 'sine';
    droneOsc.frequency.setValueAtTime(55, this.ctx.currentTime); // low A1 drone

    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(110, this.ctx.currentTime);

    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.12, this.ctx.currentTime);

    // LFO to modulate drone volume slightly (breathing effect)
    const droneLfo = this.ctx.createOscillator();
    droneLfo.type = 'sine';
    droneLfo.frequency.setValueAtTime(0.2, this.ctx.currentTime);
    const droneLfoGain = this.ctx.createGain();
    droneLfoGain.gain.setValueAtTime(0.03, this.ctx.currentTime);

    droneLfo.connect(droneLfoGain);
    droneLfoGain.connect(droneGain.gain);
    droneOsc.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(this.masterGain);

    droneOsc.start();
    droneLfo.start();

    // Store nodes to stop later if needed
    this.ambientNodes.push(windSource, lfo, droneOsc, droneLfo, windGain, droneGain);
  }

  /**
   * Stop all ambient sounds.
   */
  stopAmbient() {
    this.ambientNodes.forEach(node => {
      try { node.stop(); } catch(e) {}
      try { node.disconnect(); } catch(e) {}
    });
    this.ambientNodes = [];
  }

  /**
   * Mute or Unmute the sound engine.
   */
  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0.0 : 0.4, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  /**
   * Plays a procedural sound effect by name.
   */
  playSFX(name) {
    if (!this.ctx || this.isMuted) return;

    const time = this.ctx.currentTime;

    switch (name) {
      case 'sparkle':
      case 'magic': {
        // Fast sweep of high-pitched sparkles
        const count = 12;
        for (let i = 0; i < count; i++) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const noteTime = time + i * 0.06;
          
          osc.type = 'sine';
          const startFreq = 2000 + Math.random() * 2000;
          osc.frequency.setValueAtTime(startFreq, noteTime);
          osc.frequency.exponentialRampToValueAtTime(startFreq * 1.5, noteTime + 0.12);
          
          gain.gain.setValueAtTime(0, noteTime);
          gain.gain.linearRampToValueAtTime(0.04, noteTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.12);
          
          osc.connect(gain);
          gain.connect(this.masterGain);
          
          osc.start(noteTime);
          osc.stop(noteTime + 0.13);
        }
        break;
      }

      case 'collision': {
        // Collision explosion impact
        // 1. High boom
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(280, time);
        osc.frequency.exponentialRampToValueAtTime(40, time + 0.45);
        
        gain.gain.setValueAtTime(0.5, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.45);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(time);
        osc.stop(time + 0.5);

        // 2. Sparkle burst
        this.playSFX('sparkle');
        
        // 3. Shockwave white noise sweep
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const nFilter = this.ctx.createBiquadFilter();
        nFilter.type = 'bandpass';
        nFilter.frequency.setValueAtTime(100, time);
        nFilter.frequency.exponentialRampToValueAtTime(4000, time + 0.8);
        nFilter.Q.setValueAtTime(3, time);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.18, time);
        nGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.8);

        noise.connect(nFilter);
        nFilter.connect(nGain);
        nGain.connect(this.masterGain);

        noise.start(time);
        noise.stop(time + 0.8);
        break;
      }

      case 'landing': {
        // Gift box landing thud
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(100, time);
        osc.frequency.exponentialRampToValueAtTime(25, time + 0.55);
        
        gain.gain.setValueAtTime(0.7, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.55);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(time);
        osc.stop(time + 0.6);

        // Low rustling dust noise
        const dust = this.ctx.createBufferSource();
        dust.buffer = this.noiseBuffer;
        const dFilter = this.ctx.createBiquadFilter();
        dFilter.type = 'lowpass';
        dFilter.frequency.setValueAtTime(180, time);
        
        const dGain = this.ctx.createGain();
        dGain.gain.setValueAtTime(0.15, time);
        dGain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
        
        dust.connect(dFilter);
        dFilter.connect(dGain);
        dGain.connect(this.masterGain);
        
        dust.start(time);
        dust.stop(time + 0.4);
        break;
      }

      case 'ribbon': {
        // Soft ribbon zip sound (bandpass noise sweep)
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1500, time);
        filter.frequency.exponentialRampToValueAtTime(3200, time + 0.6);
        filter.Q.setValueAtTime(5, time);
        
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.08, time + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.6);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        
        noise.start(time);
        noise.stop(time + 0.6);
        break;
      }

      case 'paper': {
        // Paper unfolding rustles (successive micro crackles)
        const bursts = 4;
        for (let i = 0; i < bursts; i++) {
          const bTime = time + i * 0.12;
          const noise = this.ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(800 + Math.random() * 1200, bTime);
          filter.Q.setValueAtTime(4, bTime);
          
          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0.06, bTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, bTime + 0.08);
          
          noise.connect(filter);
          filter.connect(gain);
          gain.connect(this.masterGain);
          
          noise.start(bTime);
          noise.stop(bTime + 0.09);
        }
        break;
      }

      case 'fireworks':
      case 'firework': {
        // Massive dynamic explosion sound
        // 1. Bass drum boom (Low Sine wave)
        const boomOsc = this.ctx.createOscillator();
        const boomGain = this.ctx.createGain();
        
        boomOsc.type = 'sine';
        boomOsc.frequency.setValueAtTime(120, time);
        boomOsc.frequency.exponentialRampToValueAtTime(20, time + 0.8);
        
        boomGain.gain.setValueAtTime(0.8, time);
        boomGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.8);
        
        boomOsc.connect(boomGain);
        boomGain.connect(this.masterGain);
        boomOsc.start(time);
        boomOsc.stop(time + 0.8);

        // 2. High-frequency crackle/debris explosion
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(2500, time);
        
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.45);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        
        noise.start(time);
        noise.stop(time + 0.5);

        // 3. Secondary Crackling Sparkles (delayed by 0.3s)
        const sparklesDelay = 0.28;
        const sparklesCount = 8;
        for (let i = 0; i < sparklesCount; i++) {
          const sTime = time + sparklesDelay + i * 0.06;
          const sOsc = this.ctx.createOscillator();
          const sGain = this.ctx.createGain();
          
          sOsc.type = 'triangle';
          sOsc.frequency.setValueAtTime(2200 + Math.random() * 800, sTime);
          
          sGain.gain.setValueAtTime(0.03, sTime);
          sGain.gain.exponentialRampToValueAtTime(0.0001, sTime + 0.05);
          
          sOsc.connect(sGain);
          sGain.connect(this.masterGain);
          sOsc.start(sTime);
          sOsc.stop(sTime + 0.06);
        }
        break;
      }

      case 'confetti': {
        // Fluttering confetti shower sound (randomized low volume crackles)
        const duration = 2.0;
        const interval = 0.15;
        const steps = duration / interval;
        
        for (let i = 0; i < steps; i++) {
          const cTime = time + i * interval;
          const noise = this.ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(1000 + Math.random() * 1500, cTime);
          filter.Q.setValueAtTime(6, cTime);
          
          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0.02, cTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, cTime + 0.1);
          
          noise.connect(filter);
          filter.connect(gain);
          gain.connect(this.masterGain);
          
          noise.start(cTime);
          noise.stop(cTime + 0.11);
        }
        break;
      }
    }
  }
}

// Export global audio engine instance
window.audioEngine = new BirthdayAudioEngine();
