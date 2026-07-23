/**
 * Premium Cinematic Birthday Animation - Particle & Portal Canvas Engine
 * Author: Antigravity
 * Co-developed with the USER.
 * 
 * Manages:
 * - Interactive mouse sparkle trails
 * - Interactive click bursts
 * - Scene 3 Magical Portal effects (glowing runes, swirly light)
 * - Scene 5 Gift box opening contents (butterflies, hearts, flowers, gold dust)
 */

class ParticleEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.active = false;
    this.cursorParticles = [];
    this.portalActive = false;
    this.portalX = 0;
    this.portalY = 0;
    this.portalParticles = [];
    this.portalRunes = [];
    this.portalAngle = 0;
    
    this.giftParticles = [];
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
  }

  stop() {
    this.active = false;
  }

  tick() {
    if (!this.active) return;
    this.time++;
    this.update();
    this.draw();
    requestAnimationFrame(() => this.tick());
  }

  update() {
    // 1. Update mouse cursor particles
    this.cursorParticles.forEach((p, idx) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.alpha -= p.decay;
      p.size = Math.max(0.1, p.size * 0.96);
      
      if (p.alpha <= 0 || p.size <= 0.2) {
        this.cursorParticles.splice(idx, 1);
      }
    });

    // 2. Update portal particles & runes
    if (this.portalActive) {
      this.portalAngle += 0.005;
      
      // Spawn magic ring particles
      if (Math.random() < 0.6) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 60 + Math.random() * 45;
        this.portalParticles.push({
          x: this.portalX + Math.cos(angle) * radius,
          y: this.portalY + Math.sin(angle) * radius,
          angle: angle,
          radius: radius,
          speed: 1.5 + Math.random() * 2,
          radialSpeed: -0.8 - Math.random() * 0.7, // shrink inward
          size: Math.random() * 2.5 + 1.0,
          color: Math.random() > 0.4 ? '#ffcc00' : '#ffe680', // Golden energy
          alpha: Math.random() * 0.7 + 0.3,
          decay: 0.008 + Math.random() * 0.01
        });
      }

      // Spawn floating portal runes
      if (this.portalRunes.length < 12 && Math.random() < 0.05) {
        const angle = Math.random() * Math.PI * 2;
        this.portalRunes.push({
          angle: angle,
          radius: 80 + Math.random() * 50,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: 0.01 - Math.random() * 0.02,
          scale: Math.random() * 0.4 + 0.5,
          alpha: 0,
          targetAlpha: Math.random() * 0.8 + 0.2,
          symbolIndex: Math.floor(Math.random() * 6),
          speed: 0.02
        });
      }

      // Update portal particles
      this.portalParticles.forEach((p, idx) => {
        p.angle += 0.02; // orbit swirl
        p.radius += p.radialSpeed;
        p.x = this.portalX + Math.cos(p.angle) * p.radius;
        p.y = this.portalY + Math.sin(p.angle) * p.radius;
        p.alpha -= p.decay;
        
        if (p.alpha <= 0 || p.radius <= 5) {
          this.portalParticles.splice(idx, 1);
        }
      });

      // Update runes
      this.portalRunes.forEach((r, idx) => {
        r.angle += 0.004; // orbit
        r.rot += r.rotSpeed;
        
        // fade in
        if (r.alpha < r.targetAlpha) {
          r.alpha = Math.min(r.targetAlpha, r.alpha + 0.02);
        }
        
        // slowly drift outward and fade
        r.radius += 0.15;
        r.alpha -= 0.002;
        
        if (r.alpha <= 0) {
          this.portalRunes.splice(idx, 1);
        }
      });
    } else {
      // Fade out remaining portal elements
      this.portalParticles.forEach(p => p.alpha -= 0.02);
      this.portalRunes.forEach(r => r.alpha -= 0.02);
      this.portalParticles = this.portalParticles.filter(p => p.alpha > 0);
      this.portalRunes = this.portalRunes.filter(r => r.alpha > 0);
    }

    // 3. Update gift opening particles (butterflies, flowers, hearts)
    this.giftParticles.forEach((p, idx) => {
      // Butterflies flap wings and fly along bezier-like paths
      if (p.type === 'butterfly') {
        p.flapTime += 0.28;
        p.y -= p.speedY;
        p.x += Math.sin(p.flapTime * 0.2) * 1.5;
      } else if (p.type === 'heart' || p.type === 'flower') {
        // Floating upwards with soft sway
        p.y -= p.speedY;
        p.x += Math.sin(p.timeOffset + this.time * 0.03) * 0.8;
        p.rot += p.rotSpeed;
      } else {
        // Gold dust particles with slight gravity
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
      }

      p.alpha -= p.decay;
      
      if (p.alpha <= 0) {
        this.giftParticles.splice(idx, 1);
      }
    });
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Draw cursor particles
    this.cursorParticles.forEach(p => {
      ctx.save();
      ctx.shadowBlur = 12;
      ctx.shadowColor = p.color;
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = p.alpha;
      
      ctx.beginPath();
      // Draw standard diamond sparkle
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      const s = p.size;
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.4, -s * 0.4);
      ctx.lineTo(s, 0);
      ctx.lineTo(s * 0.4, s * 0.4);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.4, s * 0.4);
      ctx.lineTo(-s, 0);
      ctx.lineTo(-s * 0.4, -s * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // 2. Draw portal elements
    if (this.portalActive || this.portalParticles.length > 0) {
      this.drawPortalStructure();
    }

    // 3. Draw gift opening contents
    this.giftParticles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);

      if (p.type === 'butterfly') {
        this.drawButterfly(ctx, p);
      } else if (p.type === 'heart') {
        this.drawHeart(ctx, p);
      } else if (p.type === 'flower') {
        this.drawFlower(ctx, p);
      } else {
        // Draw gold spark dust
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#ffcc00';
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  drawPortalStructure() {
    const ctx = this.ctx;
    
    // Draw magic circle runes
    this.portalRunes.forEach(r => {
      ctx.save();
      ctx.translate(this.portalX + Math.cos(r.angle) * r.radius, this.portalY + Math.sin(r.angle) * r.radius);
      ctx.rotate(r.rot);
      ctx.scale(r.scale, r.scale);
      ctx.globalAlpha = r.alpha;
      ctx.strokeStyle = 'rgba(255, 204, 0, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ffaa00';
      
      this.drawRuneSymbol(ctx, r.symbolIndex);
      ctx.restore();
    });

    // Draw active portal particle energy
    this.portalParticles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  drawRuneSymbol(ctx, index) {
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();

    switch (index) {
      case 0: // Triangle inside circle
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(8, 5);
        ctx.lineTo(-8, 5);
        ctx.closePath();
        ctx.stroke();
        break;
      case 1: // Cross and dots
        ctx.beginPath();
        ctx.moveTo(0, -9); ctx.lineTo(0, 9);
        ctx.moveTo(-9, 0); ctx.lineTo(9, 0);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 204, 0, 0.9)';
        ctx.fillRect(-4, -4, 2, 2);
        ctx.fillRect(3, 3, 2, 2);
        break;
      case 2: // Hexagram/Star
        ctx.beginPath();
        ctx.moveTo(0, -10); ctx.lineTo(7, 4); ctx.lineTo(-7, 4); ctx.closePath();
        ctx.moveTo(0, 10); ctx.lineTo(7, -4); ctx.lineTo(-7, -4); ctx.closePath();
        ctx.stroke();
        break;
      case 3: // Spiral
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 3; a += 0.1) {
          const r = a * 0.8;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.stroke();
        break;
      case 4: // Sun rays
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4;
          ctx.moveTo(Math.cos(angle) * 5, Math.sin(angle) * 5);
          ctx.lineTo(Math.cos(angle) * 10, Math.sin(angle) * 10);
        }
        ctx.stroke();
        break;
      default: // Runes cross lines
        ctx.beginPath();
        ctx.moveTo(-7, -7); ctx.lineTo(7, 7);
        ctx.moveTo(-7, 7); ctx.lineTo(7, -7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.stroke();
    }
  }

  drawButterfly(ctx, p) {
    const size = p.size;
    // flapping scaling factor using wing flapping time
    const flap = Math.abs(Math.sin(p.flapTime)); 
    
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = p.color;

    // Left wings
    ctx.beginPath();
    ctx.moveTo(0, 0);
    // Draw top-left wing with horizontal flap scaling
    ctx.bezierCurveTo(-size * flap, -size * 0.8, -size * flap, -size * 1.5, 0, -size * 0.4);
    // Draw bottom-left wing
    ctx.bezierCurveTo(-size * 0.8 * flap, 0, -size * flap, size * 0.8, 0, size * 0.2);
    ctx.closePath();
    ctx.fill();

    // Right wings
    ctx.beginPath();
    ctx.moveTo(0, 0);
    // Draw top-right wing
    ctx.bezierCurveTo(size * flap, -size * 0.8, size * flap, -size * 1.5, 0, -size * 0.4);
    // Draw bottom-right wing
    ctx.bezierCurveTo(size * 0.8 * flap, 0, size * flap, size * 0.8, 0, size * 0.2);
    ctx.closePath();
    ctx.fill();

    // Antennae
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.3);
    ctx.quadraticCurveTo(-2, -size * 0.7, -4, -size * 0.9);
    ctx.moveTo(0, -size * 0.3);
    ctx.quadraticCurveTo(2, -size * 0.7, 4, -size * 0.9);
    ctx.stroke();
  }

  drawHeart(ctx, p) {
    const s = p.size;
    ctx.rotate(p.rot);
    ctx.fillStyle = '#ff4d6d'; // Pink/Red heart
    ctx.shadowBlur = 12;
    ctx.shadowColor = 'rgba(255, 77, 109, 0.6)';
    
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.3);
    // Left curve
    ctx.bezierCurveTo(-s * 0.6, -s * 1.0, -s * 1.2, -s * 0.4, -s * 1.2, s * 0.3);
    ctx.bezierCurveTo(-s * 1.2, s * 0.9, -s * 0.6, s * 1.4, 0, s * 2.0);
    // Right curve
    ctx.bezierCurveTo(s * 0.6, s * 1.4, s * 1.2, s * 0.9, s * 1.2, s * 0.3);
    ctx.bezierCurveTo(s * 1.2, -s * 0.4, s * 0.6, -s * 1.0, 0, -s * 0.3);
    ctx.closePath();
    ctx.fill();
  }

  drawFlower(ctx, p) {
    const s = p.size;
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color; // Rose pink, yellow or gold petals
    ctx.shadowBlur = 8;
    ctx.shadowColor = p.color;
    
    // Draw 5 petals
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.8, s * 0.5, s * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Golden flower center
    ctx.fillStyle = '#ffdd00';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // API Methods
  addCursorSparkle(x, y) {
    const count = 3;
    const colors = ['#ffffff', '#ffea00', '#ffd2eb', '#cce6ff'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 1.2 + 0.4;
      this.cursorParticles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.4, // float up
        gravity: 0.02,
        size: Math.random() * 6 + 4,
        alpha: 1.0,
        decay: 0.015 + Math.random() * 0.015,
        rotation: Math.random() * Math.PI,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  addClickBurst(x, y) {
    const count = 28;
    const colors = ['#ffcc00', '#ffe680', '#ffffff', '#ff66b2', '#80e5ff'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.5 + 1.5;
      this.cursorParticles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.08,
        size: Math.random() * 8 + 6,
        alpha: 1.0,
        decay: 0.012 + Math.random() * 0.012,
        rotation: Math.random() * Math.PI,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  startPortal(x, y) {
    this.portalX = x;
    this.portalY = y;
    this.portalActive = true;
  }

  stopPortal() {
    this.portalActive = false;
  }

  triggerGiftOpening(x, y) {
    const dustCount = 140;
    const butterflyCount = 15;
    const itemColors = ['#ff66b2', '#ff4d6d', '#ff99dd', '#ffd3e2', '#ffd000', '#ffa600'];
    
    // 1. Spawn Golden & Magical Dust
    for (let i = 0; i < dustCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      this.giftParticles.push({
        type: 'dust',
        x: x,
        y: y - 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5, // launch upwards
        gravity: 0.06,
        size: Math.random() * 2.8 + 0.8,
        color: Math.random() > 0.4 ? '#ffcc00' : '#ffffff',
        alpha: Math.random() * 0.8 + 0.2,
        decay: 0.006 + Math.random() * 0.01
      });
    }

    // 2. Spawn Butterflies
    for (let i = 0; i < butterflyCount; i++) {
      this.giftParticles.push({
        type: 'butterfly',
        x: x + (Math.random() * 80 - 40),
        y: y - 20,
        flapTime: Math.random() * 10,
        angle: -Math.PI / 2 + (Math.random() * 0.6 - 0.3), // Fly upwards mostly
        speedY: Math.random() * 1.5 + 1.2,
        size: Math.random() * 4 + 7,
        color: itemColors[Math.floor(Math.random() * itemColors.length)],
        alpha: 1.0,
        decay: 0.003 + Math.random() * 0.003
      });
    }

    // 3. Spawn Floating Hearts and Flowers
    const heartCount = 20;
    for (let i = 0; i < heartCount; i++) {
      const pType = Math.random() > 0.55 ? 'heart' : 'flower';
      this.giftParticles.push({
        type: pType,
        x: x + (Math.random() * 100 - 50),
        y: y - 15,
        speedY: Math.random() * 0.8 + 0.6,
        size: Math.random() * 3 + 5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: 0.01 - Math.random() * 0.02,
        timeOffset: Math.random() * 100,
        color: itemColors[Math.floor(Math.random() * itemColors.length)],
        alpha: 1.0,
        decay: 0.004 + Math.random() * 0.004
      });
    }
  }
}

// Export global instance reference
window.ParticleEngine = ParticleEngine;
