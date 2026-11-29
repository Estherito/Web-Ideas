/* Boots the engine and drives the prototype-only technique label and debug overlay. */
(function () {
  "use strict";
  var debug = /[?&]debug\b/.test(location.search) || location.hash === "#debug";
  var legend = document.getElementById("legend");
  var legendText = document.getElementById("legend-text");
  var panel = null;
  if (debug) {
    document.documentElement.classList.add("cx-debug-on");
    panel = document.createElement("div");
    panel.className = "cx-debug";
    document.body.appendChild(panel);
  }
  var lastLegend = "";
  var fps = 60, last = performance.now();

  var engine = new window.ChiwiqParallax.Engine({
    track: document.getElementById("track"),
    stage: document.getElementById("stage"),
    assetsBase: "assets/",
    manifest: document.getElementById("track").dataset.manifest || "manifest.json",
    showStatus: document.getElementById("track").dataset.status !== "off",
    onUpdate: function (info, eng) {
      var now = performance.now();
      fps = fps * 0.9 + (1000 / Math.max(1, now - last)) * 0.1;
      last = now;
      var inTrack = eng.y < eng.total;
      var top = info[info.length - 1];
      var text = "";
      if (top && inTrack) {
        text = top.entering ? "Transition · " + top.entering + " reveal" : top.label;
        if (!top.entering && top.type === "sequence") text += " · " + top.status.split(" · ")[0];
      }
      if (!document.body.hasAttribute("data-legend")) text = "";
      if (text !== lastLegend) {
        lastLegend = text;
        legend.hidden = !text;
        legendText.textContent = text;
      }
      if (panel) {
        panel.textContent =
          "y " + Math.round(eng.y) + " / " + Math.round(eng.total) + "   fps " + fps.toFixed(0) + "\n" +
          "env " + (eng.env.mobile ? "mobile" : "desktop") + (eng.env.reduced ? " · reduced-motion" : "") +
          (eng.env.finePointer ? " · fine pointer" : " · touch") + " · dpr " + eng.env.dpr + "\n" +
          info.map(function (s) {
            return s.id + "  p " + s.p.toFixed(3) + (s.entering ? "  [" + s.entering + "]" : "") + "\n   " + s.status;
          }).join("\n");
      }
    }
  });
  engine.start().catch(function (err) {
    console.error("Parallax engine failed to start; showing static fallback.", err);
  });
  window.__cx = engine;
})();

/* Navigation tone: white logo over imagery and dark sections, black logo over light sections. */
(function () {
  var nav = document.getElementById("nav");
  if (!nav || !document.elementsFromPoint) return;
  var raf = 0;
  function check() {
    raf = 0;
    var light = false, solid = false;
    var stack = document.elementsFromPoint(window.innerWidth / 2, Math.min(40, nav.offsetHeight / 2));
    for (var i = 0; i < stack.length; i++) {
      if (nav.contains(stack[i])) continue;
      var t = stack[i].closest("[data-tone]");
      light = !!t && t.dataset.tone === "light";
      solid = !!t && !t.closest(".cx-track");
      break;
    }
    document.documentElement.classList.toggle("nav-light", light);
    document.documentElement.classList.toggle("nav-solid", solid && !light);
  }
  window.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
  window.addEventListener("resize", check);
  check();
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
