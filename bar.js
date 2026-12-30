// Three sine waves run along the header. They start out of step
// and come together as you scroll to the bottom.
(function () {
  // Settings you can change
  const HEIGHT = 22;            // height of the tallest wave, in pixels
  const LENGTH = 210;           // distance between two crests
  const TRAVEL = 1.5;           // how many crests the waves move over the whole page
  const LINE   = "#cddbd7";     // color of the line under the header
  const WAVES  = [              // size: 0 to 1, shift: how far out of step at the top (in crests)
    { size: .45, shift:  .62, color: "#a3c4ba" },
    { size: .7,  shift:  .30, color: "#6fa394" },
    { size: 1,   shift:  0,   color: "#3b7466" },
  ];

  const root = document.documentElement, bar = document.getElementById("bar");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const H = HEIGHT + 8, middle = HEIGHT / 2 + 1;

  document.querySelector(".inside").style.paddingBottom = H + 2 + "px";
  bar.parentElement.style.borderBottomColor = LINE;
  Object.assign(bar.style, { left: 0, bottom: 0, width: "100%", height: H + "px", background: "none", pointerEvents: "none" });
  bar.setAttribute("aria-hidden", "true");
  bar.innerHTML = `<svg width="100%" height="${H}" style="display:block">` +
    WAVES.map(w => `<path fill="none" stroke="${w.color}" stroke-width="1.4"/>`).join("") + "</svg>";
  const paths = bar.querySelectorAll("path");

  function progress() {
    const range = root.scrollHeight - root.clientHeight;
    return range > 0 ? Math.min(1, Math.max(0, root.scrollTop / range)) : 0;
  }
  let shown = progress(), moving = false;
  function draw() {
    const W = bar.clientWidth;
    WAVES.forEach((w, i) => {
      const phase = w.shift * (1 - shown) - TRAVEL * shown, points = [];
      for (let x = 0; x <= W + 4; x += 4)
        points.push(x + " " + (middle - w.size * HEIGHT / 2 * Math.sin(2 * Math.PI * (x / LENGTH + phase))).toFixed(2));
      paths[i].setAttribute("d", "M" + points.join("L"));
    });
  }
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
