// Lines in the header that move as you scroll.
(function () {
  // Settings you can change
  const STYLE  = "settle";      // "ribbon", "hills", "pulse", "settle" or "waves"
  const HEIGHT = 22;            // height of the drawing, in pixels
  const LENGTH = 210;           // distance between two crests
  const TRAVEL = 1.5;           // how many crests it moves over the whole page
  const LINE   = "#cddbd7";     // color of the line under the header
  const GREENS = ["#a3c4ba", "#6fa394", "#3b7466"];   // light, medium, dark

  const H = HEIGHT + 8;
  const TAU = 2 * Math.PI, wave = v => Math.sin(TAU * v);
  // Each style lists its lines. y(x, t, W) goes from -1 (low) to 1 (high); t is the scroll, 0 to 1.
  const STYLES = {
    waves: [[.45, .62], [.7, .3], [1, 0]].map(([size, shift], i) => ({
      color: GREENS[i], y: (x, t) => size * wave(x / LENGTH + shift * (1 - t) - TRAVEL * t) })),

    // Many fine lines, like a twisting ribbon
    ribbon: Array.from({ length: 11 }, (_, i) => ({
      color: GREENS[2], width: .8, opacity: .25 + .05 * i,
      y: (x, t) => { const k = i / 10 * 2 - 1;
        return .55 * wave(x / LENGTH / 1.6 - TRAVEL * t * .6) + .45 * k * wave(x / LENGTH / 2.7 + TRAVEL * t * .5); } })),

    // Soft filled layers, like distant hills; near layers move faster
    hills: [[.35, 1.9, .3, .35], [-.1, 1.35, .6, .4], [-.5, 1, 1, .5]].map(([level, long, speed, opacity], i) => ({
      color: GREENS[i], fill: true, opacity,
      y: (x, t) => { const v = x / LENGTH / long + TRAVEL * t * speed + i * .37;
        return level + .34 * wave(v) + .16 * wave(v * 1.62 + .2); } })),

    // A calm line with one burst of waves that travels across the page
    pulse: [[.4, .16], [.7, .08], [1, 0]].map(([size, shift], i) => ({
      color: GREENS[i], y: (x, t, W) => { const d = (x - W * (.16 + .68 * t)) / Math.min(95, W / 6);
        return size * Math.exp(-d * d / 2) * Math.cos(TAU * ((x - W * (.16 + .68 * t)) / 62 + shift)); } })),

    // Irregular at the top of the page, then a gentle wave, then a straight line on the header's edge
    settle: [0, 1, 2].map(i => ({
      color: GREENS[i], y: (x, t) => { const r = 1 - t, v = x / LENGTH - TRAVEL * t * .4;
        const noise = .26 * wave(v * 3.1 + i * .4) + .2 * wave(v * 5.7 + i * .7) + .16 * wave(v * 9.3 + i * .23);
        const land = (H - .7 - HEIGHT / 2 - 1) / (HEIGHT / 2);
        return r * (.28 + 1.5 * t) * wave(v) + r * r * noise - land * t * t * t; } })),
  };

  const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)");

  function make(el, lines) {
    const flat = lines[0].fill, middle = flat ? H - HEIGHT / 2 : HEIGHT / 2 + 1;
    el.innerHTML = `<svg width="100%" height="${H}" style="display:block">` + lines.map(l => l.fill
      ? `<path fill="${l.color}" fill-opacity="${l.opacity}"/>`
      : `<path fill="none" stroke="${l.color}" stroke-width="${l.width || 1.4}" stroke-opacity="${l.opacity || 1}"/>`).join("") + "</svg>";
    const paths = el.querySelectorAll("path");
    return t => {
      const W = el.clientWidth;
      lines.forEach((l, i) => {
        const points = [];
        for (let x = 0; x <= W + 3; x += 3) points.push(x + " " + (middle - HEIGHT / 2 * l.y(x, t, W)).toFixed(2));
        paths[i].setAttribute("d", "M" + points.join("L") + (l.fill ? `L${W + 3} ${H}L0 ${H}Z` : ""));
      });
    };
  }

  /*SETUP*/
  const bar = document.getElementById("bar");
  document.querySelector(".inside").style.paddingBottom = H + 2 + "px";
  bar.parentElement.style.borderBottomColor = LINE;
  Object.assign(bar.style, { left: 0, bottom: 0, width: "100%", height: H + "px", background: "none", pointerEvents: "none" });
  bar.setAttribute("aria-hidden", "true");
  const draw = make(bar, STYLES[STYLE] || STYLES.waves);
  /*END*/

  function progress() {
    const range = root.scrollHeight - root.clientHeight;
    return range > 0 ? Math.min(1, Math.max(0, root.scrollTop / range)) : 0;
  }
  let shown = progress(), moving = false;
  function step() {
    const gap = progress() - shown;
    moving = Math.abs(gap) > .0005 && !calm.matches;
    shown = moving ? shown + gap * .14 : progress();
    draw(shown);
    if (moving) requestAnimationFrame(step);
  }
  function wake() { if (!moving) { moving = true; requestAnimationFrame(step); } }

  draw(shown);
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", wake);
})();
