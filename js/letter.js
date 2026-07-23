/**
 * Premium Cinematic Birthday Animation - Photo & Letter Controller (Scene 6 & 7)
 * Author: Antigravity
 * Co-developed with the USER.
 * 
 * Manages:
 * - Photo frame rising, soft glow, and floating animations
 * - Vintage parchment letter emergence
 * - Wax seal cracking/splitting animation
 * - Typewriter text rendering based on configuration object
 * - SVG golden-signature drawing effect
 */

class LetterController {
  constructor() {
    this.photoScene = document.getElementById('photoScene');
    this.photoContainer = document.getElementById('photoContainer');
    this.letterScene = document.getElementById('letterScene');
    this.letterEl = document.querySelector('.vintage-letter');
    this.waxSeal = document.getElementById('waxSeal');
    this.typedTextEl = document.getElementById('typedText');
    this.signaturePath = document.getElementById('signaturePath');
    
    this.onLetterFinishedCallback = null;
    
    this.init();
  }

  init() {
    // Clicking on wax seal breaks it and opens letter
    this.waxSeal.addEventListener('click', () => {
      this.breakSealAndOpen();
    });
  }

  /**
   * Scene 6: Rises the circular glowing frame.
   */
  revealPhoto(config, onPhotoDone) {
    this.photoScene.classList.remove('hidden');
    
    // Set photo source from configuration
    const imgEl = this.photoContainer.querySelector('.friend-photo');
    if (imgEl && config.photo) {
      imgEl.src = config.photo;
    }
    
    // Trigger rising slide-up animation
    setTimeout(() => {
      this.photoContainer.classList.add('photo-revealed');
      if (window.audioEngine) {
        window.audioEngine.playSFX('sparkle');
      }
    }, 100);

    // Auto-proceed to Letter scene after 5s
    setTimeout(() => {
      this.transitionToLetter(onPhotoDone);
    }, 5500);
  }

  /**
   * Transitions from Scene 6 (Photo) to Scene 7 (Letter).
   */
  transitionToLetter(onPhotoDone) {
    // Slide photo upwards and blur background
    this.photoContainer.classList.remove('photo-revealed');
    this.photoContainer.classList.add('photo-shifted-up');
    
    // Fade in letter scene container
    this.letterScene.classList.remove('hidden');
    setTimeout(() => {
      this.letterScene.classList.add('letter-scene-active');
      if (window.audioEngine) {
        window.audioEngine.playSFX('paper');
      }
    }, 100);

    this.onLetterFinishedCallback = onPhotoDone;
  }

  /**
   * Breaks the wax seal, plays paper sounds, unfolds the letter.
   */
  breakSealAndOpen() {
    if (this.waxSeal.classList.contains('seal-broken')) return;
    this.waxSeal.classList.add('seal-broken');
    
    if (window.audioEngine) {
      window.audioEngine.playSFX('paper'); // rip/crinkle
    }

    // Delay letter unfold animation slightly after seal breaks
    setTimeout(() => {
      this.letterEl.classList.add('letter-unfolded');
      if (window.audioEngine) {
        window.audioEngine.playSFX('magic');
      }
      
      // Start writing letters after unfold completes (1.2s transition)
      setTimeout(() => {
        this.startTypewriter();
      }, 1200);
    }, 600);
  }

  /**
   * Runs the typewriter effect for the message.
   */
  startTypewriter() {
    const config = window.birthdayConfig || {
      friendName: "Friend",
      yourName: "Antigravity",
      birthdayMessage: "Today is a beautiful day. Wishing you all the happiness, joy, and success in the world. Happy Birthday!"
    };

    // Format final letter text
    const textLines = [
      `Dear ${config.friendName},`,
      "",
      config.birthdayMessage,
      "",
      "Happy Birthday.",
      "",
      "With Love,",
      ""
    ];
    
    const rawText = textLines.join('\n');
    this.typedTextEl.innerHTML = '';
    
    let charIndex = 0;
    const typingSpeed = 45; // ms per char

    const typeChar = () => {
      if (charIndex < rawText.length) {
        const char = rawText[charIndex];
        
        // Handle linebreaks
        if (char === '\n') {
          this.typedTextEl.innerHTML += '<br>';
        } else {
          this.typedTextEl.innerHTML += char;
        }

        charIndex++;
        
        // Soft writing sound effect occasionally
        if (charIndex % 6 === 0 && window.audioEngine) {
          window.audioEngine.playSFX('paper');
        }

        // Scroll content window down if it exceeds parchment box
        const parchmentBody = this.typedTextEl.parentElement;
        parchmentBody.scrollTop = parchmentBody.scrollHeight;

        setTimeout(typeChar, typingSpeed + (Math.random() * 20 - 10)); // human randomness
      } else {
        // Typing finished -> draw signature
        this.letterEl.classList.add('typing-done');
        this.drawSignature();
      }
    };

    typeChar();
  }

  /**
   * SVG Signature drawing dash offset animation.
   */
  drawSignature() {
    const signatureContainer = document.querySelector('.signature-container');
    if (!signatureContainer) return;
    
    signatureContainer.classList.add('signature-visible');
    
    if (this.signaturePath) {
      const length = this.signaturePath.getTotalLength();
      this.signaturePath.style.strokeDasharray = length;
      this.signaturePath.style.strokeDashoffset = length;
      
      // Force layout reflow
      this.signaturePath.getBoundingClientRect();
      
      this.signaturePath.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(0.4, 0, 0.2, 1)';
      this.signaturePath.style.strokeDashoffset = '0';
    }

    if (window.audioEngine) {
      window.audioEngine.playSFX('sparkle');
    }

    // Trigger celebration scene after signature completes + a short read delay
    setTimeout(() => {
      if (this.onLetterFinishedCallback) {
        this.onLetterFinishedCallback();
      }
    }, 5200);
  }
}

// Export global instance reference
window.LetterController = LetterController;
