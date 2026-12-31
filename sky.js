// One sky runs behind the entire story. Time is in seconds, geometry in CSS pixels.
function nightSky(canvas, reduced) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return {change() {}};
  const tau = 2 * Math.PI;
  const stars = Array.from({length: 280}, (_, i) => ({
    x: Math.random(), y: Math.random(), phase: Math.random() * tau,
    speed: 3 + Math.random() * 9, size: .5 + Math.random() * .95,
    shine: i % 9 === 0
  }));
  let width, height, count, view = "cover", slide = 0, start = 0;
  let frame, last = 0;
  const warm = "#ffe3c2";
  const rose = "#ffc3c4";

  function gleam(x, y, radius) {
    const r = radius, m = radius * .13;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.bezierCurveTo(x + m, y - m, x + m, y - m, x + r * .78, y);
    ctx.bezierCurveTo(x + m, y + m, x + m, y + m, x, y + r);
    ctx.bezierCurveTo(x - m, y + m, x - m, y + m, x - r * .78, y);
    ctx.bezierCurveTo(x - m, y - m, x - m, y - m, x, y - r);
    ctx.fill();
  }

  function drawStars(time, paper) {
    const edge = Math.max(18, (width - 660) / 2);
    ctx.fillStyle = paper ? "#a64959" : warm;
    for (let i = 0; i < count; i++) {
      const s = stars[i];
      const x = (s.x * width + 8 * Math.sin(s.phase + time * .34));
      const y = ((s.y * height - time * s.speed) % height + height) % height;
      const distance = Math.min(x, width - x);
      if (paper && distance > edge) continue;
      const twinkle = .5 + .5 * Math.sin(s.phase + time * (1.2 + s.size));
      const margin = distance < width * .17 || y < height * .15 || y > height * .83;
      ctx.globalAlpha = (.27 + .65 * twinkle) * (paper ? .34 : margin ? .92 : .26);
      if (s.shine && margin) gleam(x, y, 2 + s.size * (2 + twinkle * 2));
      else {
        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, tau);
        ctx.fill();
      }
    }
  }

  // Two long, fine trails skim opposite edges. The glints share the same path.
  function trail(time, opposite) {
    ctx.save();
    if (opposite) { ctx.translate(width, height); ctx.rotate(Math.PI); }
    if (slide % 2) { ctx.translate(width, 0); ctx.scale(-1, 1); }
    const span = width * (width < 620 ? .75 : .47);
    const drop = height * (width < 620 ? .18 : .32);
    const lift = Math.sin(time * .38 + slide) * drop * .08;
    const progress = (time / 11 + (opposite ? .68 : .19) + slide * .17) % 1;
    const x = t => span * (t - .06);
    const y = t => drop * (1 - t) * (1 - t) - 12 + lift;
    ctx.strokeStyle = ctx.fillStyle = warm;
    ctx.globalAlpha = .23;
    ctx.lineWidth = .8;
    ctx.beginPath();
    ctx.moveTo(x(0), y(0));
    ctx.quadraticCurveTo(x(.5), y(1), x(1), y(1));
    ctx.stroke();
    for (let n = 0; n < 25; n++) {
      const at = progress - n * .004;
      ctx.globalAlpha = (1 - n / 25) * .65;
      ctx.beginPath();
      ctx.moveTo(x(at), y(at));
      ctx.lineTo(x(at - .005), y(at - .005));
      ctx.stroke();
    }
    ctx.globalAlpha = .96;
    gleam(x(progress), y(progress), 7.5);
    ctx.restore();
  }

  function burst(x, y, age, size, color) {
    if (age < 0 || age > 1.8) return;
    const t = age / 1.8;
    const radius = Math.min(width, height) * size;
    ctx.strokeStyle = ctx.fillStyle = color;
    for (let i = 0; i < 48; i++) {
      const angle = i * tau / 48 + stars[i].phase * .035;
      const speed = radius * (.42 + stars[i].size * .44);
      const dx = Math.cos(angle) * speed, dy = Math.sin(angle) * speed;
      const reach = 1 - Math.pow(1 - t, 4);
      const tail = 1 - Math.pow(1 - Math.max(0, t - .075), 4);
      const fall = radius * .4 * t * t;
      const px = x * width + dx * reach, py = y * height + dy * reach + fall;
      ctx.globalAlpha = Math.min(1, (1 - t) * 1.7) * (.63 + .34 * Math.sin(i + age * 16));
      ctx.lineWidth = 1.6 * (1 - t) + .25;
      ctx.beginPath();
      ctx.moveTo(x * width + dx * tail, y * height + dy * tail + fall * .9);
      ctx.lineTo(px, py);
      ctx.stroke();
      if (i % 4 === 0) gleam(px, py, 3.8 * (1 - t));
    }
  }

  function draw(now) {
    const time = reduced.matches ? 0 : now / 1000;
    ctx.clearRect(0, 0, width, height);
    drawStars(time, view === "letter-page");
    if (view !== "letter-page") {
      trail(time, false);
      trail(time, true);
    }
    if (view === "finale") {
      const elapsed = reduced.matches ? 0 : (now - start) / 1000;
      burst(.19, .24, reduced.matches ? .65 : elapsed - .12, .19, warm);
      burst(.79, .17, reduced.matches ? .82 : elapsed - .52, .15, rose);
      burst(.78, .74, reduced.matches ? .75 : elapsed - 1.05, .2, warm);
      if (!reduced.matches) burst(.23, .72, elapsed - 1.52, .13, rose);
    }
    ctx.globalAlpha = 1;
  }
  function animate(now) {
    if (now - last >= 32) {
      draw(now);
      last = now;
    }
    frame = requestAnimationFrame(animate);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (document.hidden) return;
    draw(performance.now());
    if (!reduced.matches) frame = requestAnimationFrame(animate);
  }
  function fit() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    count = Math.min(stars.length, Math.max(80, Math.round(width * height / 4400)));
    refresh();
  }
  new ResizeObserver(fit).observe(canvas);
  reduced.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
  fit();
  return {
    change(nextView, index) {
      view = nextView;
      slide = index;
      start = performance.now();
      refresh();
    }
  };
}

