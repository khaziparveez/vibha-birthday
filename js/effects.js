/**
 * Premium Cinematic Birthday Animation - Visual Effects & Interactivity
 * Author: Antigravity
 * Co-developed with the USER.
 * 
 * Manages:
 * - Screen shakes (gift landing, explosions)
 * - Screen flashes / blooms (star collisions)
 * - Lens flares (collision point)
 * - Mouse trackers and interactive bursts (click & double click)
 */

class BirthdayEffectsManager {
  constructor() {
    this.appEl = document.getElementById('app');
    this.flashEl = document.getElementById('screenFlash');
    this.flareEl = document.getElementById('lensFlare');
    
    this.initMouseInteractions();
  }

  /**
   * Shakes the viewport to simulate impact.
   */
  screenShake(intensity = 10, duration = 500) {
    if (!this.appEl) return;
    
    const startTime = performance.now();
    
    const animateShake = (now) => {
      const elapsed = now - startTime;
      if (elapsed < duration) {
        // Linear decay of shake strength
        const progress = elapsed / duration;
        const currentIntensity = intensity * (1.0 - progress);
        
        // Random shake displacement
        const dx = (Math.random() * 2 - 1) * currentIntensity;
        const dy = (Math.random() * 2 - 1) * currentIntensity;
        
        this.appEl.style.transform = `translate(${dx}px, ${dy}px)`;
        requestAnimationFrame(animateShake);
      } else {
        // Reset transform
        this.appEl.style.transform = 'translate(0px, 0px)';
      }
    };
    
    requestAnimationFrame(animateShake);
  }

  /**
   * Triggers a white flash screen overlay for dramatic explosions.
   */
  flashScreen(duration = 600) {
    if (!this.flashEl) return;
    
    this.flashEl.style.transition = 'none';
    this.flashEl.style.opacity = '0.9';
    
    // Force DOM reflow
    this.flashEl.offsetHeight;
    
    // Fade out smoothly
    this.flashEl.style.transition = `opacity ${duration}ms cubic-bezier(0.1, 0.8, 0.3, 1.0)`;
    this.flashEl.style.opacity = '0';
  }

  /**
   * Displays a golden radial lens flare at a specific coordinate.
   */
  triggerLensFlare(x, y, duration = 800) {
    if (!this.flareEl) return;
    
    this.flareEl.style.left = `${x}px`;
    this.flareEl.style.top = `${y}px`;
    this.flareEl.style.transition = 'none';
    this.flareEl.style.transform = 'translate(-50%, -50%) scale(0)';
    this.flareEl.style.opacity = '1.0';
    
    this.flareEl.offsetHeight; // Reflow
    
    // Animate lens flare scale expand and fade out
    this.flareEl.style.transition = `transform ${duration}ms cubic-bezier(0.1, 0.8, 0.3, 1.0), opacity ${duration}ms ease-out`;
    this.flareEl.style.transform = 'translate(-50%, -50%) scale(2.5)';
    this.flareEl.style.opacity = '0';
  }

  /**
   * Installs interactive particle trails and click listeners.
   */
  initMouseInteractions() {
    // 1. Mouse Move -> Sparkle Trail
    window.addEventListener('mousemove', (e) => {
      if (window.particleEngine && window.particleEngine.active) {
        window.particleEngine.addCursorSparkle(e.clientX, e.clientY);
      }
    });

    // 2. Click -> Burst Sparkles
    window.addEventListener('click', (e) => {
      // Prevent spark bursts from firing when clicking UI control buttons
      if (e.target.closest('#soundToggle') || e.target.closest('#playOverlayBtn') || e.target.closest('#giftBoxContainer')) {
        return;
      }
      
      if (window.particleEngine && window.particleEngine.active) {
        window.particleEngine.addClickBurst(e.clientX, e.clientY);
        if (window.audioEngine) {
          window.audioEngine.playSFX('sparkle');
        }
      }
    });

    // 3. Double Click -> Manually Launch Firework rocket (in Scene 8/Celebration)
    window.addEventListener('dblclick', (e) => {
      if (window.celebrationEngine && window.celebrationEngine.active) {
        window.celebrationEngine.launchFirework(e.clientX, e.clientY);
      }
    });
  }
}

// Export global instance reference
window.BirthdayEffectsManager = BirthdayEffectsManager;
