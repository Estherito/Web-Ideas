/*!
 * CHIWIQ Parallax Engine v1 (prototype)
 * No dependencies. Classic script: exposes window.ChiwiqParallax.
 *
 * Scene types (declared in assets/manifest.json):
 *   layers    multi-plane image parallax with a keyframed camera (+ subtle pointer drift)
 *   sequence  scroll-controlled image sequence on <canvas> (frame keys + holds,
 *             coarse-to-fine progressive loading, nearest-frame fallback, release)
 *   depth     single image + depth map rendered in WebGL (camera dolly/orbit)
 *
 * Scenes overlap on one scroll timeline: the incoming scene starts moving
 * while it is revealed over the outgoing one (iris / wipe / crossfade masks),
 * so transitions are seamless rather than cut.
 *
 * Copy lives in HTML (crawlable); artwork lives in the manifest.
 * Techniques adapted from Moh4696/open-3d-skills (MIT) and oso95/scroll-world (MIT).
 */
(function (global) {
  "use strict";

  // ------------------------------------------------------------------ utils
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var easeInOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  /** Interpolate keyed values: keys = [[p, value], ...], value is a number or {x,y,zoom}. */
  function sampleKeys(keys, p, ease) {
    if (!keys || !keys.length) return null;
    if (p <= keys[0][0]) return keys[0][1];
    for (var i = 1; i < keys.length; i++) {
      var a = keys[i - 1], b = keys[i];
      if (p <= b[0]) {
        var t = b[0] === a[0] ? 1 : (p - a[0]) / (b[0] - a[0]);
        if (ease) t = smooth(t);
        if (typeof a[1] === "number") return lerp(a[1], b[1], t);
        var out = {};
        for (var k in a[1]) out[k] = lerp(a[1][k], b[1][k] !== undefined ? b[1][k] : a[1][k], t);
        return out;
      }
    }
    return keys[keys.length - 1][1];
  }

  /** Reduced motion: snap to the nearest "hold" (a pair of keys with the same value). */
  function nearestHoldValue(keys, p) {
    var best = keys[0][1], bestD = Infinity;
    for (var i = 0; i < keys.length; i++) {
      var d = Math.abs(keys[i][0] - p);
      if (d < bestD) { bestD = d; best = keys[i][1]; }
    }
    return best;
  }

  function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }

  // ------------------------------------------------------------------ environment
  function readEnv(breakpoint) {
    var mm = function (q) { return global.matchMedia ? global.matchMedia(q).matches : false; };
    var conn = navigator.connection || {};
    return {
      mobile: global.innerWidth <= breakpoint || global.innerWidth < global.innerHeight * 0.8,
      reduced: mm("(prefers-reduced-motion: reduce)"),
      finePointer: mm("(pointer: fine)"),
      dpr: Math.min(global.devicePixelRatio || 1, 2),
      saveData: !!conn.saveData
    };
  }

  // ------------------------------------------------------------------ loader (priority queue)
  function Loader(concurrency) {
    this.max = concurrency || 6;
    this.active = 0;
    this.queue = [];
    this.cache = new Map();
  }
  Loader.prototype.load = function (url, priority) {
    var self = this;
    var hit = this.cache.get(url);
    if (hit) { if (hit.job && priority > hit.job.priority) { hit.job.priority = priority; } return hit.promise; }
    var entry = {};
    entry.promise = new Promise(function (resolve, reject) {
      entry.job = { url: url, priority: priority || 0, resolve: resolve, reject: reject };
      self.queue.push(entry.job);
    });
    this.cache.set(url, entry);
    this.pump();
    return entry.promise;
  };
  Loader.prototype.forget = function (url) { this.cache.delete(url); };
  Loader.prototype.pump = function () {
    var self = this;
    while (this.active < this.max && this.queue.length) {
      this.queue.sort(function (a, b) { return b.priority - a.priority; });
      var job = this.queue.shift();
      this.active++;
      (function (job) {
        var img = new Image();
        img.decoding = "async";
        img.src = job.url;
        var done = function () { self.active--; var e = self.cache.get(job.url); if (e) e.job = null; self.pump(); };
        (img.decode ? img.decode() : new Promise(function (r, j) { img.onload = r; img.onerror = j; }))
          .then(function () { done(); job.resolve(img); })
          .catch(function (err) { done(); self.cache.delete(job.url); job.reject(err); });
      })(job);
    }
  };

  // ------------------------------------------------------------------ captions (copy in HTML)
  function Captions(container) {
    this.items = Array.prototype.slice.call(container.querySelectorAll("[data-in]")).map(function (node) {
      return { node: node, a: parseFloat(node.dataset.in), b: parseFloat(node.dataset.out || "1") };
    });
  }
  /** gate: 0..1 multiplier — 0 while this scene is still being revealed or is being covered. */
  Captions.prototype.update = function (p, reduced, gate) {
    for (var i = 0; i < this.items.length; i++) {
      var c = this.items[i];
      var fade = Math.min(0.06, (c.b - c.a) / 3);
      var o = clamp((p - c.a) / fade) * clamp((c.b - p) / fade);
      if (c.b >= 1 && p >= c.b) o = 1; // last caption of a scene stays until the scene leaves
      o *= gate === undefined ? 1 : gate;
      c.node.style.opacity = o.toFixed(3);
      c.node.style.transform = reduced ? "none" : "translate3d(0," + ((1 - o) * 18).toFixed(1) + "px,0)";
      c.node.style.visibility = o > 0.001 ? "visible" : "hidden";
      c.node.setAttribute("aria-hidden", o > 0.5 ? "false" : "true");
    }
  };

  // ------------------------------------------------------------------ scene: layers
  function LayersScene(def, ctx) {
    this.def = def; this.ctx = ctx;
    this.media = el("div", "cx-media cx-layers", null);
    this.layers = def.layers.map(function (L) {
      var wrap = el("div", "cx-layer", this.media);
      wrap.dataset.layer = L.id;
      var img = el("img", "", wrap);
      img.alt = ""; img.decoding = "async"; img.draggable = false;
      var o = def.overscan !== undefined ? def.overscan : 0.12;
      wrap.style.inset = (-o * 50) + "%";
      return { def: L, wrap: wrap, img: img, loaded: false };
    }, this);
    this.loadedTier = null;
  }
  LayersScene.prototype.preload = function (priority) {
    var tier = this.ctx.env.mobile ? "mobile" : "desktop";
    if (this.loadedTier === tier) return;
    this.loadedTier = tier;
    var self = this;
    this.layers.forEach(function (l, i) {
      var url = self.ctx.asset(l.def.src[tier] || l.def.src.desktop);
      self.ctx.loader.load(url, priority + (10 - i) * 0.01).then(function (img) {
        if (self.loadedTier !== tier) return;
        l.img.src = img.src; l.loaded = true; l.wrap.classList.add("is-loaded");
      }).catch(function () { l.wrap.classList.add("is-missing"); });
    });
  };
  LayersScene.prototype.update = function (p, state) {
    var env = this.ctx.env;
    var cam = env.reduced ? sampleKeys(this.def.camera, 0.5, true) : sampleKeys(this.def.camera, p, true);
    var px = 0, py = 0;
    if (!env.reduced && env.finePointer) { px = state.pointer.x * (this.def.pointer || 0); py = state.pointer.y * (this.def.pointer || 0); }
    for (var i = 0; i < this.layers.length; i++) {
      var l = this.layers[i], d = l.def.depth;
      var tx = -(cam.x + px) * d * 100, ty = -(cam.y + py) * d * 100;
      var s = 1 + (cam.zoom - 1) * (0.35 + d * 0.65);
      l.wrap.style.transform = "translate3d(" + tx.toFixed(3) + "vw," + ty.toFixed(3) + "vh,0) scale(" + s.toFixed(4) + ")";
    }
    return "layers " + this.layers.filter(function (l) { return l.loaded; }).length + "/" + this.layers.length;
  };
  LayersScene.prototype.release = function () {};

  // ------------------------------------------------------------------ scene: image sequence
  function SequenceScene(def, ctx) {
    this.def = def; this.ctx = ctx;
    this.media = el("div", "cx-media cx-sequence", null);
    this.poster = el("img", "cx-poster", this.media);
    this.poster.alt = "";
    this.canvas = el("canvas", "", this.media);
    this.g = this.canvas.getContext("2d", { alpha: false });
    this.frames = []; this.count = 0; this.tier = null;
    this.drawn = -1; this.shown = 0; this.requested = false; this.released = true;
  }
  SequenceScene.prototype.url = function (i) {
    return this.ctx.asset(this.def.frames.path.replace("{tier}", this.tier).replace("{index}", String(i + 1).padStart(4, "0")));
  };
  SequenceScene.prototype.preload = function (priority) {
    var self = this, env = this.ctx.env;
    var tier = this.def.frames.tiers[env.mobile ? "mobile" : "desktop"];
    if (this.tier === tier && !this.released) return;
    if (this.tier !== tier) { this.frames = []; this.drawn = -1; }
    this.tier = tier; this.released = false;
    this.poster.src = this.ctx.asset(this.def.poster[env.mobile ? "mobile" : "desktop"]);
    fetch(this.ctx.asset(this.def.frames.manifest)).then(function (r) { return r.json(); }).then(function (m) {
      if (self.tier !== tier) return;
      self.count = m.tiers[tier].count;
      // reduced motion only needs the hold frames
      var order = env.reduced ? self.holdFrames() : self.coarseToFine(self.count);
      order.forEach(function (idx, rank) {
        if (self.frames[idx]) return;
        self.ctx.loader.load(self.url(idx), priority - rank * 0.0001).then(function (img) {
          if (self.tier === tier && !self.released) self.frames[idx] = img;
        }).catch(function () {});
      });
    });
  };
  /** frame 0, last frame, then every 64th, 32nd, ... so any scroll lands near a loaded frame. */
  SequenceScene.prototype.coarseToFine = function (n) {
    var seen = new Set([0, n - 1]), order = [0, n - 1];
    for (var step = 64; step >= 1; step = step >> 1)
      for (var i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
    return order;
  };
  SequenceScene.prototype.holdFrames = function () {
    var out = [];
    this.def.keys.forEach(function (k) { if (out.indexOf(Math.round(k[1])) < 0) out.push(Math.round(k[1])); });
    return out;
  };
  SequenceScene.prototype.nearestLoaded = function (i) {
    if (this.frames[i]) return i;
    for (var d = 1; d < this.count; d++) {
      if (this.frames[i - d]) return i - d;
      if (this.frames[i + d]) return i + d;
    }
    return -1;
  };
  SequenceScene.prototype.resize = function () {
    var r = this.canvas.getBoundingClientRect(), dpr = this.ctx.env.dpr;
    var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w && h && (this.canvas.width !== w || this.canvas.height !== h)) { this.canvas.width = w; this.canvas.height = h; this.drawn = -1; }
  };
  SequenceScene.prototype.update = function (p, state) {
    if (!this.count) return "sequence loading";
    var env = this.ctx.env;
    var target = env.reduced ? nearestHoldValue(this.def.keys, p) : sampleKeys(this.def.keys, p, false);
    // frame-rate-independent easing toward the target frame (wheel steps become motion)
    this.shown = env.reduced ? target : lerp(this.shown, target, 1 - Math.exp(-state.dt * 14));
    var idx = clamp(Math.round(this.shown), 0, this.count - 1);
    var use = this.nearestLoaded(idx);
    if (use >= 0 && use !== this.drawn) {
      this.resize();
      var img = this.frames[use], cw = this.canvas.width, ch = this.canvas.height;
      var s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      var dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      this.g.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      this.drawn = use;
      this.media.classList.add("is-drawn");
    }
    var loaded = 0; for (var i = 0; i < this.count; i++) if (this.frames[i]) loaded++;
    return "frame " + (idx + 1) + "/" + this.count + (use !== idx ? " (showing " + (use + 1) + ")" : "") + " · loaded " + loaded;
  };
  /** Free decoded frames when the scene is far away (keeps the poster). */
  SequenceScene.prototype.release = function () {
    if (this.released) return;
    var self = this;
    this.frames.forEach(function (img, i) { if (img) self.ctx.loader.forget(self.url(i)); });
    this.frames = []; this.drawn = -1; this.released = true;
    this.media.classList.remove("is-drawn");
  };

  // ------------------------------------------------------------------ scene: depth map (WebGL)
  var VS = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
  var FS = [
    "precision mediump float;",
    "uniform sampler2D uC,uD;uniform vec2 uCam,uCover;uniform float uZoom,uStr,uFocus;varying vec2 v;",
    "vec2 warp(vec2 uv,float d){vec2 c=uv-.5;float z=1.+(uZoom-1.)*(.35+d*.65);return c/z+.5+uCam*(d-uFocus)*uStr;}",
    "void main(){",
    " vec2 uv=(v-.5)*uCover+.5;",
    " float d=texture2D(uD,uv).r;",
    " vec2 p=warp(uv,d);",
    " d=texture2D(uD,p).r; p=warp(uv,d);", // second pass reduces edge tearing
    " gl_FragColor=vec4(texture2D(uC,clamp(p,.001,.999)).rgb,1.);",
    "}"
  ].join("\n");

  function DepthScene(def, ctx) {
    this.def = def; this.ctx = ctx;
    this.media = el("div", "cx-media cx-depth", null);
    this.fallback = el("img", "cx-poster", this.media);
    this.fallback.alt = "";
    this.canvas = el("canvas", "", this.media);
    this.gl = null; this.ready = false; this.tier = null;
  }
  DepthScene.prototype.initGL = function () {
    var gl = this.canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) return false;
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    var self = this;
    ["uC", "uD", "uCam", "uCover", "uZoom", "uStr", "uFocus"].forEach(function (n) { self.u[n] = gl.getUniformLocation(pr, n); });
    gl.uniform1i(this.u.uC, 0); gl.uniform1i(this.u.uD, 1);
    this.gl = gl;
    return true;
  };
  DepthScene.prototype.texture = function (unit, img) {
    var gl = this.gl, t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  DepthScene.prototype.preload = function (priority) {
    var tier = this.ctx.env.mobile ? "mobile" : "desktop";
    if (this.tier === tier) return;
    this.tier = tier; this.ready = false;
    var self = this, L = this.ctx.loader;
    var cUrl = this.ctx.asset(this.def.color[tier]), dUrl = this.ctx.asset(this.def.depthMap[tier]);
    this.fallback.src = cUrl;
    Promise.all([L.load(cUrl, priority), L.load(dUrl, priority)]).then(function (imgs) {
      if (self.tier !== tier) return;
      if (self.ctx.env.reduced || (!self.gl && !self.initGL())) { self.media.classList.add("is-static"); return; }
      self.texture(0, imgs[0]); self.texture(1, imgs[1]);
      self.aspect = imgs[0].naturalWidth / imgs[0].naturalHeight;
      self.ready = true; self.media.classList.add("is-drawn");
    }).catch(function () { self.media.classList.add("is-static"); });
  };
  DepthScene.prototype.update = function (p, state) {
    if (!this.ready) return this.media.classList.contains("is-static") ? "depth (static fallback)" : "depth loading";
    var gl = this.gl, env = this.ctx.env;
    var r = this.canvas.getBoundingClientRect();
    var w = Math.round(r.width * env.dpr), h = Math.round(r.height * env.dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; gl.viewport(0, 0, w, h); }
    var A = w / h, B = this.aspect;
    gl.uniform2f(this.u.uCover, A > B ? 1 : A / B, A > B ? B / A : 1);
    var cam = sampleKeys(this.def.camera, p, true);
    var pt = env.finePointer ? (this.def.pointer || 0) : 0;
    gl.uniform2f(this.u.uCam, cam.x + state.pointer.x * pt, -(cam.y + state.pointer.y * pt));
    gl.uniform1f(this.u.uZoom, cam.zoom);
    gl.uniform1f(this.u.uStr, this.def.strength || 0.03);
    gl.uniform1f(this.u.uFocus, this.def.focus !== undefined ? this.def.focus : 0.5);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return "depth cam x " + cam.x.toFixed(2) + " zoom " + cam.zoom.toFixed(2);
  };
  DepthScene.prototype.release = function () {};

  /** One flattened photograph with a gentle camera (interim or final single-image scenes). */
  function StillScene(def, ctx) {
    var d = Object.assign({}, def, { layers: [{ id: "image", depth: 1, src: def.src }] });
    if (d.overscan === undefined) d.overscan = 0.08;
    LayersScene.call(this, d, ctx);
    this.media.classList.add("cx-still");
  }
  StillScene.prototype = Object.create(LayersScene.prototype);

  var TYPES = { layers: LayersScene, still: StillScene, sequence: SequenceScene, depth: DepthScene };

  // ------------------------------------------------------------------ transitions (applied to the incoming scene)
  function applyReveal(node, enter, m, env) {
    var st = node.style;
    if (!enter || m >= 1) { st.opacity = ""; st.webkitMaskImage = st.maskImage = ""; return; }
    var t = easeInOut(clamp(m));
    var type = env.reduced ? "crossfade" : enter.type;
    if (type === "iris") {
      var o = (env.mobile && enter.originMobile) || enter.origin || [0.5, 0.5];
      var r = (t * 120).toFixed(2), f = 6;
      var g = "radial-gradient(circle at " + o[0] * 100 + "% " + o[1] * 100 + "%, #000 " + Math.max(0, r - f) + "vmax, transparent " + r + "vmax)";
      st.webkitMaskImage = st.maskImage = g; st.opacity = "";
    } else if (type === "wipe") {
      var dir = enter.direction === "down" ? "to bottom" : enter.direction === "left" ? "to left" : enter.direction === "right" ? "to right" : "to top";
      var e = (t * 130 - 15).toFixed(2);
      var w = "linear-gradient(" + dir + ", #000 " + (e - 15) + "%, transparent " + e + "%)";
      st.webkitMaskImage = st.maskImage = w; st.opacity = "";
    } else {
      st.webkitMaskImage = st.maskImage = ""; st.opacity = t.toFixed(3);
    }
  }

  // ------------------------------------------------------------------ engine
  function Engine(opts) {
    this.opts = opts;
    this.track = opts.track;
    this.stage = opts.stage;
    this.base = (opts.assetsBase || "assets/").replace(/\/?$/, "/");
    this.loader = new Loader(opts.concurrency || 6);
    this.scenes = [];
    this.y = 0; this.target = 0;
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.lastW = 0;
    this.onUpdate = opts.onUpdate || null;
  }
  Engine.prototype.asset = function (path) { return this.base + path; };

  Engine.prototype.start = function () {
    var self = this;
    return fetch(this.asset(this.opts.manifest || "manifest.json")).then(function (r) { return r.json(); }).then(function (m) {
      self.manifest = m;
      self.env = readEnv(m.breakpoint || 760);
      document.documentElement.classList.toggle("cx-reduced", self.env.reduced);
      var ctx = { env: self.env, loader: self.loader, asset: self.asset.bind(self) };
      self.ctx = ctx;
      m.scenes.forEach(function (def, i) {
        var node = self.stage.querySelector('[data-scene="' + def.id + '"]');
        if (!node) { node = el("section", "cx-scene", self.stage); node.dataset.scene = def.id; }
        var S = TYPES[def.type];
        if (!S) { console.warn("Unknown scene type", def.type); return; }
        var scene = new S(def, ctx);
        node.insertBefore(scene.media, node.firstChild);
        if (def.status && def.status !== "final" && self.opts.showStatus !== false) {
          var chip = el("p", "cx-status", node);
          chip.textContent = def.statusNote || "Interim artwork";
          chip.dataset.status = def.status;
          scene.chip = chip;
        }
        node.style.zIndex = String(i + 1);
        self.scenes.push({ def: def, node: node, impl: scene, captions: new Captions(node), start: 0, end: 0, enterLen: 0 });
      });
      self.layout(true);
      self.bind();
      self.target = self.y = global.scrollY;
      self.prev = performance.now();
      self.frame();
      document.documentElement.classList.add("cx-ready");
      return self;
    });
  };

  Engine.prototype.layout = function (force) {
    var w = global.innerWidth;
    // ignore height-only resizes on touch (mobile URL bar) to avoid jumps
    if (!force && w === this.lastW && !this.env.finePointer) return;
    var wasMobile = this.env.mobile;
    var fresh = readEnv(this.manifest.breakpoint || 760);
    this.env.mobile = fresh.mobile; this.env.dpr = fresh.dpr;
    this.lastW = w;
    this.vh = this.stage.clientHeight || global.innerHeight;
    var y = 0;
    for (var i = 0; i < this.scenes.length; i++) {
      var s = this.scenes[i];
      s.enterLen = i > 0 && s.def.enter ? s.def.enter.length * this.vh : 0;
      if (i > 0) y -= s.enterLen; // overlap with the previous scene
      s.start = y;
      s.end = y + s.def.length * this.vh;
      y = s.end;
    }
    this.total = y;
    this.track.style.height = (y + this.vh) + "px";
    if (wasMobile !== this.env.mobile) this.scenes.forEach(function (s) { s.impl.release(); if (s.impl.loadedTier) s.impl.loadedTier = null; s.impl.tier = null; });
  };

  Engine.prototype.bind = function () {
    var self = this;
    global.addEventListener("resize", function () { self.layout(false); });
    global.addEventListener("orientationchange", function () { setTimeout(function () { self.layout(true); }, 200); });
    if (this.env.finePointer && !this.env.reduced) {
      global.addEventListener("pointermove", function (e) {
        self.pointer.tx = (e.clientX / global.innerWidth - 0.5) * 2;
        self.pointer.ty = (e.clientY / global.innerHeight - 0.5) * 2;
      }, { passive: true });
    }
    if (global.matchMedia) {
      global.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", function (e) {
        self.env.reduced = e.matches; document.documentElement.classList.toggle("cx-reduced", e.matches);
      });
    }
  };

  Engine.prototype.frame = function () {
    var self = this;
    var now = performance.now();
    var dt = Math.min(0.1, (now - this.prev) / 1000); this.prev = now;
    var top = this.track.getBoundingClientRect().top + global.scrollY;
    this.target = clamp(global.scrollY - top, 0, this.total);
    // render smoothing only (native scroll is never hijacked); off for touch and reduced motion
    var k = this.env.reduced || !this.env.finePointer ? 1 : 1 - Math.exp(-dt * 10);
    this.y = lerp(this.y, this.target, k);
    if (Math.abs(this.y - this.target) < 0.05) this.y = this.target;
    this.pointer.x = lerp(this.pointer.x, this.pointer.tx, 1 - Math.exp(-dt * 4));
    this.pointer.y = lerp(this.pointer.y, this.pointer.ty, 1 - Math.exp(-dt * 4));

    var y = this.y, info = [], state = { dt: dt, pointer: this.pointer };
    var current = 0;
    for (var i = 0; i < this.scenes.length; i++) if (y >= this.scenes[i].start) current = i;

    for (i = 0; i < this.scenes.length; i++) {
      var s = this.scenes[i];
      var len = s.end - s.start;
      var p = clamp((y - s.start) / len);
      var next = this.scenes[i + 1];
      var coveredByNext = next && y >= next.start + next.enterLen;
      var visible = y >= s.start - 1 && y <= s.end + 1 && !coveredByNext || (i === 0 && y < s.start);
      var dist = Math.abs(i - current);

      // progressive loading: current + neighbours, nearest first
      if (dist <= 1 || (dist === 2 && !this.env.saveData)) s.impl.preload(10 - dist * 3);
      else if (dist >= 3) s.impl.release();

      s.node.classList.toggle("is-visible", visible);
      if (!visible) continue;
      applyReveal(s.node, i > 0 ? s.def.enter : null, s.enterLen ? (y - s.start) / s.enterLen : 1, this.env);
      var status = s.impl.update(p, state);
      // caption gate: wait for this scene's reveal to finish, and clear before the next one begins
      var revealIn = s.enterLen ? clamp((y - s.start - s.enterLen * 0.75) / (s.enterLen * 0.25)) : 1;
      var revealOut = next && next.enterLen ? 1 - clamp((y - (next.start - next.enterLen * 0.15)) / (next.enterLen * 0.3)) : 1;
      var gate = Math.min(revealIn, revealOut);
      s.captions.update(p, this.env.reduced, gate);
      if (s.impl.chip) s.impl.chip.style.opacity = gate.toFixed(3);
      info.push({ id: s.def.id, label: s.def.label, type: s.def.type, p: p, status: status, entering: s.enterLen && y < s.start + s.enterLen ? s.def.enter.type : null });
    }
    if (this.onUpdate) this.onUpdate(info, this);
    this.raf = requestAnimationFrame(function () { self.frame(); });
  };

  global.ChiwiqParallax = { Engine: Engine, sampleKeys: sampleKeys, version: "1.0.0-prototype" };
})(window);
