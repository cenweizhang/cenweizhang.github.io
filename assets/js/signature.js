// Scroll from the handwritten Cenwei signature into a single infinity mark.
(() => {
  const navbar = document.getElementById("navbar");
  const signature = navbar?.querySelector(".site-signature svg");
  const canvas = navbar?.querySelector(".site-signature canvas");
  const ctx = canvas?.getContext("2d");
  if (!signature || !ctx) return;

  const PI = Math.PI,
    sin = Math.sin,
    cos = Math.cos,
    mix = (a, b, t) => a + (b - a) * t,
    clamp = (t) => Math.min(1, Math.max(0, t));
  const ease = (t) => t * t * (3 - 2 * t),
    at = (t, a, b) => ease(clamp((t - a) / (b - a)));
  const lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  const norm = (a, b) => Math.sqrt(a * a + b * b) || 1;

  // Index each pen stroke by distance so every letter has a corresponding
  // point on its ribbon and on the two contours of the final loop.
  const sampleCount = 168;
  function sample(path) {
    const length = path.getTotalLength();
    return Array.from({ length: sampleCount + 1 }, (_, i) => {
      const { x, y } = path.getPointAtLength((i * length) / sampleCount);
      return [x, y];
    });
  }
  const letters = Array.from(signature.querySelectorAll("g path"), sample);
  function penRadius(v, knots) {
    let j = 1;
    while (j < knots.length - 1 && v > knots[j][0]) j++;
    return mix(knots[j - 1][1], knots[j][1], at(v, knots[j - 1][0], knots[j][0]));
  }
  function brush(spec) {
    const paths = [];
    for (let i = 0; i < 2; i++) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", spec[i]);
      const curve = sample(path),
        edge0 = [],
        edge1 = [];
      for (let j = 0; j <= sampleCount; j++) {
        const prev = curve[Math.max(0, j - 1)],
          next = curve[Math.min(sampleCount, j + 1)];
        const dx = j ? next[0] - prev[0] : 0,
          dy = next[1] - prev[1],
          mag = norm(dx, dy);
        const w = penRadius(j / sampleCount, spec[2 + i]);
        const [x, y] = curve[j],
          u = (dy / mag) * w,
          v = (-dx / mag) * w;
        edge0.push([(x + u) / 144, (y + v) / 64]);
        edge1.push([(x - u) / 144, (y - v) / 64]);
      }
      paths.push(edge0, edge1);
    }
    return paths;
  }
  // Two sides of the same pen gesture, with the ends crossing at the top-right.
  // prettier-ignore
  const edges=brush([
    "M6 13C6 1 23 -17 39 -16C57 -15 76 18 98 16C119 14 137 -9 135 -20C133 -31 122 -32 104 -22",
    "M6 13C6 24 13 27 24 26C55 23 96 -27 132 -26C139 -26 144 -24 148 -21",
    [[0,3.9],[.058,4.36],[.205,1.56],[.32,2.8],[.438,3.98],[.592,1.72],[.72,2.92],[.8,4.36],[.915,1.64],[1,.001]],
    [[0,3.9],[.133,1.75],[.45,1.3],[.76,1.42],[.90,1.07],[1,.001]]
  ]);
  const palettes = [
    ["#c96442", "#9f4124", "#ef9a69", "#813b25", "#d87c4c", "#f2b185"],
    ["#e78b65", "#f5a67c", "#ffca92", "#ca6a46", "#f59870", "#f9cba1"],
  ];
  function fill(ctx, xy, r, col, alpha = 1) {
    if (r < 0.005 || alpha < 0.005) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(...xy, r, 0, PI * 2);
    ctx.fill();
  }
  function ribbon(ctx, edgeA, edgeB, color, opacity = 1) {
    if (opacity < 0.002) return;
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(...edgeA[0]);
    for (let i = 1; i < edgeA.length; i++) ctx.lineTo(...edgeA[i]);
    for (let i = edgeB.length - 1; i >= 0; i--) ctx.lineTo(...edgeB[i]);
    ctx.closePath();
    ctx.fill();
  }
  function stroke(ctx, path, col, w, alpha) {
    if (alpha < 0.003 || w <= 0) return;
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(...path[0]);
    for (let i = 1; i < path.length; i++) ctx.lineTo(...path[i]);
    ctx.stroke();
  }
  const source = letters.map((l, i) =>
    l.map((pt, k) => {
      const p = l[Math.max(0, k - 1)],
        q = l[Math.min(k + 1, sampleCount)],
        s = k / sampleCount;
      const dx = q[0] - p[0],
        dy = q[1] - p[1],
        mag = norm(dx, dy);
      const width = (0.94 + 1.43 * clamp((dy - 0.42 * dx) / mag) + 0.3 * Math.pow(sin(s * PI), 2)) * (i === 5 ? 1 - 0.96 * at(s, 0.58, 1) : 1);
      return [pt[0], pt[1] - 34, (dy / mag) * width, (-dx / mag) * width];
    })
  );
  // Positions of the same stars on the open signature, in flight, and at rest.
  // x, y, arc x, arc y, destination x, destination y, start radius, end radius, roll, phase
  // prettier-ignore
  const stars=[
    [213.5,-20, 156,-33, 75,-22, 7.65,7.32,.13, .06],
    [8.5,-14, 22,-26, 16,-22, 4.5,3.65,-.16,.41],
    [241,18, 232,23, 133,11, 4,3.7,.16,.64],
    [127,-24, 114,-31, 43,-29, 3.4,1,.26,.25],
    [69,30, 71,29, 50,28, 2.25,2.3,-.2,.89],
    [223,-26, 179,-31, 87,-28, 1.14,1.26,.05,.04],
    [228,-17, 188,-22, 94,-23, .73,.72,.17,.15],
    [199,-24, 172,-31, 58,-25, .89,.86,.12,.1],
    [16,-26, 12,-18, 6,-15,.88,.85,.12,.7],
    [5,27, 40,13, 6,-8,1.2,0,.3,.81],
    [66,-21, 61,-29, 31,-28,.9,.84,-.3,.52],
    [120,-16, 108,-21, 120,18,.75,0,.1,.64],
    [144,-21, 131,-18, 126,21,1.05,0,.08,.77],
    [231,23,208,25,124,20,.94,.93,.1,.75],
    [248,9, 235,16, 142,7,.64,.77,.1,.44],
    [105,30, 87,29,76,24,1.05,0,.1,.6],
    [45,26, 38,29,61,25,.65,.86,.26,.2],
    [172,-16,158,-24, 127,27,.7,0,.08,.8]
  ];
  function shine(ctx, x, y, z, tilt, col, dark, alpha, core, isStar) {
    if (z < 0.08 || alpha < 0.03) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    if (isStar) {
      const glow = ctx.createRadialGradient(0, 0, 0.1, 0, 0, z * 1.92);
      const warm = dark ? "255,186,105" : "240,155,65";
      glow.addColorStop(0, "rgba(" + warm + "," + (dark ? 0.34 : 0.15) + ")");
      glow.addColorStop(0.35, "rgba(" + warm + "," + (dark ? 0.1 : 0.035) + ")");
      glow.addColorStop(1, "rgba(" + warm + ",0)");
      fill(ctx, [0, 0], z * 1.92, glow, alpha);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.scale(0.82 * z, z);
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.bezierCurveTo(0.105, -0.21, 0.19, -0.136, 0.95, 0);
      ctx.bezierCurveTo(0.19, 0.095, 0.1, 0.23, 0, 1);
      ctx.bezierCurveTo(-0.11, 0.24, -0.195, 0.104, -0.95, 0);
      ctx.bezierCurveTo(-0.19, -0.134, -0.115, -0.21, 0, -1);
      ctx.fill();
      if (core) {
        ctx.rotate(0.7854);
        ctx.beginPath();
        ctx.moveTo(0, -0.53);
        ctx.quadraticCurveTo(0.04, -0.05, 0.49, 0);
        ctx.quadraticCurveTo(0.052, 0.05, 0, 0.56);
        ctx.quadraticCurveTo(-0.06, 0.06, -0.49, 0);
        ctx.quadraticCurveTo(-0.052, -0.05, 0, -0.53);
        ctx.fill();
      }
    } else fill(ctx, [0, 0], z, col, alpha);
    ctx.restore();
  }
  function sky(ctx, p, left, markWidth, markHeight, dark) {
    for (let j = stars.length - 1; j >= 0; j--) {
      const [u, v, mx, my, ex, ey, ra, rb, angle, phase] = stars[j];
      const t = at(p, 0.03 + phase * 0.14, 0.885 + phase * 0.11),
        mid = 4 * t * (1 - t);
      const a = mix(u, left + (markWidth * ex) / 144, t);
      const x =
        j === 0 ? mix(u, left + (markWidth * ex) / 144, at(p, 0.022, 0.555)) : a + mid * (mx - 130 - (u - 130) * 0.57 - (ex - 72) * 0.32) * 0.24;
      const y = mix(v, (markHeight * ey) / 64, t) + (j === 0 ? -15.5 * at(p, 0.06, 0.279) * (1 - at(p, 0.39, 0.825)) : mid * (my - (v + ey) / 2));
      const twinkle = 0.5 + 0.5 * sin(PI * 2 * (p * 1.62 + phase));
      const boost = mid * (0.33 - twinkle);
      const z = mix(ra, rb * 1.47, t) * (1 - boost * 0.4);
      const fade = at(p, 0.14, 0.385) * (1 - at(p, 0.62, 0.91));
      const opacity = (1 - (j >= 4 ? 0.9 : j === 3 ? 0.6 : 0) * fade) * (j === 0 ? 1 : j < 5 ? 0.92 : 0.72) * (1 - 0.23 * mid * (1 - twinkle));
      const color = dark ? (j === 0 ? "#ffe1a6" : j < 5 ? "#ffc486" : "#ffcc9a") : j === 0 ? "#c17a2e" : j < 5 ? "#cc8840" : "#bd7534";
      shine(ctx, x, y, z, angle + 0.72 * mid, color, dark, opacity, j === 0, j < 5);
    }
  }
  function draw(ctx, p, dark) {
    p = clamp(p);
    const palette = palettes[+dark];
    const lock = at(p, 0.644, 0.932),
      close = at(p, 0.852, 0.95);
    const markWidth = mix(250, 91, at(p, 0.115, 0.955)),
      markHeight = 42;
    const left = 4;
    const flare = sin(PI * at(p, 0.045, 0.995));
    const flowing = at(p, 0.065, 0.241) * (1 - at(p, 0.35, 0.56));
    const ink = ctx.createLinearGradient(left, -10, left + markWidth, 5);
    ink.addColorStop(0, dark ? "#f1a078" : "#bd5532");
    ink.addColorStop(0.47, dark ? "#f6b581" : "#ce6b3e");
    ink.addColorStop(0.88, dark ? "#ef9d76" : "#be5634");
    ink.addColorStop(1, dark ? "#f6b882" : "#cf7344");
    // The downstrokes pass over the ascending ribbons at the crossing.

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const i of [1, 3, 5, 0, 2, 4]) {
      const edgeA = [],
        edgeB = [],
        centerline = [],
        side = i % 2,
        r = Math.floor(i / 2),
        f = r - 1;
      const phase = 0.017 * (i - 2.5),
        unfold = at(p, 0.063 + phase * 0.38, 0.525 + phase);
      const shift = at(p, 0.34 + phase, 0.78 + phase * 0.2);
      const sign = side ? 1 : -1;
      const a = edges[side * 2],
        b = edges[side * 2 + 1];
      for (let k = 0; k <= sampleCount; k++) {
        const t = k / sampleCount,
          s = source[i][k];
        const pos = (1 - cos(PI * t)) / 2,
          t1 = mix(t, pos, 0.27);
        const wave = 2 * PI * t;
        const looseX = left + markWidth * (0.049 + 0.902 * t1 + 0.05 * f + 0.026 * sign * (t - 0.42));
        const looseY = sign * (18 * sin(wave - 0.18) + 6.8 * cos(PI * t)) + f * (5.5 + 1.8 * sin(PI * t)) + 4.8 * sin(wave + 0.46 * f);
        let x = mix(s[0], looseX, unfold),
          y = mix(s[1], looseY, unfold);
        const offset = (r + 0.5) / 3;
        const ax = a[k][0],
          ay = a[k][1],
          bx = b[k][0],
          by = b[k][1];
        const x1 = left + markWidth * mix(ax, bx, offset),
          y1 = markHeight * mix(ay, by, offset);
        const spread = f * (1 - lock) * shift * (1 - at(t, 0.75, 1) * 0.91);
        const vx = (bx - ax) * markWidth,
          vy = (by - ay) * markHeight,
          mag = norm(vx, vy);
        x = mix(x, x1, shift) + spread * 3.65 * (vx / mag);
        y = mix(y, y1, shift) + spread * 3.65 * (vy / mag);
        centerline.push([x, y]);
      }
      // Smooth sharp turns only as the letters unroll. Keep the pressure
      // changes and tapered ends intact at both endpoints.
      if (flowing > 0) {
        const rad = 16,
          weight = (rad + 1) ** 2,
          smooth = [];
        for (let j = 0; j <= sampleCount; j++) {
          let x = 0,
            y = 0;
          for (let l = -rad; l <= rad; l++) {
            const d = centerline[Math.min(sampleCount, Math.max(0, j + l))],
              w = rad + 1 - Math.abs(l);
            x += d[0] * w;
            y += d[1] * w;
          }
          const k = flowing * at(j, 0, 9) * at(sampleCount - j, 0, 9);
          smooth.push(lerp(centerline[j], [x / weight, y / weight], k));
        }
        for (let j = 0; j <= sampleCount; j++) centerline[j] = smooth[j];
      }
      for (let k = 0; k <= sampleCount; k++) {
        const t = k / sampleCount,
          v = sin(PI * t),
          s = source[i][k],
          wave = 2 * PI * t;
        const prev = centerline[Math.max(0, k - 1)],
          next = centerline[Math.min(sampleCount, k + 1)],
          pt = centerline[k];
        const vx = next[0] - prev[0],
          vy = next[1] - prev[1],
          m = norm(vx, vy);
        const w = (1.15 + 1.5 * clamp(0.48 + 0.52 * sin(wave * 1.4 + i * 1.32))) * (1 - 0.965 * Math.pow(1 - v, 4));
        const thickness = mix(norm(s[2], s[3]), w, at(p, 0.09, 0.38));
        const taper = 1 - 0.94 * Math.pow(1 - v, 4) * (1 - at(p, 0.52, 0.79));
        const dx = mix((thickness * vy) / m, (a[k][0] - b[k][0]) * markWidth * 0.17 * taper, shift);
        const dy = mix((-thickness * vx) / m, (a[k][1] - b[k][1]) * markHeight * 0.17 * taper, shift);
        edgeA.push([pt[0] + dx, pt[1] + dy]);
        edgeB.push([pt[0] - dx, pt[1] - dy]);
      }
      const gradient = ctx.createLinearGradient(left, 0, left + markWidth, 0);
      const colors = side
        ? [palette[4], palette[1], palette[3], palette[2], palette[0]]
        : [palette[1], palette[0], palette[2], palette[1], palette[4]];
      const keys = [0, 0.21, 0.48, 0.74, 1];
      keys.forEach((a, j) => gradient.addColorStop(a, colors[(j + r + 1) % 5]));
      const texture = flare * flare;
      if (texture > 0.004) {
        stroke(ctx, centerline, palette[3], 0.35, texture * 0.68);
      }
      ribbon(ctx, edgeA, edgeB, ink, (1 - 0.5 * texture) * (1 - at(p, 0.901, 0.955)));
      ribbon(ctx, edgeA, edgeB, gradient, 0.92 * texture);
      stroke(ctx, edgeA, palette[5], 0.55, texture * 0.73);
      stroke(ctx, edgeB, palette[3], 0.35, texture * 0.39);
      const fil = 1 - at(p, 0.05, 0.262);
      if (fil > 0) {
        const pts = centerline.map(([x, y], k) => {
          const t = k / sampleCount;
          const q =
            sin(PI * t) *
            sin(2 * PI * t + i * 0.5) *
            1.85 *
            (i === 3 ? at(Math.abs(t - 0.42), 0.02, 0.13) : i === 2 ? at(Math.abs(t - 0.2), 0.02, 0.1) : 1);
          return [x + q * source[i][k][2] * fil, y + q * source[i][k][3] * fil];
        });
        stroke(ctx, pts, palette[0], 0.62, 0.61 * fil);
      }
      const caps = 1 - at(p, 0.1, 0.29);
      if (i === 0) fill(ctx, centerline[0], caps * 1.24, ink);
      if (i === 2 || i === 3 || i === 5) fill(ctx, centerline[0], caps * 2.37, ink);
      if (i === 2 || i === 3) fill(ctx, centerline[Math.round(sampleCount * (i === 2 ? 0.201 : 0.418))], caps * 2.35, ink);
      if (i === 1 || i === 2 || i === 4) fill(ctx, centerline[sampleCount], caps * 0.9, ink);
      if (i === 0 || i === 3) fill(ctx, centerline[sampleCount], caps * 1.12, ink);
    }
    if (close > 0) {
      for (let side = 0; side < 2; side++) {
        const a = edges[side * 2].map(([x, y]) => [left + markWidth * x, markHeight * y]),
          b = edges[side * 2 + 1].map(([x, y]) => [left + markWidth * x, markHeight * y]);
        a[0][1] += (side ? -1 : 1) * 0.35;
        b[0][1] += (side ? -1 : 1) * 0.35;
        ribbon(ctx, a, b, ink, close);
      }
    }
    sky(ctx, p, left, markWidth, markHeight, dark);
    ctx.restore();
  }
  // Only paint while the page is moving. The scroll position owns the
  // animation, including after a history restore or a jump to an anchor.
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 767.98px)");
  const brand = canvas.parentElement;
  const theme = () => document.documentElement.dataset.theme === "dark";
  let progress = 0;
  let target = 0;
  let frame = 0;
  let lastTime = 0;
  let travel = 310;

  function render() {
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = canvas.width / 260;
    ctx.setTransform(scale, 0, 0, scale, 0, canvas.height / 2);
    draw(ctx, progress, theme());
    // Keep the drawing at a fixed resolution while its clickable area shrinks.
    const fold = ease(progress);
    brand.style.height = (mobile.matches ? 73 - 16 * fold : 81 - 20 * fold) + "px";
    brand.style.width = (mobile.matches ? 146 : 167) * (1 - 0.62 * at(progress, 0.4, 0.95)) + "px";
  }
  function tick(time) {
    const dt = lastTime ? Math.min(84, time - lastTime) : 16;
    lastTime = time;
    progress += (target - progress) * (1 - Math.exp(-dt / 78));
    if (Math.abs(target - progress) < 0.00034) progress = target;
    render();
    if (progress !== target) frame = requestAnimationFrame(tick);
    else frame = lastTime = 0;
  }
  function sync(immediate = false) {
    const fraction = clamp(window.scrollY / travel);
    const next = reduceMotion.matches ? Number(fraction >= 0.5) : fraction;
    if (!immediate && next === target) return;
    target = next;
    if (immediate || reduceMotion.matches) {
      cancelAnimationFrame(frame);
      frame = lastTime = 0;
      progress = target;
      render();
    } else if (!frame) frame = requestAnimationFrame(tick);
  }
  function measure() {
    const root = document.documentElement;
    travel = Math.max(1, Math.min(310, root.scrollHeight - root.clientHeight));
    sync();
  }
  sync(true);
  canvas.hidden = false;
  signature.remove();
  window.addEventListener("scroll", () => sync(), { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("pageshow", () => {
    measure();
    sync(true);
  });
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(document.body);
  mobile.addEventListener("change", render);
  reduceMotion.addEventListener("change", () => sync(true));
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
