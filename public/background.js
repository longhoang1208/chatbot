(() => {
  const canvas = document.getElementById("hud-ring");
  const ctx = canvas.getContext("2d");
  const color = a => `rgba(255, 0, 122, ${a})`;

  let w, h;

  function resize() {
    const dpr = window.devicePixelRatio || 1;

    w = canvas.clientWidth;
    h = canvas.clientHeight;

    canvas.width = w * dpr;
    canvas.height = h * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function ring(
    r, alpha, width,
    dash = [],
    start = 0,
    end = Math.PI * 2
  ) {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.lineWidth = width;
    ctx.strokeStyle = color(alpha);
    ctx.arc(0, 0, r, start, end);
    ctx.stroke();
  }

  function ticks(r, count, len, alpha) {
    ctx.beginPath();
    ctx.setLineDash([]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = color(alpha);

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a) * (r + len), Math.sin(a) * (r + len));
    }

    ctx.stroke();
  }

  function spin(angle, draw) {
    ctx.save();
    ctx.rotate(angle);
    draw();
    ctx.restore();
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    const R = Math.min(w, h) * 0.3;

    const glow = R * 3;

    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, glow);
    g.addColorStop(0, color(0.25));
    g.addColorStop(0.5, color(0.15));
    g.addColorStop(1, color(0));
    ctx.fillStyle = g;
    ctx.fillRect(-glow, -glow, glow * 2, glow * 2);

    ring(R * 0.75, 0.25, 1);
    spin(t * 0.2, () => ring(R * 0.85, 0.4, 2, [4, 8]));
    spin(-t * 0.1, () => ticks(R * 0.93, 120, 8, 0.25));
    spin(t * 0.5, () => {
      ring(R * 1.08, 0.7, 3, [], 0, 1.2);
      ring(R * 1.08, 0.7, 3, [], Math.PI, Math.PI + 0.6);
    });
    spin(-t * 0.3, () => ring(R * 1.18, 0.15, 1, [40, 20]));
    ring(R * 1.35, 0.1, 1);
    ctx.restore();
  }

  // Người dùng bật "giảm chuyển động" thì chỉ vẽ hình tĩnh
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function frame(ms) {
    draw(ms / 1000);
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => {
    resize();
    if (still) draw(0);
  });

  resize();
  if (still) draw(0);
  else requestAnimationFrame(frame);
})();