(() => {
  const THREE = AFRAME.THREE;

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  AFRAME.registerComponent('interface', {
    init() {
      this.system = null;
      this.focusId = null;
      this.point = new THREE.Vector3();
      this.cameraPosition = new THREE.Vector3();
      this.chips = new Map();
      this.labels = new Map();

      this.dom = {
        loader: document.getElementById('loader'),
        bodies: document.getElementById('bodies'),
        labels: document.getElementById('labels'),
        info: document.getElementById('info'),
        type: document.getElementById('info-type'),
        name: document.getElementById('info-name'),
        stats: document.getElementById('info-stats'),
        fact: document.getElementById('info-fact'),
        play: document.getElementById('toggle-play'),
        speed: document.getElementById('speed'),
        speedValue: document.getElementById('speed-value'),
        orbits: document.getElementById('toggle-orbits'),
        showLabels: document.getElementById('toggle-labels')
      };

      this.buildNavigation();
      this.bindControls();
      this.bindKeys();
      this.el.addEventListener('focus-body', (event) => this.show(event.detail.id));
      this.el.addEventListener('solar-system-ready', () => this.onReady());
    },

    buildNavigation() {
      const entries = [{ id: null, name: 'Overview', color: '#ffffff' }, ...window.BODIES];
      entries.forEach(({ id, name, color }) => {
        const chip = element('button', 'chip');
        chip.type = 'button';
        chip.append(element('span', 'chip-dot'), name);
        chip.firstChild.style.background = color;
        chip.addEventListener('click', () => this.focus(id));
        this.dom.bodies.append(chip);
        this.chips.set(id, chip);
      });

      window.BODIES.forEach(({ id, name }) => {
        const label = element('button', 'label', name);
        label.type = 'button';
        label.addEventListener('click', () => this.focus(id));
        this.dom.labels.append(label);
        this.labels.set(id, label);
      });
    },

    bindControls() {
      const { play, speed, speedValue, orbits, showLabels, labels } = this.dom;

      play.addEventListener('click', () => this.togglePause());

      speed.addEventListener('input', () => {
        this.system.speed = Number(speed.value);
        speedValue.textContent = `${Number(speed.value).toFixed(1)}×`;
      });

      orbits.addEventListener('change', () => this.system.setOrbitsVisible(orbits.checked));
      showLabels.addEventListener('change', () => {
        labels.hidden = !showLabels.checked;
      });
    },

    bindKeys() {
      window.addEventListener('keydown', (event) => {
        if (!this.system || event.target.tagName === 'INPUT') return;
        const ids = [null, ...window.BODIES.map((body) => body.id)];
        const index = ids.indexOf(this.focusId);

        if (event.code === 'Space' && event.target.tagName !== 'BUTTON') {
          event.preventDefault();
          this.togglePause();
        } else if (event.code === 'ArrowRight') {
          this.focus(ids[(index + 1) % ids.length]);
        } else if (event.code === 'ArrowLeft') {
          this.focus(ids[(index - 1 + ids.length) % ids.length]);
        } else if (event.code === 'Escape') {
          this.focus(null);
        }
      });
    },

    onReady() {
      this.system = this.el.components['solar-system'];
      this.dom.loader.classList.add('done');
      this.show(null);
    },

    togglePause() {
      this.system.paused = !this.system.paused;
      this.dom.play.textContent = this.system.paused ? 'Play' : 'Pause';
      this.dom.play.setAttribute('aria-pressed', this.system.paused);
    },

    focus(id) {
      if (this.system && this.system.ready) this.el.emit('focus-body', { id });
    },

    show(id) {
      this.focusId = id;
      this.chips.forEach((chip, key) => chip.classList.toggle('active', key === id));
      this.labels.forEach((label, key) => label.classList.toggle('hidden', key === id));

      const data = window.BODIES.find((body) => body.id === id);
      this.dom.info.hidden = !data;
      if (!data) return;

      this.dom.type.textContent = data.type;
      this.dom.name.textContent = data.name;
      this.dom.fact.textContent = data.fact;
      this.dom.stats.replaceChildren(
        ...data.stats.flatMap(([term, value]) => [element('dt', '', term), element('dd', '', value)])
      );
    },

    tock() {
      const camera = this.el.camera;
      if (!this.system || !this.system.ready || !camera || this.dom.labels.hidden) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.getWorldPosition(this.cameraPosition);
      const focalLength = height / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);

      this.labels.forEach((label, id) => {
        const body = this.system.bodies[id];
        this.point.copy(body.pivot.position);
        const distance = this.point.distanceTo(this.cameraPosition);
        this.point.project(camera);

        const visible = this.point.z < 1 && Math.abs(this.point.x) < 1.1 && Math.abs(this.point.y) < 1.1;
        label.style.visibility = visible ? 'visible' : 'hidden';
        if (!visible) return;

        const screenRadius = (body.data.radius / distance) * focalLength;
        const x = (this.point.x * 0.5 + 0.5) * width;
        const y = (-this.point.y * 0.5 + 0.5) * height + Math.max(screenRadius, 5) + 10;
        label.style.transform = `translate3d(${x}px, ${y}px, 0) translateX(-50%)`;
      });
    }
  });
})();
