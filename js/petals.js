/**
 * Lightweight Floating Flower Petals Canvas Animation
 * Respects prefers-reduced-motion accessibility settings.
 */

export class PetalField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.petals = [];
    this.rafId = null;
    this.running = false;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.colors = [
      'rgba(242, 213, 216, 0.72)', // Soft blush
      'rgba(233, 202, 202, 0.65)', // Rose blush
      'rgba(255, 250, 240, 0.78)', // Ivory petal
      'rgba(223, 196, 132, 0.42)', // Champagne gold fleck
    ];

    if (!this.reducedMotion && this.ctx) {
      this.handleResize = this.resize.bind(this);
      window.addEventListener('resize', this.handleResize, { passive: true });
      this.resize();
      this.seedAmbientPetals(16);
      this.start();
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  createPetal(fromTop = true, burst = false) {
    const size = burst ? 7 + Math.random() * 7 : 5 + Math.random() * 6;
    return {
      x: burst
        ? this.width * (0.25 + Math.random() * 0.5)
        : Math.random() * this.width,
      y: fromTop
        ? (burst ? this.height * (0.35 + Math.random() * 0.2) : -20 - Math.random() * this.height * 0.4)
        : Math.random() * this.height,
      size,
      vx: burst ? (Math.random() - 0.5) * 2.4 : (Math.random() - 0.5) * 0.45,
      vy: burst ? -1.4 + Math.random() * 2.2 : 0.45 + Math.random() * 0.65,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.03,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.02,
      color: this.colors[Math.floor(Math.random() * this.colors.length)],
      isBurst: burst,
      life: burst ? 1 : Infinity,
    };
  }

  seedAmbientPetals(count) {
    for (let i = 0; i < count; i += 1) {
      this.petals.push(this.createPetal(false, false));
    }
  }

  triggerBurst(count = 24) {
    if (this.reducedMotion || !this.ctx) return;
    for (let i = 0; i < count; i += 1) {
      this.petals.push(this.createPetal(true, true));
    }
  }

  start() {
    if (this.running || this.reducedMotion || !this.ctx) return;
    this.running = true;
    const tick = () => {
      this.updateAndDraw();
      if (this.running) {
        this.rafId = requestAnimationFrame(tick);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  updateAndDraw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.petals.length - 1; i >= 0; i -= 1) {
      const p = this.petals[i];
      p.swayPhase += p.swaySpeed;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.38;
      p.y += p.vy;
      p.rot += p.vRot;

      if (p.isBurst) {
        p.vy += 0.025; // gentle gravity settle
        p.life -= 0.0055;
        if (p.life <= 0 || p.y > this.height + 30) {
          this.petals.splice(i, 1);
          continue;
        }
      } else if (p.y > this.height + 24) {
        p.y = -20;
        p.x = Math.random() * this.width;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.isBurst ? Math.max(0, p.life) : 0.85;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      // Delicate rose/lotus petal curve
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.4, p.size * 0.75, p.size * 0.8, 0, p.size);
      ctx.bezierCurveTo(-p.size * 0.75, p.size * 0.8, -p.size * 0.9, -p.size * 0.4, 0, -p.size);
      ctx.fill();
      ctx.restore();
    }
  }
}
