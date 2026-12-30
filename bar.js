// Three small normal distributions sit on the line under the header
// and travel across it as you scroll.
(function () {
  // Settings you can change
  const HEIGHT = 24;            // height of the tallest curve, in pixels
  const LINE   = "#cddbd7";     // color of the line
  const FILL   = 0.35;          // how strong the colors inside the curves are (0 to 1)
  const CURVES = [              // mean = position within the group, sd = width, both in pixels
    { mean: -40, sd: 15,   color: "#6fa394" },
    { mean:  38, sd: 20,   color: "#a3c4ba" },
    { mean:   0, sd: 11.5, color: "#3b7466" },
  ];

  const root = document.documentElement, bar = document.getElementById("bar");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const H = HEIGHT + 2, base = H - 1, narrowest = Math.min(...CURVES.map(c => c.sd));

  const inside = document.querySelector(".inside");
  inside.style.paddingBottom = HEIGHT + 5 + "px";                // room for the curves
  bar.parentElement.style.borderBottomColor = "transparent";
  Object.assign(bar.style, { left: 0, bottom: "-1px", width: "100%", height: H + "px", background: "none", pointerEvents: "none" });
  bar.setAttribute("aria-hidden", "true");
  bar.innerHTML = `<svg width="100%" height="${H}" style="display:block">
    <line x1="0" x2="100%" y1="${base + .5}" y2="${base + .5}" stroke="${LINE}"/>` +
    CURVES.map(c => `<path fill="${c.color}" fill-opacity="${FILL}" stroke="${c.color}" stroke-opacity="1" stroke-width="1.2"/>`).join("") + "</svg>";
  const paths = bar.querySelectorAll("path");

  // Normal density: all three have the same area, so wider curves are lower
  function bell(center, sd) {
    const top = HEIGHT * narrowest / sd, points = [];
    for (let z = -3.2; z <= 3.21; z += .1)
      points.push((center + z * sd).toFixed(1) + " " + (base - top * Math.exp(-z * z / 2)).toFixed(2));
    return "M" + points.join("L");
  }
  function progress() {
    const range = root.scrollHeight - root.clientHeight;
    return range > 0 ? Math.min(1, Math.max(0, root.scrollTop / range)) : 0;
  }
  function draw() {
    const box = inside.getBoundingClientRect(), from = box.left + 20 + 88, to = box.right - 20 - 98;
    const x = from + (to - from) * shown;
    const spread = 1 - .4 * Math.sin(Math.PI * shown);            // they overlap more halfway
    CURVES.forEach((c, i) => paths[i].setAttribute("d", bell(x + c.mean * spread, c.sd)));
  }
  let shown = progress(), moving = false;
  function step() {
    const gap = progress() - shown;
    moving = Math.abs(gap) > .0005 && !calm.matches;
    shown = moving ? shown + gap * .14 : progress();
    draw();
    if (moving) requestAnimationFrame(step);
  }
  function wake() { if (!moving) { moving = true; requestAnimationFrame(step); } }

  draw();
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", wake);
})();
