/**
 * Premium Cinematic Birthday Animation - Main Controller
 * Author: Antigravity
 * Co-developed with the USER.
 * 
 * Coordinates:
 * - Dynamic scene state machine (Scene 1 to 9)
 * - User configuration settings
 * - Landing overlay triggers and AudioContext initialization
 * - UI Control bindings (mute/music play icons)
 */

// 1. Personalized Configuration Object
const config = {
  friendName: "Vibha",
  yourName: "Khazi",
  birthdayMessage: "Today is not just another day.\n\nIt is the day the world received someone truly special.\n\nThank you for every smile, every memory, and every moment of friendship.\n\nMay happiness always follow you.\nMay success always find you.\nMay your dreams become reality.\n\nHappy Birthday.",
  photo: "assets/images/friend.jpeg",
  backgroundMusic: "assets/audio/bg.mp3" // Default hook (engine falls back to synth if unavailable)
};

// Set as global configuration reference for other engines
window.birthdayConfig = config;

class CinematicTimeline {
  constructor() {
    this.landingOverlay = document.getElementById('landingOverlay');
    this.uiControls = document.getElementById('uiControls');
    
    this.soundToggle = document.getElementById('soundToggle');
    this.musicToggle = document.getElementById('musicToggle');
    
    this.iconUnmuted = document.getElementById('iconUnmuted');
    this.iconMuted = document.getElementById('iconMuted');
    this.iconMusicPlay = document.getElementById('iconMusicPlay');
    this.iconMusicPause = document.getElementById('iconMusicPause');
    
    this.portalScene = document.getElementById('portalScene');
    this.portalContainer = document.querySelector('.portal-svg-container');
    
    this.celebrationScene = document.getElementById('celebrationScene');
    this.celebrationText = document.getElementById('celebrationText');
    
    this.quoteScene = document.getElementById('quoteScene');
    this.finalQuoteText = document.getElementById('finalQuoteText');
    
    this.currentScene = 0;
    this.init();
  }

  init() {
    // 1. Initialize Canvas Engines
    window.skyEngine = new NightSkyEngine('skyCanvas');
    window.particleEngine = new ParticleEngine('particleCanvas');
    window.celebrationEngine = new CelebrationEngine('celebrationCanvas');
    window.effectsManager = new BirthdayEffectsManager();
    window.giftController = new GiftBoxController();
    window.letterController = new LetterController();

    // Fill in Celebration Title with custom name
    if (this.celebrationText) {
      this.celebrationText.innerHTML = `🎉 HAPPY BIRTHDAY ${config.friendName.toUpperCase()} 🎉`;
    }

    // 2. Play Button Click (Overlay Start)
    const playOverlayBtn = document.getElementById('playOverlayBtn');
    playOverlayBtn.addEventListener('click', () => this.startCinematicJourney());

    // 3. Bind UI sound toggles
    this.soundToggle.addEventListener('click', () => this.toggleSoundMute());
    this.musicToggle.addEventListener('click', () => this.toggleMusicPlay());
  }

  /**
   * Initializes Audio, starts canvases, and begins Scene 1 (Night Sky)
   */
  async startCinematicJourney() {
    // Fade out landing screen
    this.landingOverlay.style.opacity = '0';
    setTimeout(() => {
      this.landingOverlay.classList.add('hidden');
    }, 1200);

    // Initialize Web Audio Engine
    if (window.audioEngine) {
      try {
        await window.audioEngine.init();
        window.audioEngine.startMusic();
      } catch (e) {
        console.warn('Audio Context Init failed, proceeding: ', e);
      }
    }

    // Reveal Audio Controller overlays
    this.uiControls.classList.remove('hidden');

    // Run Canvas Emitters
    window.skyEngine.start();
    window.particleEngine.start();

    // Begin cinematic timeline progression
    this.enterScene1();
  }

  /**
   * Scene 1: Cinematic Night Sky (Camera Slowly Zooms)
   */
  enterScene1() {
    this.currentScene = 1;
    
    // Zoom/camera effects are automated in NightSkyEngine (skyEngine.zoomFactor starts rising)
    
    // Proceed to Scene 2: dual shooting stars after 6.5 seconds
    setTimeout(() => {
      this.enterScene2();
    }, 6500);
  }

  /**
   * Scene 2: Dual Shooting Stars (Traversing sky and colliding)
   */
  enterScene2() {
    this.currentScene = 2;
    
    window.skyEngine.triggerShootingStars(() => {
      this.handleStarCollision();
    });
  }

  /**
   * Triggered when dual stars meet at the exact center (Scene 2 collision)
   */
  handleStarCollision() {
    // 1. Visual collision bloom, screen flash and shake
    if (window.effectsManager) {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2 - 30;
      
      window.effectsManager.flashScreen(700);
      window.effectsManager.triggerLensFlare(centerX, centerY, 900);
      window.effectsManager.screenShake(15, 600);
    }
    
    // 2. Play explosive collision audio
    if (window.audioEngine) {
      window.audioEngine.playSFX('collision');
    }

    // 3. Start Scene 3: Magical Portal
    this.enterScene3();
  }

  /**
   * Scene 3: Magical Portal opens at collision coordinates
   */
  enterScene3() {
    this.currentScene = 3;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2 - 30;
    
    // Fade in rotating SVG magic circle
    this.portalScene.classList.remove('hidden');
    setTimeout(() => {
      this.portalContainer.classList.add('portal-active');
    }, 50);

    // Emitters for swirly portal energy & rotating runes
    if (window.particleEngine) {
      window.particleEngine.startPortal(centerX, centerY);
    }

    // Stay open for 3.5s, then spawn Scene 4 (Gift box arrival)
    setTimeout(() => {
      this.enterScene4();
    }, 3800);
  }

  /**
   * Scene 4: Gift Box Arrival (Falls from portal, lands with thud)
   */
  enterScene4() {
    this.currentScene = 4;

    // Fade out portal
    this.portalContainer.classList.remove('portal-active');
    if (window.particleEngine) {
      window.particleEngine.stopPortal();
    }
    
    setTimeout(() => {
      this.portalScene.classList.add('hidden');
    }, 1200);

    // Drop gift box
    if (window.giftController) {
      // 1. Show container so WebGL client size parameters are valid
      document.getElementById('giftBoxScene').classList.remove('hidden');
      
      // 2. Initialize Three.js scene elements
      window.giftController.initScene();
      
      // 3. Drop the box
      window.giftController.drop(() => {
        // Called when box is fully opened (Transition into Scene 6)
        this.enterScene6();
      });
    }
  }

  /**
   * Scene 6: Friend Photo Reveal (glowing circular photo rises)
   */
  enterScene6() {
    this.currentScene = 6;
    
    // Hide gift box scene overlay
    document.getElementById('giftBoxScene').classList.add('hidden');
    
    if (window.letterController) {
      window.letterController.revealPhoto(config, () => {
        // Called when typewriter text finishes (Transition into Scene 8)
        this.enterScene8();
      });
    }
  }

  /**
   * Scene 8: Grand Celebration (Fireworks, Confetti, Floating Lanterns/Balloons)
   */
  enterScene8() {
    this.currentScene = 8;
    
    // Hide letter scene overlay
    document.getElementById('letterScene').classList.add('hidden');
    
    // Start Fireworks and Confetti loops
    if (window.celebrationEngine) {
      window.celebrationEngine.start();
    }

    // Twinkle stars faster, make crescent moon shine brighter
    if (window.skyEngine) {
      window.skyEngine.stars.forEach(s => s.twinkleSpeed *= 2.5);
    }

    // Reveal Gold gradient "HAPPY BIRTHDAY" Text
    this.celebrationScene.classList.remove('hidden');
    setTimeout(() => {
      this.celebrationText.classList.add('active');
    }, 100);

    // Run celebration for 13s, then fade to Scene 9 (Final Ending)
    setTimeout(() => {
      this.enterScene9();
    }, 13000);
  }

  /**
   * Scene 9: Final Ending (Fades out celebration, returns to night sky)
   */
  enterScene9() {
    this.currentScene = 9;

    // Fade out celebration text
    this.celebrationText.classList.remove('active');
    setTimeout(() => {
      this.celebrationScene.classList.add('hidden');
    }, 2000);

    // Fade out celebration canvas objects (balloons, confetti, fireworks)
    if (window.celebrationEngine) {
      window.celebrationEngine.stop();
    }

    // Slowly fade out ambient piano music
    if (window.audioEngine) {
      window.audioEngine.stopMusic();
    }

    // Trigger one final slow shooting star across sky canvas
    setTimeout(() => {
      if (window.skyEngine) {
        // Star that cuts across horizontally
        window.skyEngine.shootingStars.push({
          startX: -100,
          startY: window.innerHeight * 0.35,
          targetX: window.innerWidth + 100,
          targetY: window.innerHeight * 0.65,
          currentX: -100,
          currentY: window.innerHeight * 0.35,
          trail: [],
          color: '#ffffff',
          glow: '#ffffff',
          progress: 0,
          speed: 0.0075 // slow moving
        });
      }
      if (window.audioEngine) {
        window.audioEngine.playSFX('sparkle');
      }
    }, 1500);

    // Reveal final quote card
    this.quoteScene.classList.remove('hidden');
    setTimeout(() => {
      this.finalQuoteText.classList.add('quote-active');
    }, 2000);

    // Fade out sky background to pure black (final fade)
    setTimeout(() => {
      this.quoteScene.classList.add('fade-out-sky');
    }, 6500);
  }

  /**
   * Handles UI Sound Mute/Unmute toggle.
   */
  toggleSoundMute() {
    if (!window.audioEngine) return;
    
    const isMuted = window.audioEngine.toggleMute();
    if (isMuted) {
      this.iconUnmuted.classList.add('hidden');
      this.iconMuted.classList.remove('hidden');
    } else {
      this.iconUnmuted.classList.remove('hidden');
      this.iconMuted.classList.add('hidden');
    }
  }

  /**
   * Handles UI Music Play/Pause toggle.
   */
  toggleMusicPlay() {
    if (!window.audioEngine) return;
    
    if (window.audioEngine.isPlayingMusic) {
      window.audioEngine.stopMusic();
      this.iconMusicPlay.classList.add('hidden');
      this.iconMusicPause.classList.remove('hidden');
    } else {
      window.audioEngine.startMusic();
      this.iconMusicPlay.classList.remove('hidden');
      this.iconMusicPause.classList.add('hidden');
    }
  }
}

// Start orchestration timeline on window load
window.addEventListener('DOMContentLoaded', () => {
  window.timeline = new CinematicTimeline();
});
