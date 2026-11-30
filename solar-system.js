(() => {
  const THREE = AFRAME.THREE;

  const ORBIT_RATE = 0.16;
  const SPIN_RATE = 0.6;
  const MIN_SPIN = 0.04;
  const MOON_RATE = 0.9;
  const BACKDROP_RADIUS = 3000;
  const STAR_COUNT = 4500;
  const BELT_COUNT = 6000;

  const loadTextures = (renderer) => {
    const anisotropy = renderer.capabilities.getMaxAnisotropy();
    const loader = new THREE.TextureLoader();
    const entries = Object.entries(window.TEXTURES).map(([name, url]) =>
      new Promise((resolve, reject) => {
        loader.load(url, (texture) => {
          if (name !== 'earthNormal') texture.encoding = THREE.sRGBEncoding;
          texture.anisotropy = anisotropy;
          resolve([name, texture]);
        }, undefined, reject);
      })
    );
    return Promise.all(entries).then(Object.fromEntries);
  };

  const radialTexture = (stops) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  };

  const atmosphereMaterial = ({ color, scale, strength }) =>
    new THREE.ShaderMaterial({
      uniforms: {
        color: { value: new THREE.Color(color) },
        strength: { value: strength },
        limb: { value: Math.sqrt(1 - 1 / (scale * scale)) }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-viewPosition.xyz);
          gl_Position = projectionMatrix * viewPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        uniform float strength;
        uniform float limb;
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float facing = clamp(-dot(normalize(vNormal), normalize(vView)) / limb, 0.0, 1.0);
          gl_FragColor = vec4(color, pow(facing, 2.2) * strength);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

  const ringMesh = (inner, outer, map) => {
    const geometry = new THREE.RingGeometry(inner, outer, 256, 1);
    const position = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    const point = new THREE.Vector3();
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i);
      uv.setXY(i, (point.length() - inner) / (outer - inner), 0.5);
    }
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
      map,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      roughness: 1
    }));
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  };

  const orbitLine = (distance, material) => {
    const points = [];
    for (let i = 0; i < 360; i++) {
      const angle = (i / 360) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * distance, 0, -Math.sin(angle) * distance));
    }
    return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), material);
  };

  const starField = () => {
    const positions = new Float32Array(STAR_COUNT * 3);
    const tints = new Float32Array(STAR_COUNT * 3);
    const sizes = new Float32Array(STAR_COUNT);
    const phases = new Float32Array(STAR_COUNT);
    const cool = new THREE.Color(0.65, 0.78, 1);
    const warm = new THREE.Color(1, 0.86, 0.68);
    const tint = new THREE.Color();

    for (let i = 0; i < STAR_COUNT; i++) {
      const y = Math.random() * 2 - 1;
      const angle = Math.random() * Math.PI * 2;
      const ring = Math.sqrt(1 - y * y);
      positions.set([Math.cos(angle) * ring, y, Math.sin(angle) * ring].map((v) => v * BACKDROP_RADIUS * 0.95), i * 3);
      tint.copy(cool).lerp(warm, Math.random()).lerp(new THREE.Color(1, 1, 1), 0.35);
      tints.set([tint.r, tint.g, tint.b], i * 3);
      sizes[i] = 1.4 + Math.pow(Math.random(), 4) * 5;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('tint', new THREE.BufferAttribute(tints, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('phase', new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, pixelRatio: { value: window.devicePixelRatio } },
      vertexShader: `
        attribute vec3 tint;
        attribute float size;
        attribute float phase;
        uniform float time;
        uniform float pixelRatio;
        varying vec3 vTint;
        varying float vTwinkle;
        void main() {
          vTint = tint;
          vTwinkle = 0.7 + 0.3 * sin(time * 1.4 + phase);
          gl_PointSize = size * pixelRatio;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vTint;
        varying float vTwinkle;
        void main() {
          float falloff = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
          gl_FragColor = vec4(vTint * vTwinkle, falloff);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const stars = new THREE.Points(geometry, material);
    stars.frustumCulled = false;
    return stars;
  };

  const asteroidBelt = () => {
    const positions = new Float32Array(BELT_COUNT * 3);
    for (let i = 0; i < BELT_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 88 + (Math.random() + Math.random() - 1) * 9;
      const height = (Math.random() + Math.random() - 1) * 1.6;
      positions.set([Math.cos(angle) * distance, height, -Math.sin(angle) * distance], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return new THREE.Points(geometry, new THREE.PointsMaterial({
      size: 0.4,
      color: 0x9c8b78,
      map: radialTexture([[0, 'rgba(255,255,255,1)'], [0.6, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]),
      transparent: true,
      depthWrite: false
    }));
  };

  AFRAME.registerComponent('solar-system', {
    init() {
      this.ready = false;
      this.paused = false;
      this.speed = 1;
      this.bodies = {};
      this.cameraPosition = new THREE.Vector3();
      this.el.addEventListener('focus-body', (event) => this.hideFocusedOrbit(event.detail.id));

      const start = () => this.build().then(() => {
        this.ready = true;
        this.el.emit('solar-system-ready');
      });
      if (this.el.hasLoaded) start();
      else this.el.addEventListener('loaded', start, { once: true });
    },

    async build() {
      const textures = await loadTextures(this.el.renderer);
      const root = this.el.object3D;
      this.sphere = new THREE.SphereGeometry(1, 128, 64);
      this.orbits = new THREE.Group();
      this.orbitMaterial = new THREE.LineBasicMaterial({ color: 0x86a3dc, transparent: true, opacity: 0.22 });

      this.addLights(root);
      this.addBackdrop(root, textures.sky);
      this.addSun(root, textures.sun);
      window.BODIES.filter((data) => data.id !== 'sun').forEach((data) => this.addPlanet(root, data, textures));

      this.belt = asteroidBelt();
      root.add(this.belt, this.orbits);
    },

    addLights(root) {
      root.add(new THREE.AmbientLight(0xaab8dc, 0.3));
      root.add(new THREE.PointLight(0xfff1dc, 1.7, 460, 1));
    },

    addBackdrop(root, skyTexture) {
      this.backdrop = new THREE.Group();
      const sky = new THREE.Mesh(
        new THREE.SphereGeometry(BACKDROP_RADIUS, 64, 32),
        new THREE.MeshBasicMaterial({ map: skyTexture, side: THREE.BackSide, depthWrite: false })
      );
      sky.material.color.setScalar(2.8);
      sky.renderOrder = -2;
      this.stars = starField();
      this.stars.renderOrder = -1;
      this.backdrop.add(sky, this.stars);
      root.add(this.backdrop);
    },

    addSun(root, texture) {
      const data = window.BODIES[0];
      const pivot = new THREE.Group();
      const sun = new THREE.Mesh(this.sphere, new THREE.MeshBasicMaterial({
        map: texture,
        color: new THREE.Color(1.45, 1.25, 1.05)
      }));
      sun.scale.setScalar(data.radius);

      const glow = (size, stops) => {
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
          map: radialTexture(stops),
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false
        }));
        sprite.scale.setScalar(data.radius * size);
        return sprite;
      };

      pivot.add(
        sun,
        glow(4.6, [[0, 'rgba(255,214,140,0.95)'], [0.22, 'rgba(255,160,50,0.5)'], [0.55, 'rgba(255,100,20,0.12)'], [1, 'rgba(255,70,0,0)']]),
        glow(11, [[0, 'rgba(255,170,80,0.28)'], [0.4, 'rgba(255,110,30,0.08)'], [1, 'rgba(255,80,0,0)']])
      );
      root.add(pivot);
      this.bodies.sun = { data, pivot, mesh: sun, spin: 0.04 };
    },

    addPlanet(root, data, textures) {
      const pivot = new THREE.Group();
      const tilt = new THREE.Group();
      const material = new THREE.MeshStandardMaterial({ map: textures[data.id], roughness: 1, metalness: 0 });
      if (data.id === 'earth') {
        material.normalMap = textures.earthNormal;
        material.normalScale.set(0.7, 0.7);
        material.roughness = 0.75;
      }

      const mesh = new THREE.Mesh(this.sphere, material);
      tilt.add(mesh);
      if (data.atmosphere) {
        const atmosphere = new THREE.Mesh(this.sphere, atmosphereMaterial(data.atmosphere));
        atmosphere.scale.setScalar(data.atmosphere.scale);
        tilt.add(atmosphere);
      }
      if (data.ring) tilt.add(ringMesh(data.ring.inner, data.ring.outer, textures.saturnRing));
      tilt.rotation.z = THREE.MathUtils.degToRad(data.tilt);
      tilt.scale.setScalar(data.radius);
      pivot.add(tilt);

      const orbit = orbitLine(data.distance, this.orbitMaterial);
      this.orbits.add(orbit);
      root.add(pivot);

      const body = {
        data,
        pivot,
        mesh,
        orbit,
        angle: data.angle,
        orbitSpeed: ORBIT_RATE / Math.sqrt(data.period),
        spin: Math.max(SPIN_RATE * 24 / data.spin, MIN_SPIN)
      };
      if (data.id === 'earth') body.moon = this.addMoon(pivot, textures.moon);
      this.bodies[data.id] = body;
      this.place(body);
    },

    addMoon(parent, texture) {
      const pivot = new THREE.Group();
      const moon = new THREE.Mesh(this.sphere, new THREE.MeshStandardMaterial({ map: texture, roughness: 1 }));
      moon.scale.setScalar(0.55);
      moon.position.x = 5.2;
      pivot.add(moon);
      pivot.rotation.x = THREE.MathUtils.degToRad(5);
      parent.add(pivot);
      return { pivot };
    },

    place(body) {
      const { distance } = body.data;
      body.pivot.position.set(Math.cos(body.angle) * distance, 0, -Math.sin(body.angle) * distance);
    },

    getFocus(id) {
      const body = this.bodies[id];
      if (!body) return { object: null, distance: 0, minDistance: 30 };
      const { radius, focusScale } = body.data;
      return {
        object: body.pivot,
        distance: radius * (focusScale || (id === 'saturn' ? 6.5 : 4.5)),
        minDistance: radius * 1.5
      };
    },

    hideFocusedOrbit(id) {
      Object.values(this.bodies).forEach((body) => {
        if (body.orbit) body.orbit.visible = body.data.id !== id;
      });
    },

    setOrbitsVisible(visible) {
      this.orbits.visible = visible;
    },

    tick(time, delta) {
      if (!this.ready) return;

      this.stars.material.uniforms.time.value = time / 1000;
      const camera = this.el.camera;
      if (camera) this.backdrop.position.copy(camera.getWorldPosition(this.cameraPosition));

      if (this.paused) return;
      const step = Math.min(delta / 1000, 0.05) * this.speed;

      this.bodies.sun.mesh.rotation.y += this.bodies.sun.spin * step;
      this.belt.rotation.y += 0.004 * step;

      Object.values(this.bodies).forEach((body) => {
        if (!body.orbitSpeed) return;
        body.angle += body.orbitSpeed * step;
        body.mesh.rotation.y += body.spin * step;
        this.place(body);

        if (body.moon) {
          body.moon.pivot.rotation.y += MOON_RATE * step;
        }
      });
    }
  });
})();
