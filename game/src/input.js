// Pulau Rimba — input.js
// Keyboard + mouse. Satu sumber kebenaran untuk semua tombol yang ditekan.
const Input = {
  keys: {},
  mouseX: 0, mouseY: 0,
  mouseDown: false,
  clicked: false,       // true hanya satu frame setelah klik
  clickedX: 0, clickedY: 0,
  sim: null,            // dipakai self-test: { keys: {}, mouseX, mouseY, mouseDown }

  init(canvas) {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      this.keys[e.key.toLowerCase()] = true;
    });
    window.addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) * (CFG.canvasWidth / r.width);
      this.mouseY = (e.clientY - r.top) * (CFG.canvasHeight / r.height);
    });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) * (CFG.canvasWidth / r.width);
      this.mouseY = (e.clientY - r.top) * (CFG.canvasHeight / r.height);
      this.mouseDown = true;
      this.clicked = true; this.clickedX = this.mouseX; this.clickedY = this.mouseY;
    });
    window.addEventListener('mouseup', () => { this.mouseDown = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  },

  down(key) {
    if (this.sim && this.sim.keys) return !!this.sim.keys[key];
    return !!this.keys[key];
  },

  axisX() {
    const l = this.down('a') || this.down('arrowleft');
    const r = this.down('d') || this.down('arrowright');
    return (r ? 1 : 0) - (l ? 1 : 0);
  },

  axisY() {
    const u = this.down('w') || this.down('arrowup');
    const d = this.down('s') || this.down('arrowdown');
    return (d ? 1 : 0) - (u ? 1 : 0);
  },

  mousePos() {
    if (this.sim) return { x: this.sim.mouseX || 0, y: this.sim.mouseY || 0 };
    return { x: this.mouseX, y: this.mouseY };
  },

  isMouseDown() { return this.sim ? !!this.sim.mouseDown : this.mouseDown; },

  consumeClick() {
    if (this.clicked) { this.clicked = false; return { x: this.clickedX, y: this.clickedY }; }
    return null;
  },

  endFrame() { this.clicked = false; },
};
