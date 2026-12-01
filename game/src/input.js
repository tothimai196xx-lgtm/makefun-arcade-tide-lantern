// Keyboard and mouse input for Tide Lantern. Arrow keys / A-D move the
// keeper, Space pulses, Enter starts or restarts, M mutes. The mouse steers
// the keeper toward the pointer and a click pulses.

export class LanternInput {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.pulseQueued = false;
    this.confirmQueued = false;
    this.mouseX = null;
    this.mouseActive = false;
    this.canvas = canvas;
    this.onKey = this.onKey.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onMouseDown = this.onMouseDown.bind(this);
    window.addEventListener('keydown', this.onKey);
    canvas.addEventListener('mousemove', this.onMouseMove);
    canvas.addEventListener('mousedown', this.onMouseDown);
  }

  onKey(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.left = true;
        event.preventDefault();
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.right = true;
        event.preventDefault();
        break;
      case 'Space':
        this.pulseQueued = true;
        event.preventDefault();
        break;
      case 'Enter':
        this.confirmQueued = true;
        event.preventDefault();
        break;
      default:
        break;
    }
    if (event.code === 'ArrowUp' || event.code === 'ArrowDown') event.preventDefault();
  }

  onKeyUp(event) {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.left = false;
    if (event.code === 'ArrowRight' || event.code === 'KeyD') this.right = false;
  }

  onMouseMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = ((event.clientX - rect.left) / rect.width) * this.canvas.width;
    this.mouseActive = true;
  }

  onMouseDown(event) {
    this.onMouseMove(event);
    this.pulseQueued = true;
  }

  // -1, 0 or 1: keyboard wins while held, otherwise the mouse steers.
  moveDirection(keeperCentreX) {
    if (this.left && !this.right) return -1;
    if (this.right && !this.left) return 1;
    if (this.mouseActive && this.mouseX !== null) {
      const diff = this.mouseX - keeperCentreX;
      if (Math.abs(diff) > 14) return diff > 0 ? 1 : -1;
    }
    return 0;
  }

  takePulse() {
    const queued = this.pulseQueued;
    this.pulseQueued = false;
    return queued;
  }

  takeConfirm() {
    const queued = this.confirmQueued;
    this.confirmQueued = false;
    return queued;
  }

  attachKeyUp() {
    window.addEventListener('keyup', this.onKeyUp.bind(this));
  }
}
