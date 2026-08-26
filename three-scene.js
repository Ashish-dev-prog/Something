/**
 * ============================================================
 * THREE.JS SCENE BACKGROUNDS
 * ============================================================
 * Creates per-scene environments: petals, bokeh particles,
 * starfields, night sky. Includes graceful 2D CSS fallback.
 * ============================================================
 */

class SceneBackground {
  constructor() {
    this.canvas = document.getElementById('bg-canvas');
    this.fallbackEl = document.getElementById('bg-fallback');
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.particles = [];
    this.petals = [];
    this.stars = null;
    this.clock = null;
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.currentTheme = 0;
    this.isRunning = false;
    this.raf = null;

    this._tryInit();
  }

  _tryInit() {
    if (!window.THREE || !this.canvas) {
      this._activateFallback();
      return;
    }
    try {
      this._init();
    } catch (e) {
      console.warn('WebGL unavailable, using 2D fallback.', e);
      this._activateFallback();
    }
  }

  _init() {
    const THREE = window.THREE;
    this.THREE = THREE;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 500);
    this.camera.position.z = 35;

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.clock = new THREE.Clock();

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xfff0f8, 0.9);
    this.scene.add(ambientLight);
    this.pointLight = new THREE.PointLight(0xffcce0, 1.4, 80);
    this.pointLight.position.set(0, 8, 20);
    this.scene.add(this.pointLight);

    this._buildPetals(40);
    this._buildBokeh(100);
    this._buildStars(220);

    window.addEventListener('resize', () => this._onResize());
    window.addEventListener('mousemove', e => {
      this.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      this.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    });
    window.addEventListener('touchmove', e => {
      if (e.touches.length) {
        this.targetX = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
        this.targetY = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
      }
    }, { passive: true });

    this.isRunning = true;
    this._animate();
  }

  _buildPetals(count) {
    const T = this.THREE;
    const shape = new T.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.4, 0.6, 0.7, 1.4, 0, 2.0);
    shape.bezierCurveTo(-0.7, 1.4, -0.4, 0.6, 0, 0);
    const geo = new T.ShapeGeometry(shape, 6);
    geo.center();
    const mat = new T.MeshStandardMaterial({
      color: 0xffccd6, transparent: true, opacity: 0.82,
      roughness: 0.5, side: T.DoubleSide
    });
    for (let i = 0; i < count; i++) {
      const m = mat.clone();
      m.color.setHSL(0.94 + Math.random() * 0.09, 0.65, 0.8 + Math.random() * 0.1);
      const mesh = new T.Mesh(geo, m);
      this._resetPetal(mesh, true);
      this.scene.add(mesh);
      this.petals.push(mesh);
    }
  }

  _resetPetal(mesh, initial = false) {
    mesh.position.x = (Math.random() - 0.5) * 55;
    mesh.position.y = initial ? (Math.random() - 0.5) * 45 : 28 + Math.random() * 12;
    mesh.position.z = (Math.random() - 0.5) * 25;
    const s = 0.3 + Math.random() * 0.5;
    mesh.scale.set(s, s, s);
    mesh.rotation.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28);
    mesh.userData = {
      rx: (Math.random() - 0.5) * 0.025,
      ry: (Math.random() - 0.5) * 0.025,
      rz: (Math.random() - 0.5) * 0.025,
      fall: 0.03 + Math.random() * 0.04,
      swayF: 0.4 + Math.random() * 1.2,
      swayA: 0.025 + Math.random() * 0.025,
      swayO: Math.random() * 6.28,
    };
  }

  _buildBokeh(count) {
    const T = this.THREE;
    const geo = new T.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new T.Color(0xffd6e7), new T.Color(0xe8d6ff),
      new T.Color(0xfff0d6), new T.Color(0xd6eeff),
    ];
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 70;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 55;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 35;
      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const tex = this._glowTexture();
    const mat = new T.PointsMaterial({
      size: 1.8, map: tex, transparent: true, opacity: 0.7,
      vertexColors: true, blending: T.AdditiveBlending, depthWrite: false,
    });
    this.bokeh = new T.Points(geo, mat);
    this.scene.add(this.bokeh);
  }

  _buildStars(count) {
    const T = this.THREE;
    const geo = new T.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 120;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 90;
      pos[i * 3 + 2] = -25 - Math.random() * 60;
    }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const mat = new T.PointsMaterial({
      size: 0.7, color: 0xffffff, transparent: true,
      opacity: 0.0, blending: T.AdditiveBlending,
    });
    this.stars = new T.Points(geo, mat);
    this.scene.add(this.stars);
  }

  _glowTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,220,240,0.7)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();
    return new this.THREE.CanvasTexture(c);
  }

  // ── Set theme per scene (0–7) ─────────────────────────────
  setTheme(sceneIndex) {
    if (!this.isRunning) {
      this._setFallbackTheme(sceneIndex);
      return;
    }
    this.currentTheme = sceneIndex;
    const themes = [
      // 0 loader  : soft pastel
      { ambient: 0xfff0f8, point: 0xffb3d4, ptInt: 1.2, starOp: 0.0, petalOp: 0.85 },
      // 1 opening : warm cream
      { ambient: 0xfff8f0, point: 0xffc5a0, ptInt: 1.3, starOp: 0.0, petalOp: 0.9 },
      // 2 intro   : soft warm
      { ambient: 0xfff4ee, point: 0xffb3c8, ptInt: 1.2, starOp: 0.0, petalOp: 0.85 },
      // 3 appreciation : light lavender
      { ambient: 0xf5efff, point: 0xc9b0f0, ptInt: 1.0, starOp: 0.0, petalOp: 0.8 },
      // 4 bridge  : dimming
      { ambient: 0xd4c8e0, point: 0x9b85c0, ptInt: 1.0, starOp: 0.1, petalOp: 0.5 },
      // 5 confession : intimate dark lavender
      { ambient: 0x7a6890, point: 0xb090d0, ptInt: 1.6, starOp: 0.3, petalOp: 0.3 },
      // 6 no pressure : calm warm
      { ambient: 0xe8dff5, point: 0xffc8a8, ptInt: 1.1, starOp: 0.1, petalOp: 0.6 },
      // 7 one last thing : warm
      { ambient: 0xf0e8ff, point: 0xffb8a0, ptInt: 1.2, starOp: 0.2, petalOp: 0.7 },
      // 8 ending  : night sky
      { ambient: 0x3a2d50, point: 0x9080c0, ptInt: 1.8, starOp: 0.95, petalOp: 0.3 },
    ];
    const t = themes[sceneIndex] ?? themes[0];
    const T = this.THREE;
    this.scene.children.forEach(child => {
      if (child.isAmbientLight) child.color.set(t.ambient);
    });
    if (this.pointLight) {
      this.pointLight.color.set(t.point);
      this.pointLight.intensity = t.ptInt;
    }
    if (this.stars) this.stars.material.opacity = t.starOp;
    this.petals.forEach(p => { p.material.opacity = t.petalOp; });
  }

  _setFallbackTheme(sceneIndex) {
    const bodyClasses = [
      'theme-loader','theme-opening','theme-intro','theme-appreciation',
      'theme-bridge','theme-confession','theme-nopressure','theme-onelast','theme-ending'
    ];
    document.body.className = bodyClasses[sceneIndex] ?? 'theme-loader';
  }

  _activateFallback() {
    if (this.canvas) this.canvas.style.display = 'none';
    if (this.fallbackEl) this.fallbackEl.style.display = 'block';
    this._setFallbackTheme(0);
  }

  _animate() {
    if (!this.isRunning) return;
    this.raf = requestAnimationFrame(() => this._animate());
    const dt = this.clock.getDelta();
    const t = this.clock.getElapsedTime();

    // Smooth camera parallax
    this.mouseX += (this.targetX - this.mouseX) * 0.05;
    this.mouseY += (this.targetY - this.mouseY) * 0.05;
    this.camera.position.x = this.mouseX * 3.5;
    this.camera.position.y = -this.mouseY * 2.5;
    this.camera.lookAt(0, 0, 0);

    // Petals
    this.petals.forEach(p => {
      const d = p.userData;
      p.rotation.x += d.rx; p.rotation.y += d.ry; p.rotation.z += d.rz;
      p.position.y -= d.fall;
      p.position.x += Math.sin(t * d.swayF + d.swayO) * d.swayA;
      if (p.position.y < -26) this._resetPetal(p);
    });

    // Bokeh drift
    if (this.bokeh) {
      const pos = this.bokeh.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] += Math.sin(t * 0.3 + pos[i]) * 0.008;
      }
      this.bokeh.geometry.attributes.position.needsUpdate = true;
      this.bokeh.rotation.y = t * 0.015;
    }

    // Stars twinkle
    if (this.stars) {
      this.stars.material.opacity = Math.max(0, this.stars.material.opacity);
    }

    this.renderer.render(this.scene, this.camera);
  }

  _onResize() {
    if (!this.renderer || !this.camera) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}

window.SceneBackground = SceneBackground;
