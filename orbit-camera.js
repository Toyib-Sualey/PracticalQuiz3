(() => {
  const THREE = AFRAME.THREE;

  const OVERVIEW_ANGLE = { theta: 0.45, phi: 1.2 };
  const PLANET_ANGLE = { theta: 0.75, phi: 1.32 };

  AFRAME.registerComponent('orbit-camera', {
    init() {
      this.scene = this.el.sceneEl;
      this.target = new THREE.Vector3();
      this.startTarget = new THREE.Vector3();
      this.origin = new THREE.Vector3();
      this.offset = new THREE.Vector3();
      this.up = new THREE.Vector3(0, 1, 0);
      this.matrix = new THREE.Matrix4();
      this.focusObject = null;
      this.transition = 1;
      this.minDistance = 30;
      this.maxDistance = 1500;
      this.base = 0;
      this.theta = -1.2;
      this.phi = 1.35;
      this.radius = 1300;
      this.goalTheta = OVERVIEW_ANGLE.theta;
      this.goalPhi = OVERVIEW_ANGLE.phi;
      this.goalRadius = this.overviewDistance();

      this.scene.addEventListener('focus-body', (event) => this.focus(event.detail.id));

      if (this.scene.canvas) this.bind(this.scene.canvas);
      else this.scene.addEventListener('render-target-loaded', () => this.bind(this.scene.canvas), { once: true });
    },

    overviewDistance() {
      return Math.max(300, 470 / (window.innerWidth / window.innerHeight));
    },

    focus(id) {
      const system = this.scene.components['solar-system'];
      if (!system || !system.ready) return;
      const focus = system.getFocus(id);
      this.startTarget.copy(this.target);
      this.focusObject = focus.object;
      this.transition = 0;
      this.minDistance = focus.minDistance;
      this.goalRadius = focus.distance || this.overviewDistance();
      const angle = focus.object && focus.object.position.lengthSq() > 1 ? PLANET_ANGLE : OVERVIEW_ANGLE;
      this.goalTheta = angle.theta;
      this.goalPhi = angle.phi;
    },

    zoom(factor) {
      this.goalRadius = THREE.MathUtils.clamp(this.goalRadius * factor, this.minDistance, this.maxDistance);
    },

    rotate(dx, dy) {
      this.goalTheta -= dx * 0.005;
      this.goalPhi = THREE.MathUtils.clamp(this.goalPhi - dy * 0.005, 0.1, Math.PI - 0.1);
    },

    bind(canvas) {
      const pointers = new Map();
      const spread = () => {
        const [a, b] = [...pointers.values()];
        return Math.hypot(a.x - b.x, a.y - b.y);
      };

      canvas.addEventListener('pointerdown', (event) => {
        canvas.setPointerCapture(event.pointerId);
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      });

      canvas.addEventListener('pointermove', (event) => {
        const previous = pointers.get(event.pointerId);
        if (!previous) return;
        if (pointers.size === 1) {
          this.rotate(event.clientX - previous.x, event.clientY - previous.y);
          pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        } else if (pointers.size === 2) {
          const before = spread();
          pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
          this.zoom(before / spread());
        }
      });

      const release = (event) => pointers.delete(event.pointerId);
      canvas.addEventListener('pointerup', release);
      canvas.addEventListener('pointercancel', release);

      canvas.addEventListener('wheel', (event) => {
        event.preventDefault();
        this.zoom(Math.exp(event.deltaY * 0.0012));
      }, { passive: false });
    },

    tick(time, delta) {
      const dt = Math.min(delta / 1000, 0.05);
      const live = this.focusObject ? this.focusObject.position : this.origin;

      if (this.transition < 1) {
        this.transition = Math.min(1, this.transition + dt / 1.6);
        const t = this.transition;
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        this.target.copy(this.startTarget).lerp(live, eased);
      } else {
        this.target.copy(live);
      }

      const ease = (rate) => 1 - Math.exp(-dt * rate);
      const sunward = this.focusObject && live.lengthSq() > 1;
      const baseGoal = sunward ? Math.atan2(-live.x, -live.z) : 0;
      this.base += Math.atan2(Math.sin(baseGoal - this.base), Math.cos(baseGoal - this.base)) * ease(5);
      this.theta += (this.goalTheta - this.theta) * ease(8);
      this.phi += (this.goalPhi - this.phi) * ease(8);
      this.radius += (this.goalRadius - this.radius) * ease(3.5);

      const azimuth = this.base + this.theta;
      const sinPhi = Math.sin(this.phi);
      this.offset.set(
        this.radius * sinPhi * Math.sin(azimuth),
        this.radius * Math.cos(this.phi),
        this.radius * sinPhi * Math.cos(azimuth)
      );

      const object = this.el.object3D;
      object.position.copy(this.target).add(this.offset);
      object.quaternion.setFromRotationMatrix(this.matrix.lookAt(object.position, this.target, this.up));
    }
  });
})();
