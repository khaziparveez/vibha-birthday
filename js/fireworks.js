/**
 * Premium Cinematic Birthday Animation - Celebration Engine (Scene 8)
 * Author: Antigravity
 * Co-developed with the USER.
 * 
 * Manages:
 * - Launch and explosion of high-fidelity fireworks (peony, ring, willow, crackle)
 * - Drifting hot-air lanterns with flickering flame effects
 * - Floating balloons
 * - Confetti and glitter storm rain
 */

class CelebrationEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.active = false;
    this.fireworks = [];
    this.particles = [];
    this.lanterns = [];
    this.balloons = [];
    this.confetti = [];
    
    this.time = 0;
    
    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  start() {
    this.active = true;
    this.tick();
    
    // Spawn initial elements
    this.spawnLanterns(10);
    this.spawnBalloons(15);
    this.spawnConfetti(120);
  }

  stop() {
    this.active = false;
    this.fireworks = [];
    this.particles = [];
    this.lanterns = [];
    this.balloons = [];
    this.confetti = [];
  }

  tick() {
    if (!this.active) return;
    this.time++;
    this.update();
    this.draw();
    requestAnimationFrame(() => this.tick());
  }

  update() {
    // 1. Launch Fireworks automatically
    if (this.time % 35 === 0 && this.fireworks.length < 5) {
      this.launchFirework();
    }

    // 2. Update rising rockets
    this.fireworks.forEach((f, idx) => {
      f.x += f.vx;
      f.y += f.vy;
      f.vy += f.gravity; // slow down at peak
      
      // Spawn rocket tail smoke particles
      if (Math.random() < 0.4) {
        this.particles.push({
          type: 'smoke',
          x: f.x,
          y: f.y,
          vx: Math.random() * 0.4 - 0.2,
          vy: Math.random() * 0.4 - 0.2,
          size: Math.random() * 2 + 1,
          alpha: 0.5,
          decay: 0.02,
          color: 'rgba(255,255,255,0.2)'
        });
      }

      // Check if rocket reached peak (velocity near 0 or ascending stops)
      if (f.vy >= -0.5) {
        this.explodeFirework(f);
        this.fireworks.splice(idx, 1);
      }
    });

    // 3. Update active particles (explosions and smoke)
    this.particles.forEach((p, idx) => {
      p.x += p.vx;
      p.y += p.vy;
      
      if (p.type === 'sparkle') {
        p.vx *= p.friction;
        p.vy *= p.friction;
        p.vy += p.gravity;
        p.alpha -= p.decay;
        
        // Secondary crackle check for crackler type
        if (p.crackle && p.alpha < 0.45 && Math.random() < 0.08) {
          p.alpha = 0; // kill parent particle
          // Spawn tiny secondary micro sparks
          for (let i = 0; i < 4; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 1.5 + 0.5;
            this.particles.push({
              type: 'sparkle',
              x: p.x,
              y: p.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              gravity: 0.06,
              friction: 0.96,
              size: 0.8,
              color: '#ffffff',
              alpha: 0.9,
              decay: 0.04
            });
          }
          if (window.audioEngine) {
            window.audioEngine.playSFX('sparkle');
          }
        }
      } else {
        // Smoke drift
        p.vy -= 0.02; // rise slowly
        p.alpha -= p.decay;
      }

      if (p.alpha <= 0) {
        this.particles.splice(idx, 1);
      }
    });

    // 4. Update Lanterns (Scene 8 floating warm sky lanterns)
    this.lanterns.forEach((l, idx) => {
      l.y -= l.speed;
      l.x += Math.sin(this.time * 0.005 + l.phaseOffset) * 0.25;
      l.rot += l.rotSpeed;
      
      // Recycle if offscreen top
      if (l.y < -50) {
        this.lanterns.splice(idx, 1);
        this.spawnLanterns(1);
      }
    });

    // 5. Update Balloons (floating color balloons)
    this.balloons.forEach((b, idx) => {
      b.y -= b.speed;
      b.x += Math.sin(this.time * 0.008 + b.phaseOffset) * 0.35;
      
      if (b.y < -80) {
        this.balloons.splice(idx, 1);
        this.spawnBalloons(1);
      }
    });

    // 6. Update Confetti rain
    this.confetti.forEach((c, idx) => {
      c.y += c.speed;
      c.x += Math.sin(this.time * 0.01 + c.phaseOffset) * 0.5;
      c.rotX += c.rotSpeedX;
      c.rotY += c.rotSpeedY;
      
      if (c.y > this.canvas.height + 20) {
        this.confetti.splice(idx, 1);
        this.spawnConfetti(1);
      }
    });
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Draw rising firework rockets
    this.fireworks.forEach(f => {
      ctx.save();
      ctx.shadowBlur = 10;
      ctx.shadowColor = f.color;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(f.x, f.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 2. Draw firework explosion particles
    this.particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      
      if (p.type === 'sparkle') {
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Smoke
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 3. Draw sky lanterns
    this.lanterns.forEach(l => {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.shadowBlur = 18;
      ctx.shadowColor = 'rgba(255, 120, 0, 0.6)';
      
      // Draw rectangular paper body
      const gradient = ctx.createLinearGradient(0, -l.height, 0, 0);
      gradient.addColorStop(0, 'rgba(255, 80, 0, 0.85)');
      gradient.addColorStop(0.7, 'rgba(255, 170, 0, 0.9)');
      gradient.addColorStop(1, 'rgba(255, 230, 150, 0.95)');
      
      ctx.fillStyle = gradient;
      
      // Draw trapezoidal sky lantern body
      ctx.beginPath();
      ctx.moveTo(-l.width / 2, -l.height);
      ctx.lineTo(l.width / 2, -l.height);
      ctx.lineTo(l.width * 0.4 / 2, 0);
      ctx.lineTo(-l.width * 0.4 / 2, 0);
      ctx.closePath();
      ctx.fill();
      
      // Draw glowing flame point at bottom center
      const flicker = 0.8 + Math.random() * 0.4;
      ctx.fillStyle = 'rgba(255, 255, 200, ' + (l.alpha * flicker) + ')';
      ctx.shadowColor = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, l.width * 0.2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    });

    // 4. Draw balloons
    this.balloons.forEach(b => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.shadowBlur = 10;
      ctx.shadowColor = b.color + '60';
      
      // Draw balloon string
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, b.radius);
      ctx.quadraticCurveTo(5, b.radius + 15, -2, b.radius + 35);
      ctx.stroke();

      // Draw balloon main body (egg ellipse)
      const grad = ctx.createRadialGradient(-b.radius * 0.3, -b.radius * 0.3, 2, 0, 0, b.radius);
      grad.addColorStop(0, '#ffffff'); // Glossy highlight
      grad.addColorStop(0.3, b.color);
      grad.addColorStop(1, this.shadeColor(b.color, -30));
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.radius * 0.95, b.radius * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Balloon knot triangle at bottom
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(0, b.radius * 1.12);
      ctx.lineTo(-4, b.radius * 1.25);
      ctx.lineTo(4, b.radius * 1.25);
      ctx.closePath();
      ctx.fill();
      
      ctx.restore();
    });

    // 5. Draw Confetti rain (3D rotating ribbons/cards)
    this.confetti.forEach(c => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rotX);
      ctx.scale(Math.sin(c.rotY), 1.0); // 3D spin scaling
      
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.width / 2, -c.height / 2, c.width, c.height);
      ctx.restore();
    });
  }

  // Spawners
  launchFirework(startX = null, targetY = null) {
    const x = startX !== null ? startX : Math.random() * (this.canvas.width * 0.7) + this.canvas.width * 0.15;
    const y = this.canvas.height;
    
    // Calculate launch parameters
    const targetYPos = targetY !== null ? targetY : this.canvas.height * 0.15 + Math.random() * this.canvas.height * 0.45;
    const distanceY = targetYPos - y;
    
    // Using equations of motion to find initial upward velocity
    const gravityVal = -0.15; // upward gravity is negative acceleration
    const vy = -Math.sqrt(2 * Math.abs(gravityVal) * Math.abs(distanceY));
    const vx = Math.random() * 2.0 - 1.0;
    
    const colors = ['#ff3366', '#33ccff', '#ffcc00', '#ff00ff', '#33ff99', '#ff8000', '#ffffff'];
    
    this.fireworks.push({
      x: x,
      y: y,
      vx: vx,
      vy: vy,
      gravity: 0.14, // downward gravity pull
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }

  explodeFirework(f) {
    const count = 100 + Math.floor(Math.random() * 60);
    const type = Math.floor(Math.random() * 4); // 0 = Peony, 1 = Ring, 2 = Willow, 3 = Crackle
    const colors = [f.color, Math.random() > 0.5 ? '#ffffff' : '#ffd214'];
    
    if (window.audioEngine) {
      window.audioEngine.playSFX('firework');
    }

    if (type === 0) {
      // --- Peony (Sphere burst) ---
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const force = Math.random() * 6 + 1.5;
        this.particles.push({
          type: 'sparkle',
          x: f.x,
          y: f.y,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force,
          gravity: 0.08,
          friction: 0.97,
          size: Math.random() * 2 + 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1.0,
          decay: 0.012 + Math.random() * 0.01
        });
      }
    } else if (type === 1) {
      // --- Ring Firework ---
      const innerCount = count * 0.85;
      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2;
        const force = 4.5 + Math.random() * 0.5; // tight velocity shell
        this.particles.push({
          type: 'sparkle',
          x: f.x,
          y: f.y,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force,
          gravity: 0.08,
          friction: 0.97,
          size: Math.random() * 2 + 1,
          color: f.color,
          alpha: 1.0,
          decay: 0.012
        });
      }
    } else if (type === 2) {
      // --- Willow (Long hanging trails) ---
      for (let i = 0; i < count * 0.8; i++) {
        const angle = Math.random() * Math.PI * 2;
        const force = Math.random() * 3.5 + 1.0;
        this.particles.push({
          type: 'sparkle',
          x: f.x,
          y: f.y,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force,
          gravity: 0.05, // very light gravity to hang
          friction: 0.985, // minimal friction to coast
          size: Math.random() * 1.5 + 0.8,
          color: '#ffcc00', // golden willow lines
          alpha: 1.0,
          decay: 0.007 + Math.random() * 0.007 // decays slowly
        });
      }
    } else {
      // --- Crackling Spark Firework ---
      for (let i = 0; i < count * 0.75; i++) {
        const angle = Math.random() * Math.PI * 2;
        const force = Math.random() * 5 + 2.0;
        this.particles.push({
          type: 'sparkle',
          x: f.x,
          y: f.y,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force,
          gravity: 0.08,
          friction: 0.95,
          size: Math.random() * 1.8 + 1.0,
          color: '#ffa600',
          alpha: 1.0,
          decay: 0.015 + Math.random() * 0.015,
          crackle: true // tags it to explode again
        });
      }
    }
  }

  spawnLanterns(count) {
    for (let i = 0; i < count; i++) {
      this.lanterns.push({
        x: Math.random() * this.canvas.width,
        y: this.canvas.height + 50 + Math.random() * this.canvas.height * 0.4,
        width: Math.random() * 8 + 14,
        height: Math.random() * 12 + 18,
        speed: Math.random() * 0.35 + 0.25,
        rot: Math.random() * 0.1 - 0.05,
        rotSpeed: Math.random() * 0.001 - 0.0005,
        alpha: Math.random() * 0.3 + 0.7,
        phaseOffset: Math.random() * 100
      });
    }
  }

  spawnBalloons(count) {
    const colors = ['#ff4d6d', '#3a86c8', '#ffb703', '#8338ec', '#fb5607', '#00f5d4', '#e0aaff'];
    for (let i = 0; i < count; i++) {
      this.balloons.push({
        x: Math.random() * this.canvas.width,
        y: this.canvas.height + 80 + Math.random() * this.canvas.height * 0.6,
        radius: Math.random() * 10 + 16,
        speed: Math.random() * 0.7 + 0.6,
        phaseOffset: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  spawnConfetti(count) {
    const colors = ['#ff0a54', '#ff477e', '#ff7096', '#ff85a1', '#fbb1bd', '#f7cad0', '#ffcc00', '#00f5d4', '#8338ec', '#3a86c8'];
    for (let i = 0; i < count; i++) {
      this.confetti.push({
        x: Math.random() * this.canvas.width,
        y: -20 - Math.random() * this.canvas.height,
        width: Math.random() * 6 + 6,
        height: Math.random() * 4 + 8,
        speed: Math.random() * 1.5 + 1.2,
        phaseOffset: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotX: Math.random() * Math.PI,
        rotY: Math.random() * Math.PI,
        rotSpeedX: Math.random() * 0.05 + 0.02,
        rotSpeedY: Math.random() * 0.04 + 0.03
      });
    }
  }

  // Helper
  shadeColor(color, percent) {
    let R = parseInt(color.substring(1, 3), 16);
    let G = parseInt(color.substring(3, 5), 16);
    let B = parseInt(color.substring(5, 7), 16);

    R = parseInt(R * (100 + percent) / 100);
    G = parseInt(G * (100 + percent) / 100);
    B = parseInt(B * (100 + percent) / 100);

    R = (R < 255) ? R : 255;
    G = (G < 255) ? G : 255;
    B = (B < 255) ? B : 255;

    R = (R > 0) ? R : 0;
    G = (G > 0) ? G : 0;
    B = (B > 0) ? B : 0;

    const rHex = R.toString(16).padStart(2, '0');
    const gHex = G.toString(16).padStart(2, '0');
    const bHex = B.toString(16).padStart(2, '0');

    return `#${rHex}${gHex}${bHex}`;
  }
}

// Export global instance reference
window.CelebrationEngine = CelebrationEngine;
