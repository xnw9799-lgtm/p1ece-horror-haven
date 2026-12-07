const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const palette = [
  [145, 117, 207],
  [237, 61, 108],
  [255, 158, 177],
];

for (const surface of document.querySelectorAll('#hero-field, .ambient-field')) {
  const isHomepage = surface.id === 'hero-field';
  const pointCount = isHomepage ? 460 : 180;

  new p5((sketch) => {
    let visible = false;
    let elapsed = 0;
    let points;

    function resize() {
      const width = Math.max(1, surface.clientWidth);
      const height = Math.max(1, surface.clientHeight);
      if (width !== sketch.width || height !== sketch.height) {
        sketch.resizeCanvas(width, height);
      }
    }

    function updateMotion() {
      if (visible && !motionPreference.matches && !document.hidden) {
        sketch.loop();
      } else {
        sketch.noLoop();
        sketch.redraw();
      }
    }

    sketch.setup = () => {
      sketch.pixelDensity(1);
      sketch.createCanvas(1, 1).parent(surface);
      sketch.frameRate(24);
      sketch.noLoop();
      points = Array.from({ length: pointCount }, () => ({
        x: sketch.random(),
        y: sketch.random(),
        depth: sketch.random(),
        phase: sketch.random(sketch.TWO_PI),
      }));
      resize();
      new ResizeObserver(resize).observe(surface);
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        updateMotion();
      }).observe(surface);
      motionPreference.addEventListener('change', updateMotion);
      document.addEventListener('visibilitychange', updateMotion);
    };

    sketch.draw = () => {
      if (!points) return;
      if (visible && !motionPreference.matches && !document.hidden) {
        elapsed += Math.min(sketch.deltaTime, 80);
      }
      sketch.clear();

      const { width, height } = sketch;
      if (isHomepage) {
        sketch.strokeWeight(1);
        for (let i = 0; i < 7; i++) {
          const y = height * (0.17 + i * 0.14);
          const drift = Math.sin(elapsed / 5200 + i) * 18;
          sketch.stroke(237, 61, 108, 16 + i * 2);
          sketch.line(width * 0.48, y + drift, width, y - height * 0.22 + drift);
        }
      }

      sketch.noStroke();
      for (const point of points) {
        const { depth, phase } = point;
        const x = point.x * width + Math.sin(elapsed * 0.00032 + phase) * 17;
        const y = (point.y * height + elapsed * (0.006 + depth * 0.011)) % height;
        const color = palette[depth > 0.86 ? 2 : depth > 0.45 ? 1 : 0];
        const twinkle = 0.82 + Math.sin(elapsed * 0.0016 + phase) * 0.18;
        const opacity = (32 + depth * (isHomepage ? 165 : 92)) * twinkle;
        const radius = 0.8 + depth * 1.65;
        sketch.fill(...color, opacity);
        sketch.circle(x, y, radius);
        if (isHomepage && depth > 0.975) {
          sketch.fill(...color, opacity * 0.22);
          sketch.circle(x, y, radius * 3);
        }
      }
    };
  });
}
