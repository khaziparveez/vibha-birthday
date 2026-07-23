/**
 * Premium Cinematic Birthday Animation - Night Sky & Shooting Stars Engine
 * Author: Antigravity
 * Co-developed with the USER.
 * 
 * Manages Scene 1 (Night Sky) and Scene 2 (Dual Shooting Stars collision).
 */

class NightSkyEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.stars = [];
    this.clouds = [];
    this.fireflies = [];
    this.auroraLayers = [];
    
    this.shootingStars = [];
    this.collisionTriggered = false;
    this.onCollisionCallback = null;
    
    this.active = false;
    this.zoomFactor = 1.0;
    this.zoomTarget = 1.05; // Gentle cinematic camera zoom
    this.zoomSpeed = 0.00015;
    
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.parallaxStrength = 15; // Parallax responsiveness

    this.time = 0;
    
    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.targetMouseX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      this.targetMouseY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    });

    this.generateStars(220);
    this.generateClouds(4);
    this.generateFireflies(35);
    this.generateAuroraLayers();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  generateStars(count) {
    this.stars = [];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height * 0.8, // Sky coverage
        size: Math.random() * 1.5 + 0.5,
        alpha: Math.random(),
        twinkleSpeed: 0.008 + Math.random() * 0.015,
        color: this.getRandomStarColor(),
        depth: Math.random() * 0.8 + 0.2 // Parallax layer depth
      });
    }
  }

  getRandomStarColor() {
    const colors = [
      'rgba(255, 255, 255, ',
      'rgba(220, 240, 255, ', // Cool blue
      'rgba(255, 240, 220, ', // Warm yellow
      'rgba(255, 220, 240, '  // Soft pink
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  generateClouds(count) {
    this.clouds = [];
    for (let i = 0; i < count; i++) {
      this.clouds.push({
        x: Math.random() * this.canvas.width * 1.5 - this.canvas.width * 0.25,
        y: this.canvas.height * 0.15 + Math.random() * this.canvas.height * 0.3,
        width: Math.random() * 300 + 200,
        height: Math.random() * 80 + 40,
        speed: 0.05 + Math.random() * 0.08,
        opacity: 0.04 + Math.random() * 0.05,
        depth: Math.random() * 0.4 + 0.1
      });
    }
  }

  generateFireflies(count) {
    this.fireflies = [];
    for (let i = 0; i < count; i++) {
      this.fireflies.push({
        x: Math.random() * this.canvas.width,
        y: this.canvas.height * 0.4 + Math.random() * this.canvas.height * 0.5,
        size: Math.random() * 2 + 1,
        angle: Math.random() * Math.PI * 2,
        speed: 0.2 + Math.random() * 0.4,
        alpha: Math.random() * 0.6 + 0.2,
        alphaDir: Math.random() > 0.5 ? 1 : -1,
        amplitude: 20 + Math.random() * 30,
        frequency: 0.005 + Math.random() * 0.01,
        initialY: 0
      });
      this.fireflies[i].initialY = this.fireflies[i].y;
    }
  }

  generateAuroraLayers() {
    // Defines standard control points for waves
    this.auroraLayers = [
      {
        color1: 'rgba(0, 255, 180, 0)',    // Teal-green
        color2: 'rgba(0, 220, 255, 0.14)',
        color3: 'rgba(120, 0, 255, 0)',
        speed: 0.0003,
        amplitude: 55,
        baseY: 0.2,
        phaseOffset: 0
      },
      {
        color1: 'rgba(130, 0, 255, 0)',   // Deep purple
        color2: 'rgba(255, 0, 150, 0.08)', // Pink-magenta
        color3: 'rgba(0, 0, 255, 0)',
        speed: 0.0002,
        amplitude: 70,
        baseY: 0.25,
        phaseOffset: Math.PI / 3
      }
    ];
  }

  triggerShootingStars(onCollision) {
    this.onCollisionCallback = onCollision;
    this.collisionTriggered = false;
    
    // Star 1: Starts top-left and moves diagonally down-right to center
    const star1 = {
      startX: -50,
      startY: -50,
      targetX: this.canvas.width / 2,
      targetY: this.canvas.height / 2 - 30,
      currentX: -50,
      currentY: -50,
      trail: [],
      color: '#fff3cc',
      glow: '#ffcc00',
      progress: 0,
      speed: 0.015
    };

    // Star 2: Starts top-right and moves diagonally down-left to center
    const star2 = {
      startX: this.canvas.width + 50,
      startY: -50,
      targetX: this.canvas.width / 2,
      targetY: this.canvas.height / 2 - 30,
      currentX: this.canvas.width + 50,
      currentY: -50,
      trail: [],
      color: '#ffeef5',
      glow: '#ff99dd',
      progress: 0,
      speed: 0.015
    };

    this.shootingStars = [star1, star2];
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
    this.time += 1;
    
    // Smooth mouse parallax easing
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    // Apply slow zoom (camera zoom forward)
    if (this.zoomFactor < this.zoomTarget) {
      this.zoomFactor += this.zoomSpeed;
    }

    this.draw();
    
    requestAnimationFrame(() => this.tick());
  }

  draw() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    ctx.clearRect(0, 0, w, h);
    
    // Save context for camera transformation matrix
    ctx.save();
    
    // Perform cinematic camera zoom and central pan offset
    ctx.translate(w / 2, h / 2);
    ctx.scale(this.zoomFactor, this.zoomFactor);
    ctx.translate(-w / 2, -h / 2);

    // 1. Draw Deep Space Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#04061a'); // Midnight black-blue
    bgGrad.addColorStop(0.4, '#0d0b30'); // Deep violet
    bgGrad.addColorStop(0.8, '#181245'); // Royal blue
    bgGrad.addColorStop(1, '#0e0b24'); // Soft horizon fade
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Draw Aurora Borealis wave bands
    this.drawAurora();

    // 3. Draw crescent moon
    this.drawMoon();

    // 4. Draw Twinkling Stars (with parallax)
    this.stars.forEach(star => {
      // Calculate twinkling alpha
      star.alpha += star.twinkleSpeed;
      if (star.alpha > 1 || star.alpha < 0) {
        star.twinkleSpeed = -star.twinkleSpeed;
        star.alpha = Math.max(0, Math.min(1, star.alpha));
      }

      // Parallax shifts based on depth
      const offsetX = this.mouseX * this.parallaxStrength * star.depth;
      const offsetY = this.mouseY * this.parallaxStrength * star.depth;

      ctx.fillStyle = star.color + star.alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(star.x + offsetX, star.y + offsetY, star.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. Draw drifting clouds
    this.drawClouds();

    // 6. Draw floating fireflies (in front of clouds/stars)
    this.drawFireflies();

    // 7. Draw Dual Shooting Stars and Collision Check
    this.drawShootingStars();

    ctx.restore();
  }

  drawMoon() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    // Position of moon: top right area
    const moonX = w * 0.8 + (this.mouseX * this.parallaxStrength * 0.25);
    const moonY = h * 0.18 + (this.mouseY * this.parallaxStrength * 0.25);
    const radius = 38;
    
    ctx.save();
    
    // Moon shadow/glow
    ctx.shadowColor = 'rgba(255, 248, 220, 0.4)';
    ctx.shadowBlur = 40;
    
    ctx.fillStyle = 'rgba(255, 245, 210, 0.92)';
    ctx.beginPath();
    // Outer crescent shape
    ctx.arc(moonX, moonY, radius, -0.4 * Math.PI, 0.6 * Math.PI, false);
    // Inner crescent cutout (creates the crescent effect)
    ctx.arc(moonX - 10, moonY - 6, radius - 2, 0.5 * Math.PI, -0.48 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
  }

  drawAurora() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    this.auroraLayers.forEach((layer, i) => {
      ctx.save();
      
      const gradient = ctx.createLinearGradient(0, 0, w, 0);
      gradient.addColorStop(0, layer.color1);
      gradient.addColorStop(0.5, layer.color2);
      gradient.addColorStop(1, layer.color3);
      
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 90;
      ctx.shadowBlur = 100;
      ctx.shadowColor = layer.color2;
      
      ctx.beginPath();
      
      // Draw wavy bezier curves stretching across canvas width
      const segments = 4;
      const step = w / segments;
      const timeVal = this.time * layer.speed + layer.phaseOffset;
      
      let cy = h * layer.baseY;
      ctx.moveTo(0, cy + Math.sin(timeVal) * layer.amplitude);
      
      for (let j = 1; j <= segments; j++) {
        const x1 = (j - 0.5) * step;
        const y1 = cy + Math.sin(timeVal + j) * layer.amplitude * 1.3;
        const x2 = j * step;
        const y2 = cy + Math.sin(timeVal + j * 1.5) * layer.amplitude;
        
        ctx.quadraticCurveTo(x1, y1, x2, y2);
      }
      
      ctx.globalCompositeOperation = 'screen';
      ctx.stroke();
      ctx.restore();
    });
  }

  drawClouds() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    
    this.clouds.forEach(cloud => {
      // Drifts cloud to the right
      cloud.x += cloud.speed;
      if (cloud.x - cloud.width > w) {
        cloud.x = -cloud.width;
      }
      
      const offsetX = this.mouseX * this.parallaxStrength * cloud.depth;
      const offsetY = this.mouseY * this.parallaxStrength * cloud.depth;

      ctx.save();
      ctx.fillStyle = `rgba(180, 195, 230, ${cloud.opacity})`;
      ctx.shadowColor = 'rgba(100, 120, 200, 0.15)';
      ctx.shadowBlur = 20;
      
      // Draw soft cloud shapes by overlaying multiple overlapping ellipses
      ctx.beginPath();
      const cx = cloud.x + offsetX;
      const cy = cloud.y + offsetY;
      ctx.arc(cx, cy, cloud.height, 0, Math.PI * 2);
      ctx.arc(cx + cloud.width * 0.3, cy - cloud.height * 0.2, cloud.height * 1.2, 0, Math.PI * 2);
      ctx.arc(cx + cloud.width * 0.6, cy + cloud.height * 0.1, cloud.height * 0.9, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    });
  }

  drawFireflies() {
    const ctx = this.ctx;
    this.fireflies.forEach(f => {
      // Floating motion using sine waves
      f.angle += f.frequency;
      f.x += Math.cos(f.angle) * f.speed;
      f.y = f.initialY + Math.sin(f.angle * 2) * f.amplitude;
      
      // Alpha twinkle pulsation
      f.alpha += 0.01 * f.alphaDir;
      if (f.alpha > 0.85 || f.alpha < 0.15) {
        f.alphaDir = -f.alphaDir;
      }
      
      // Wrap around bounds
      if (f.x < 0) f.x = this.canvas.width;
      if (f.x > this.canvas.width) f.x = 0;
      
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 160, ${f.alpha})`;
      ctx.shadowColor = 'rgba(255, 255, 0, 0.8)';
      ctx.shadowBlur = 10;
      
      ctx.beginPath();
      ctx.arc(f.x + (this.mouseX * this.parallaxStrength * 0.35), f.y + (this.mouseY * this.parallaxStrength * 0.35), f.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  drawShootingStars() {
    if (this.shootingStars.length === 0) return;
    
    const ctx = this.ctx;
    let finishedCount = 0;
    
    this.shootingStars.forEach(star => {
      star.progress += star.speed;
      if (star.progress >= 1.0) {
        star.progress = 1.0;
        finishedCount++;
      }
      
      // Linear interpolation to find current positions
      star.currentX = star.startX + (star.targetX - star.startX) * star.progress;
      star.currentY = star.startY + (star.targetY - star.startY) * star.progress;
      
      // Add current position to trail history
      star.trail.push({ x: star.currentX, y: star.currentY });
      if (star.trail.length > 25) {
        star.trail.shift();
      }
      
      // Draw tail trail
      ctx.save();
      ctx.lineCap = 'round';
      
      for (let i = 1; i < star.trail.length; i++) {
        const p1 = star.trail[i - 1];
        const p2 = star.trail[i];
        const ratio = i / star.trail.length;
        
        ctx.strokeStyle = star.color;
        ctx.lineWidth = ratio * 3.5;
        ctx.globalAlpha = ratio * 0.85;
        
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      
      // Draw glowing shooting star head
      ctx.shadowColor = star.glow;
      ctx.shadowBlur = 20;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(star.currentX, star.currentY, 4, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    });

    // Collision check
    if (finishedCount === 2 && !this.collisionTriggered) {
      this.collisionTriggered = true;
      this.shootingStars = []; // Remove shooting stars
      if (this.onCollisionCallback) {
        this.onCollisionCallback();
      }
    }
  }
}

// Export global instance reference
window.NightSkyEngine = NightSkyEngine;
