/**
 * Premium Cinematic Birthday Animation - Three.js WebGL Gift Box Controller
 * Author: Antigravity
 * Co-developed with the USER.
 * 
 * Manages:
 * - Three.js Scene, ACES Filmic Renderer, and Shadows setup
 * - OrbitControls for 360° inspection (damping and zoom limits)
 * - Box landing bounce equations (drop physics)
 * - Hover raycasting to trigger glow updates and hint overlays
 * - Tween Homings back to front-view on click opening
 * - Mesh animations: scaling bow to 0, sliding ribbons, spinning lid,
 *   folding base side panels down by 90°
 * - Rise of 3D circular photo mesh loaded with assets/images/friend.jpg texture
 * - Projecting WebGL 3D box coordinate into 2D screen pixels for canvas butterfly bursts
 */

class GiftBoxController {
  constructor() {
    this.container = document.getElementById('giftBoxScene');
    this.mount = document.getElementById('webglContainer');
    this.hintContainer = document.querySelector('.box-hint-container');

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;

    // WebGL Groups
    this.boxGroup = null;      // Holds base bottom & side panel groups
    this.lidGroup = null;      // Holds lid mesh and bow loops
    this.photoGroup = null;    // Holds gold circular frame and friend photo plane

    // Arrays for animation indexing
    this.sidePanelGroups = []; // [front, back, left, right] hinges
    this.ribbonMeshes = [];    // side ribbon bands
    this.bowLoops = [];        // 4 loop meshes

    // Interactive Flags
    this.isOpen = false;
    this.isRotating = false; // Inspecting
    this.isLanded = false;
    this.isHovered = false;
    this.onOpenedCallback = null;

    this.time = 0;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    // Tween target coordinates for homing camera back to center
    this.isHomingCamera = false;
    this.homePosition = new THREE.Vector3(0, 0.8, 4.5);
    this.homeTarget = new THREE.Vector3(0, 0, 0);
  }

  /**
   * Initializes the Three.js Environment. Called by CinematicTimeline.
   */
  initScene() {
    const width = this.mount.clientWidth;
    const height = this.mount.clientHeight;

    // 1. Create Scene
    this.scene = new THREE.Scene();
    // Dark deep blue/purple fog for depth blending
    this.scene.fog = new THREE.FogExp2(0x04061a, 0.08);

    // 2. Create Camera
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.copy(this.homePosition);

    // Add a headlight to the camera to ensure specular highlights from any angle
    this.cameraLight = new THREE.PointLight(0xffffff, 0.9, 15);
    this.cameraLight.position.set(0, 0, 0); // centered at camera
    this.camera.add(this.cameraLight);
    this.scene.add(this.camera);

    // 3. Create WebGL Renderer with Shadow Mapping
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.mount.appendChild(this.renderer.domElement);

    // 4. Install OrbitControls
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 7.0;
    this.controls.minPolarAngle = Math.PI / 4;  // Don't view from underneath ground
    this.controls.maxPolarAngle = Math.PI / 2.05; // Stay slightly above ground
    this.controls.target.copy(this.homeTarget);
    this.controls.enabled = false; // Lock initially during falling sequence

    // 5. Add Lighting
    this.setupLights();

    // 6. Add Ground Shadow Catcher
    this.setupGround();

    // 7. Programmatically construct 3D Gift Box
    this.buildGiftBox();

    // 8. Event Bindings
    window.addEventListener('resize', () => this.onResize());

    // MouseMove for hover raycast
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));

    // Native Double Click to Open
    this.renderer.domElement.addEventListener('dblclick', (e) => {
      if (!this.isLanded || this.isOpen) return;
      if (this.raycastBox()) {
        this.triggerOpeningSequence();
      }
    });

    // Touch double-tap checking for mobile devices
    let lastTap = 0;
    this.renderer.domElement.addEventListener('touchend', (e) => {
      if (!this.isLanded || this.isOpen) return;
      const currentTime = new Date().getTime();
      const tapLength = currentTime - lastTap;
      if (tapLength < 300 && tapLength > 0) {
        if (this.raycastBox()) {
          this.triggerOpeningSequence();
        }
        e.preventDefault();
      }
      lastTap = currentTime;
    });

    // Run render loop
    this.animate();
  }

  setupLights() {
    // Ambient light with blue night color
    const ambient = new THREE.AmbientLight(0x0e133c, 0.95);
    this.scene.add(ambient);

    // Directional sunlight/moonlight casting soft PBR shadows
    const sunLight = new THREE.DirectionalLight(0xfff3d1, 1.25);
    sunLight.position.set(5, 8, 5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 25;
    sunLight.shadow.camera.left = -3;
    sunLight.shadow.camera.right = 3;
    sunLight.shadow.camera.top = 3;
    sunLight.shadow.camera.bottom = -3;
    this.scene.add(sunLight);

    // Primary fill light to illuminate dark back and left faces
    const fillLight = new THREE.DirectionalLight(0x7a8cff, 0.85); // soft night blue fill
    fillLight.position.set(-6, 3, -6);
    this.scene.add(fillLight);

    // Front-left highlight fill light to make metallic reflection shine on all sides
    const leftFillLight = new THREE.DirectionalLight(0xffe5b4, 0.7); // warm peach highlight
    leftFillLight.position.set(-6, 4, 6);
    this.scene.add(leftFillLight);

    // Dynamic warm gold glow light inside/above portal
    this.goldGlowLight = new THREE.PointLight(0xffaa00, 0, 10);
    this.goldGlowLight.position.set(0, 1.5, 0);
    this.scene.add(this.goldGlowLight);
  }

  setupGround() {
    const groundGeo = new THREE.PlaneGeometry(15, 15);
    // ShadowMaterial captures shadows cast on transparent ground plane
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.42 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.85; // Align ground beneath landing point
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  /**
   * Constructs the 3D base plates, hinge groups, ribbons, lid, and bow.
   */
  buildGiftBox() {
    this.boxGroup = new THREE.Group();
    this.scene.add(this.boxGroup);

    // 1. Specular Materials Setup
    this.boxMaterial = new THREE.MeshPhongMaterial({
      color: 0x120e3a,         // Royal deep blue paint
      shininess: 90,
      specular: 0x4444ff
    });

    this.goldMaterial = new THREE.MeshPhongMaterial({
      color: 0xd4af37,         // High metallic gold
      shininess: 120,
      specular: 0xffffff
    });

    // 2. Base Bottom Plate
    const bottomGeo = new THREE.BoxGeometry(1.6, 0.08, 1.6);
    const bottomMesh = new THREE.Mesh(bottomGeo, this.boxMaterial);
    bottomMesh.position.y = -0.81;
    bottomMesh.receiveShadow = true;
    bottomMesh.castShadow = true;
    this.boxGroup.add(bottomMesh);

    // 3. Side Panels (grouped on bottom edge hinges to pivot open by 90deg)
    // Hinge 1: Front panel (rotates around local X-axis)
    this.frontPanelHinge = new THREE.Group();
    this.frontPanelHinge.position.set(0, -0.8, 0.8);
    this.boxGroup.add(this.frontPanelHinge);
    const frontPanelGeo = new THREE.BoxGeometry(1.58, 1.6, 0.06);
    const frontPanelMesh = new THREE.Mesh(frontPanelGeo, this.boxMaterial);
    frontPanelMesh.position.set(0, 0.8, -0.03); // Shift half height/depth
    frontPanelMesh.castShadow = true;
    frontPanelMesh.receiveShadow = true;
    this.frontPanelHinge.add(frontPanelMesh);

    // Front vertical ribbon overlay
    const fRibbonGeo = new THREE.BoxGeometry(0.24, 1.61, 0.02);
    const fRibbonMesh = new THREE.Mesh(fRibbonGeo, this.goldMaterial);
    fRibbonMesh.position.set(0, 0.8, 0.01);
    this.frontPanelHinge.add(fRibbonMesh);
    this.ribbonMeshes.push(fRibbonMesh);

    // Front horizontal ribbon overlay (forms intersecting cross)
    const fRibbonHMesh = new THREE.Mesh(new THREE.BoxGeometry(1.59, 0.24, 0.02), this.goldMaterial);
    fRibbonHMesh.position.set(0, 0.8, 0.011); // sit slightly on top of vertical ribbon
    this.frontPanelHinge.add(fRibbonHMesh);
    this.ribbonMeshes.push(fRibbonHMesh);

    // Hinge 2: Back panel
    this.backPanelHinge = new THREE.Group();
    this.backPanelHinge.position.set(0, -0.8, -0.8);
    this.boxGroup.add(this.backPanelHinge);
    const backPanelMesh = new THREE.Mesh(frontPanelGeo, this.boxMaterial);
    backPanelMesh.position.set(0, 0.8, 0.03);
    backPanelMesh.castShadow = true;
    backPanelMesh.receiveShadow = true;
    this.backPanelHinge.add(backPanelMesh);

    // Back vertical ribbon overlay
    const bRibbonMesh = new THREE.Mesh(fRibbonGeo, this.goldMaterial);
    bRibbonMesh.position.set(0, 0.8, -0.01);
    this.backPanelHinge.add(bRibbonMesh);
    this.ribbonMeshes.push(bRibbonMesh);

    // Back horizontal ribbon overlay
    const bRibbonHMesh = new THREE.Mesh(new THREE.BoxGeometry(1.59, 0.24, 0.02), this.goldMaterial);
    bRibbonHMesh.position.set(0, 0.8, -0.011);
    this.backPanelHinge.add(bRibbonHMesh);
    this.ribbonMeshes.push(bRibbonHMesh);

    // Hinge 3: Left panel (pivots around Z-axis)
    this.leftPanelHinge = new THREE.Group();
    this.leftPanelHinge.position.set(-0.8, -0.8, 0);
    this.boxGroup.add(this.leftPanelHinge);
    const leftPanelGeo = new THREE.BoxGeometry(0.06, 1.6, 1.58);
    const leftPanelMesh = new THREE.Mesh(leftPanelGeo, this.boxMaterial);
    leftPanelMesh.position.set(0.03, 0.8, 0);
    leftPanelMesh.castShadow = true;
    leftPanelMesh.receiveShadow = true;
    this.leftPanelHinge.add(leftPanelMesh);

    // Left vertical ribbon overlay
    const lRibbonGeo = new THREE.BoxGeometry(0.02, 1.61, 0.24);
    const lRibbonMesh = new THREE.Mesh(lRibbonGeo, this.goldMaterial);
    lRibbonMesh.position.set(-0.01, 0.8, 0);
    this.leftPanelHinge.add(lRibbonMesh);
    this.ribbonMeshes.push(lRibbonMesh);

    // Left horizontal ribbon overlay
    const lRibbonHMesh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.24, 1.59), this.goldMaterial);
    lRibbonHMesh.position.set(-0.011, 0.8, 0);
    this.leftPanelHinge.add(lRibbonHMesh);
    this.ribbonMeshes.push(lRibbonHMesh);

    // Hinge 4: Right panel
    this.rightPanelHinge = new THREE.Group();
    this.rightPanelHinge.position.set(0.8, -0.8, 0);
    this.boxGroup.add(this.rightPanelHinge);
    const rightPanelMesh = new THREE.Mesh(leftPanelGeo, this.boxMaterial);
    rightPanelMesh.position.set(-0.03, 0.8, 0);
    rightPanelMesh.castShadow = true;
    rightPanelMesh.receiveShadow = true;
    this.rightPanelHinge.add(rightPanelMesh);

    // Right vertical ribbon overlay
    const rRibbonMesh = new THREE.Mesh(lRibbonGeo, this.goldMaterial);
    rRibbonMesh.position.set(0.01, 0.8, 0);
    this.rightPanelHinge.add(rRibbonMesh);
    this.ribbonMeshes.push(rRibbonMesh);

    // Right horizontal ribbon overlay
    const rRibbonHMesh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.24, 1.59), this.goldMaterial);
    rRibbonHMesh.position.set(0.011, 0.8, 0);
    this.rightPanelHinge.add(rRibbonHMesh);
    this.ribbonMeshes.push(rRibbonHMesh);

    // Collect all side hinges
    this.sidePanelGroups = [
      this.frontPanelHinge,
      this.backPanelHinge,
      this.leftPanelHinge,
      this.rightPanelHinge
    ];

    // 4. Box Lid Group (Sits on top of the base side panels)
    this.lidGroup = new THREE.Group();
    this.lidGroup.position.set(0, 0.8, 0);
    this.boxGroup.add(this.lidGroup);

    // Lid top cover
    const lidTopGeo = new THREE.BoxGeometry(1.68, 0.08, 1.68);
    const lidTopMesh = new THREE.Mesh(lidTopGeo, this.boxMaterial);
    lidTopMesh.position.set(0, 0.04, 0);
    lidTopMesh.castShadow = true;
    this.lidGroup.add(lidTopMesh);

    // Lid side flaps
    const flapFrontGeo = new THREE.BoxGeometry(1.68, 0.28, 0.04);
    const flapFront = new THREE.Mesh(flapFrontGeo, this.boxMaterial);
    flapFront.position.set(0, -0.1, 0.82);
    this.lidGroup.add(flapFront);

    const flapBack = new THREE.Mesh(flapFrontGeo, this.boxMaterial);
    flapBack.position.set(0, -0.1, -0.82);
    this.lidGroup.add(flapBack);

    const flapLeftGeo = new THREE.BoxGeometry(0.04, 0.28, 1.68);
    const flapLeft = new THREE.Mesh(flapLeftGeo, this.boxMaterial);
    flapLeft.position.set(-0.82, -0.1, 0);
    this.lidGroup.add(flapLeft);

    const flapRight = new THREE.Mesh(flapLeftGeo, this.boxMaterial);
    flapRight.position.set(0.82, -0.1, 0);
    this.lidGroup.add(flapRight);

    // Lid Gold Ribbon Cross bands
    const lidRibbonV = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 1.69), this.goldMaterial);
    lidRibbonV.position.set(0, 0.042, 0);
    this.lidGroup.add(lidRibbonV);

    const lidRibbonH = new THREE.Mesh(new THREE.BoxGeometry(1.69, 0.09, 0.24), this.goldMaterial);
    lidRibbonH.position.set(0, 0.042, 0);
    this.lidGroup.add(lidRibbonH);

    // Lid Bow Loops (4 loops forming a central gold knot)
    this.bowGroup = new THREE.Group();
    this.bowGroup.position.set(0, 0.08, 0);
    this.lidGroup.add(this.bowGroup);

    // 4 loop rings
    const loopGeo = new THREE.TorusGeometry(0.18, 0.04, 12, 48);
    for (let i = 0; i < 4; i++) {
      const loopMesh = new THREE.Mesh(loopGeo, this.goldMaterial);
      loopMesh.rotation.y = (i * Math.PI) / 2;
      loopMesh.rotation.x = Math.PI / 6;
      loopMesh.scale.set(1.4, 0.8, 1.0);
      this.bowGroup.add(loopMesh);
      this.bowLoops.push(loopMesh);
    }

    // 5. Rectangular Premium 3D Photo Group (initially flat, hidden inside bottom box)
    this.photoGroup = new THREE.Group();
    this.photoGroup.position.set(0, -0.75, 0);
    this.photoGroup.rotation.set(-Math.PI / 2, 0, 0); // Flat, backing up
    this.photoGroup.visible = false;
    this.scene.add(this.photoGroup);

    // Canvas drawing for premium backing texture
    const backCanvas = document.createElement('canvas');
    backCanvas.width = 512;
    backCanvas.height = 512;
    const backCtx = backCanvas.getContext('2d');

    // Royal blue enamel/lacquer lacquer
    backCtx.fillStyle = '#120e3a';
    backCtx.fillRect(0, 0, 512, 512);

    // Polished gold borders
    backCtx.strokeStyle = '#d4af37';
    backCtx.lineWidth = 20;
    backCtx.strokeRect(10, 10, 492, 492);
    backCtx.lineWidth = 4;
    backCtx.strokeRect(30, 30, 452, 452);

    // Corner filigrees
    backCtx.strokeStyle = '#d4af37';
    backCtx.lineWidth = 6;
    const drawCorner = (x, y, dx, dy) => {
      backCtx.beginPath();
      backCtx.moveTo(x + dx * 60, y);
      backCtx.lineTo(x, y + dy * 60);
      backCtx.stroke();
    };
    drawCorner(30, 30, 1, 1);
    drawCorner(482, 30, -1, 1);
    drawCorner(30, 482, 1, -1);
    drawCorner(482, 482, -1, -1);

    // Gold medallion crest
    backCtx.fillStyle = '#d4af37';
    backCtx.beginPath();
    backCtx.arc(256, 256, 64, 0, Math.PI * 2);
    backCtx.fill();

    // Crest logo/emblem
    backCtx.fillStyle = '#120e3a';
    backCtx.font = 'bold 50px serif';
    backCtx.textAlign = 'center';
    backCtx.textBaseline = 'middle';
    backCtx.fillText('✨', 256, 250);

    // Greeting inscriptions
    backCtx.fillStyle = '#ffffff';
    backCtx.font = 'italic 20px serif';
    backCtx.fillText('To My Dearest Friend', 256, 368);
    backCtx.fillStyle = '#d4af37';
    backCtx.font = 'bold 28px serif';
    backCtx.fillText('VIBHA', 256, 405);

    const backTexture = new THREE.CanvasTexture(backCanvas);

    // Create materials array for the 3D frame box
    // Size: 1.1 width, 1.5 height, 0.05 thickness
    const frameMaterials = [
      this.goldMaterial, // Right
      this.goldMaterial, // Left
      this.goldMaterial, // Top
      this.goldMaterial, // Bottom
      this.goldMaterial, // Front face (will be covered by inset photo plane)
      new THREE.MeshPhongMaterial({ map: backTexture, shininess: 80, specular: 0xffffff }) // Back face
    ];

    const frameBoxGeo = new THREE.BoxGeometry(1.1, 1.5, 0.05);
    const frameBoxMesh = new THREE.Mesh(frameBoxGeo, frameMaterials);
    frameBoxMesh.castShadow = true;
    frameBoxMesh.receiveShadow = true;
    this.photoGroup.add(frameBoxMesh);

    // Inset Front Photo plane (MeshBasicMaterial maps image texture)
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load('assets/images/friend.jpeg', (texture) => {
      const photoGeo = new THREE.PlaneGeometry(1.02, 1.42);
      const photoMat = new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.DoubleSide
      });
      const photoMesh = new THREE.Mesh(photoGeo, photoMat);
      photoMesh.position.z = 0.026;
      this.photoGroup.add(photoMesh);
    });

    // Gold inner border bevel framing
    const innerBorderGeo = new THREE.BoxGeometry(1.04, 1.44, 0.052);
    const innerBorderMesh = new THREE.Mesh(innerBorderGeo, this.goldMaterial);
    innerBorderMesh.position.z = 0.001;
    this.photoGroup.add(innerBorderMesh);

    // Glass sweep reflection overlay
    const glassGeo = new THREE.PlaneGeometry(1.02, 1.42);
    const glassMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.12,
      shininess: 240,
      specular: 0xffffff,
      blending: THREE.AdditiveBlending
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.z = 0.027; // sits right in front of the photo
    this.photoGroup.add(glassMesh);

    // Narrow diagonal glass reflection sweep highlight
    const sweepGeo = new THREE.PlaneGeometry(0.18, 2.6);
    const sweepMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending
    });
    this.sweepMesh = new THREE.Mesh(sweepGeo, sweepMat);
    this.sweepMesh.rotation.z = Math.PI / 4;
    this.sweepMesh.position.z = 0.028; // sits directly in front of the glass
    this.sweepMesh.visible = false;
    this.photoGroup.add(this.sweepMesh);

    // Off-centered placement rotation initialization
    this.boxGroup.position.y = 8; // Drop height starts at y=8
  }

  /**
   * Starts drop falling sequence.
   */
  drop(onOpened) {
    this.onOpenedCallback = onOpened;
    this.container.classList.remove('hidden');

    // Set landing tween timeline variables
    this.dropStartTime = Date.now();
    this.dropDuration = 1200; // ms
    this.isDropping = true;
  }

  /**
   * Landing impacts visual shakes & sound sweeps.
   */
  triggerLandingEffect() {
    this.isLanded = true;
    this.isDropping = false;

    // Snaps box perfectly to center bottom coordinate
    this.boxGroup.position.y = 0;

    // Play landing thud audio
    if (window.audioEngine) {
      window.audioEngine.playSFX('landing');
    }

    // Trigger screen shakes
    if (window.effectsManager) {
      window.effectsManager.screenShake(14, 500);
    }

    // Raycast box screen pixel to fire particle dust trails
    const screenPos = this.getBoxScreenPosition();
    if (window.particleEngine) {
      // Landing dust ring
      for (let i = 0; i < 25; i++) {
        const angle = Math.PI + Math.random() * Math.PI; // upwards semi-circle arc
        const speed = Math.random() * 2.2 + 0.8;
        window.particleEngine.cursorParticles.push({
          x: screenPos.x,
          y: screenPos.y + 40, // offset below center
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.05,
          size: Math.random() * 3 + 2,
          color: '#ffcc00',
          alpha: 0.85,
          decay: 0.02,
          rotation: Math.random() * Math.PI
        });
      }
    }
  }

  enterInspectionMode() {
    if (this.isRotating || this.isOpen) return;
    this.isRotating = true;
    this.controls.enabled = true; // Unlock OrbitControls!

    // Play transition sound
    if (window.audioEngine) {
      window.audioEngine.playSFX('sparkle');
    }
  }

  /**
   * Homes camera, unties bow loops, slides ribbons, pivots side groups, rises photo.
   */
  /**
   * Homes camera, unties bow loops, slides ribbons, pivots side groups, rises photo.
   */
  triggerOpeningSequence() {
    if (this.isOpen) return;
    this.isOpen = true;
    this.controls.enabled = false; // Lock OrbitControls immediately

    // Fades out hint card
    this.hintContainer.style.opacity = '0';
    this.mount.style.cursor = 'default';

    // 1. Smoothly transition camera back to home position (tween homing)
    this.isHomingCamera = true;
    this.cameraHomingProgress = 0;

    // 2. Untie gold bow loops (scale to 0) and slide ribbons
    if (window.audioEngine) {
      window.audioEngine.playSFX('ribbon');
    }

    this.openStartTime = Date.now();
    this.isOpening = true;
    this.particlesTriggered = false;

    // 3. Set up GSAP timeline for photo reveal (triggers at 2.8s relative to box open start)
    if (typeof gsap !== 'undefined') {
      const revealTl = gsap.timeline({
        delay: 2.8, // starts exactly at Stage D
        onStart: () => {
          this.photoGroup.visible = true;
          this.photoGroup.position.set(0, -0.75, 0);
          this.photoGroup.rotation.set(-Math.PI / 2, 0, 0); // flat, backing up
          this.photoGroup.scale.set(1.0, 1.0, 1.0);
        },
        onComplete: () => {
          // Transition to letters
          this.isOpening = false;
          if (this.onOpenedCallback) {
            this.onOpenedCallback();
          }
        }
      });

      // Step A: Rise vertically (duration: 1.6s)
      revealTl.to(this.photoGroup.position, {
        y: 1.0,
        duration: 1.6,
        ease: "power2.out",
        onUpdate: () => {
          // Emit sparkles underneath during rise
          if (window.particleEngine && Math.random() < 0.4) {
            const screenPos = this.getBoxScreenPosition();
            window.particleEngine.cursorParticles.push({
              x: screenPos.x + (Math.random() - 0.5) * 80,
              y: screenPos.y + 40,
              vx: (Math.random() - 0.5) * 1.5,
              vy: -Math.random() * 1.2 - 0.6,
              gravity: 0.02,
              size: Math.random() * 3.5 + 1.5,
              color: '#ffd700',
              alpha: 0.95,
              decay: 0.02,
              rotation: Math.random() * Math.PI
            });
          }
        }
      });

      // Step B: Tilt upward (duration: 1.0s)
      revealTl.to(this.photoGroup.rotation, {
        x: -Math.PI, // upright position standing on edge
        duration: 1.0,
        ease: "power2.inOut"
      });

      // Step C: Coin Flip 180deg (duration: 1.4s)
      revealTl.to(this.photoGroup.rotation, {
        x: -2 * Math.PI, // 180deg flip around X to show front photo face
        duration: 1.4,
        ease: "back.out(1.1)",
        onStart: () => {
          // Trigger screen shake & chime sound slightly before the flip finishes
          gsap.delayedCall(0.65, () => {
            this.triggerPhotoRevealEffects();
          });
        }
      });
    } else {
      // Fallback if GSAP fails to load (very basic linear rise/flip)
      setTimeout(() => {
        this.photoGroup.visible = true;
        this.photoGroup.position.y = 1.0;
        this.photoGroup.rotation.x = -2 * Math.PI;
        this.triggerPhotoRevealEffects();
        setTimeout(() => {
          this.isOpening = false;
          if (this.onOpenedCallback) this.onOpenedCallback();
        }, 1500);
      }, 2800);
    }
  }

  /**
   * Triggers chime sound FX, bright screen flash, and dense particle ring.
   */
  triggerPhotoRevealEffects() {
    // Play magical chime SFX
    if (window.audioEngine) {
      window.audioEngine.playSFX('sparkle');
      window.audioEngine.triggerMelodyChord('I'); // major key release chord
    }

    // Screen flash bloom
    if (window.effectsManager) {
      window.effectsManager.screenShake(20, 600);
      const flash = document.getElementById('screenFlash');
      if (flash) {
        flash.style.opacity = '0.9';
        flash.style.background = '#ffffff';
        gsap.to(flash.style, { opacity: 0, duration: 1.2, ease: "power2.out" });
      }
    }

    // Emit a dense ring of magical particles
    const screenPos = this.getBoxScreenPosition();
    if (window.particleEngine) {
      // 1. Butterfly burst
      window.particleEngine.triggerGiftOpening(screenPos.x, screenPos.y);

      // 2. Ring of fairy dust / petals / hearts
      for (let i = 0; i < 40; i++) {
        const angle = (i / 40) * Math.PI * 2;
        const speed = Math.random() * 4.0 + 2.0;
        const colors = ['#ffd700', '#ffb6c1', '#ffffff', '#e0b0ff'];
        window.particleEngine.cursorParticles.push({
          x: screenPos.x,
          y: screenPos.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.01,
          size: Math.random() * 4.5 + 2.0,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1.0,
          decay: 0.015,
          rotation: Math.random() * Math.PI
        });
      }
    }
  }

  /**
   * Core WebGL Animation tick loop.
   */
  animate() {
    requestAnimationFrame(() => this.animate());
    this.time += 0.015;

    // 1. OrbitControls Dampings
    if (this.controls && this.controls.enabled) {
      this.controls.update();
    }

    // 2. Interpolate Camera home coordinates on double click
    if (this.isHomingCamera) {
      this.cameraHomingProgress += 0.04;
      if (this.cameraHomingProgress >= 1.0) {
        this.cameraHomingProgress = 1.0;
        this.isHomingCamera = false;
      }
      // Lerp camera position & target
      this.camera.position.lerpVectors(this.camera.position, this.homePosition, this.cameraHomingProgress);
      this.controls.target.lerpVectors(this.controls.target, this.homeTarget, this.cameraHomingProgress);
    }

    // 3. Falling physics curve
    if (this.isDropping) {
      const elapsed = Date.now() - this.dropStartTime;
      const progress = Math.min(elapsed / this.dropDuration, 1.0);

      // Eased quadratic fall
      const startY = 8;
      const targetY = 0;

      if (progress < 0.6) {
        // Fall phase
        const ratio = progress / 0.6;
        this.boxGroup.position.y = startY - (startY - targetY) * (ratio * ratio);
      } else {
        // Bounce phase
        const ratio = (progress - 0.6) / 0.4; // 0 to 1 over bounce
        // Math sine bounce curve decay
        this.boxGroup.position.y = targetY + Math.sin(ratio * Math.PI) * 0.4 * (1.0 - ratio);

        // Squashes & stretches meshes
        const scaleY = 1.0 - Math.sin(ratio * Math.PI) * 0.15 * (1.0 - ratio);
        this.boxGroup.scale.set(1.0 + (1.0 - scaleY) * 0.5, scaleY, 1.0 + (1.0 - scaleY) * 0.5);
      }

      if (progress >= 1.0) {
        this.boxGroup.scale.set(1, 1, 1);
        this.triggerLandingEffect();
      }
    }

    // 4. Soft float loop inside WebGL scene (on hover)
    if (this.isLanded && !this.isOpen && !this.isRotating) {
      if (this.isHovered) {
        // Float box up/down slowly on sine wave
        this.boxGroup.position.y = Math.sin(this.time * 2.0) * 0.08;
        // Pulse internal glow light
        this.goldGlowLight.intensity = 0.5 + Math.sin(this.time * 4.0) * 0.25;
      } else {
        // Decays back to ground
        this.boxGroup.position.y += (0 - this.boxGroup.position.y) * 0.1;
        this.goldGlowLight.intensity += (0 - this.goldGlowLight.intensity) * 0.1;
      }
    }

    // 5. Box opening timeline steps
    if (this.isOpening) {
      const elapsed = Date.now() - this.openStartTime;

      // Stage A: Ribbon Untie & bow shrink (0s - 1.0s)
      const stageAProgress = Math.min(elapsed / 1000, 1.0);
      if (stageAProgress <= 1.0) {
        // Shrunk bow loops
        this.bowGroup.scale.set(1.0 - stageAProgress, 1.0 - stageAProgress, 1.0 - stageAProgress);
        // Slide ribbon down
        this.ribbonMeshes.forEach(mesh => {
          mesh.scale.y = 1.0 - stageAProgress;
        });
      }

      // Stage B: Lid flies up (1.0s - 1.6s)
      if (elapsed > 1000) {
        const lidElapsed = elapsed - 1000;
        const stageBProgress = Math.min(lidElapsed / 600, 1.0);

        // Translates upward and spins
        this.lidGroup.position.y = 0.8 + (stageBProgress * 3.5);
        this.lidGroup.rotation.x = -stageBProgress * 1.5;
        this.lidGroup.rotation.y = stageBProgress * 2.5;
        this.lidGroup.scale.set(1.0 - stageBProgress, 1.0 - stageBProgress, 1.0 - stageBProgress);
      }

      // Stage C: Side panels pivot down (1.6s - 2.8s)
      if (elapsed > 1600) {
        const panelElapsed = elapsed - 1600;
        const stageCProgress = Math.min(panelElapsed / 1000, 1.0);

        // Pivot each hinge from 0 to 90 degrees (Math.PI / 2)
        const angle = stageCProgress * (Math.PI / 2.02); // lay flat

        this.frontPanelHinge.rotation.x = angle;
        this.backPanelHinge.rotation.x = -angle;
        this.leftPanelHinge.rotation.z = angle;
        this.rightPanelHinge.rotation.z = -angle;

        // Warm gold light shines from box center
        this.goldGlowLight.intensity = stageCProgress * 3.0;
        this.goldGlowLight.position.y = -0.5 + stageCProgress * 1.5;
      }

      // Stage D and reveal transition are now handled via the GSAP timeline in triggerOpeningSequence()
    }

    // 6. Photo Floating & glass reflection sweeps once revealed
    if (this.isOpen && !this.isOpening && this.photoGroup.visible) {
      // Slow vertical float (breathing)
      this.photoGroup.position.y = 1.0 + Math.sin(this.time * 1.5) * 0.08;
      // Gentle horizontal sway (2-3 degrees left/right)
      this.photoGroup.rotation.y = Math.sin(this.time * 0.8) * 0.05;
      // Very subtle pitch sway
      this.photoGroup.rotation.x = -2 * Math.PI + Math.sin(this.time * 0.45) * 0.02;

      // Animate glass reflection sweep
      if (this.sweepMesh) {
        // Runs every 4 seconds
        const cycle = (Date.now() % 4000) / 4000; // 0 to 1
        if (cycle < 0.4) {
          const sweepProgress = cycle / 0.4; // 0 to 1
          this.sweepMesh.position.x = -0.8 + sweepProgress * 1.6;
          this.sweepMesh.material.opacity = Math.sin(sweepProgress * Math.PI) * 0.22;
          this.sweepMesh.visible = true;
        } else {
          this.sweepMesh.visible = false;
        }
      }
    }

    // Render Frame
    if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  /**
   * Projects the WebGL box origin into 2D viewport coordinates.
   */
  getBoxScreenPosition() {
    const vector = new THREE.Vector3(0, 0, 0);

    // project to camera normalized device coordinates
    vector.project(this.camera);

    // translate to screen pixels
    const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
    const y = (vector.y * -0.5 + 0.5) * window.innerHeight;

    return { x: x, y: y };
  }

  /**
   * Standard raycasting to check if cursor intersects box meshes.
   */
  raycastBox() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.boxGroup.children, true);
    return intersects.length > 0;
  }

  onMouseMove(e) {
    // Normalise mouse coords to range [-1, 1]
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (!this.isLanded || this.isOpen) return;

    // Check intersection to toggle hover glowing states
    const intersects = this.raycastBox();
    if (intersects) {
      this.isHovered = true;
      this.mount.style.cursor = 'none'; // enables custom gold cursor

      // Emit extra sparkles on mouse trail specifically targeting the box
      if (window.particleEngine && Math.random() < 0.25) {
        window.particleEngine.cursorParticles.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 1.2,
          vy: -Math.random() * 0.8 - 0.2,
          gravity: 0.015,
          size: Math.random() * 4.5 + 1.8,
          color: '#ffcc00',
          alpha: 0.9,
          decay: 0.02,
          rotation: Math.random() * Math.PI
        });
      }
    } else {
      this.isHovered = false;
      this.mount.style.cursor = 'default';
    }
  }

  onResize() {
    if (!this.mount) return;
    const width = this.mount.clientWidth;
    const height = this.mount.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }
}

// Export global instance reference
window.GiftBoxController = GiftBoxController;
