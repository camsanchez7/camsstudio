/* ==========================================================================
   MAIN.JS · Componentes en JS vanilla (cada uno lee window.SITE_CONFIG)
   ========================================================================== */
(() => {
  const C = window.SITE_CONFIG || {};
  const root = document.documentElement;
  root.classList.remove("no-js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  function nav() {
    const el = $(".nav"); if (!el) return;
    const burger = $(".nav__burger", el);
    burger?.addEventListener("click", () => burger.setAttribute("aria-expanded", el.classList.toggle("is-open")));
    if (C.nav?.floating === false) return;
    const check = () => el.classList.toggle("is-floating", scrollY > (C.nav?.floatAfter ?? 40));
    addEventListener("scroll", check, { passive: true });
    check();
  }

  function reveal() {
    const cfg = C.reveal || {};
    const els = $$("[data-reveal]");
    if (!cfg.enabled || reduce || !("IntersectionObserver" in window)) return els.forEach(e => e.classList.add("is-in"));
    $$("[data-reveal-group]").forEach(g => $$("[data-reveal]", g).forEach((e, i) => (e.style.transitionDelay = i * cfg.stagger + "s")));
    const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } }), { threshold: cfg.threshold });
    els.forEach(e => io.observe(e));
  }

  function cursor() {
    const cfg = C.cursor || {};
    if (!cfg.enabled || !cfg.image || !fine || reduce) return;
    const el = document.createElement("div");
    el.className = "cursor";
    el.style.setProperty("--cursor-size", cfg.size + "px");
    el.innerHTML = `<img src="${cfg.image}" alt="">`;
    document.body.appendChild(el);
    root.style.cursor = "none";
    $$("a, button").forEach(a => (a.style.cursor = "none"));
    let x = -100, y = -100, cx = x, cy = y;
    addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; }, { passive: true });
    (function loop() {
      cx += (x - cx) * cfg.smoothing; cy += (y - cy) * cfg.smoothing;
      el.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener("pointerover", e => el.classList.toggle("is-link", !!e.target.closest("a, button")));
  }

  /* ---------- PIXEL SCRIPT ----------
     Dibuja los textos [data-pixel] con una fuente caligráfica pixelada
     (efecto punto cruz). El texto real queda accesible para lectores y SEO. */
  async function pixelText() {
    const cfg = C.pixel || {};
    const els = $$("[data-pixel]");
    if (!cfg.enabled || !els.length) return;
    try { await document.fonts.load(`40px "${cfg.font}"`); } catch (e) {}
    const draw = el => {
      const text = el.dataset.text || (el.dataset.text = el.textContent.trim());
      el.setAttribute("aria-label", text);
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize);
      const cell = Math.max(1, Math.round(fs * (cfg.cell ?? .06)));   // tamaño de cada "punto"
      const f = fs / cell;                                            // tamaño de fuente en puntos
      const c = document.createElement("canvas");
      const ctx = c.getContext("2d");
      const font = `${f}px "${cfg.font}"`;
      ctx.font = font;
      // separa en líneas según el ancho disponible
      const box = el.closest("section, header, footer, .container") || el.parentElement;
      const maxW = Math.min(box.clientWidth, innerWidth) / cell;
      const lines = [];
      text.split(" ").forEach(w => {
        const cur = lines[lines.length - 1];
        if (cur && ctx.measureText(cur + " " + w).width <= maxW * .9) lines[lines.length - 1] = cur + " " + w;
        else lines.push(w);
      });
      const m = lines.map(l => ctx.measureText(l));
      const asc = Math.max(...m.map(x => x.actualBoundingBoxAscent));
      const desc = Math.max(...m.map(x => x.actualBoundingBoxDescent));
      const lh = f * (cfg.lineHeight ?? .95), pad = Math.ceil(f * .12);
      const W = Math.ceil(Math.max(...m.map(x => x.actualBoundingBoxLeft + x.actualBoundingBoxRight)) + pad * 2);
      const H = Math.ceil(asc + desc + lh * (lines.length - 1) + pad * 2);
      c.width = W; c.height = H;
      ctx.font = font; ctx.fillStyle = ctx.strokeStyle = cs.color;
      ctx.lineWidth = cfg.weight ?? .6; ctx.lineJoin = "round";
      const ta = cs.textAlign;
      const align = ta === "center" ? "center" : (ta === "right" || ta === "end") ? "right" : "left";
      lines.forEach((l, i) => {
        const mm = m[i], w = mm.actualBoundingBoxLeft + mm.actualBoundingBoxRight;
        const x = (align === "center" ? (W - w) / 2 : align === "right" ? W - pad - w : pad) + mm.actualBoundingBoxLeft;
        const y = pad + asc + i * lh;
        ctx.fillText(l, x, y); ctx.strokeText(l, x, y);
      });
      // umbral: cada punto queda lleno o vacío, sin grises
      const img = ctx.getImageData(0, 0, W, H), d = img.data;
      for (let i = 3; i < d.length; i += 4) d[i] = d[i] > (cfg.threshold ?? 90) ? 255 : 0;
      // estilo "outline": deja solo el contorno de cada letra, como bordado
      if ((el.dataset.pixel || cfg.style) === "outline") {
        const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] === 255;
        const keep = new Uint8Array(W * H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
          if (on(x, y) && !(on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1))) keep[y * W + x] = 1;
        for (let k = 0; k < W * H; k++) d[k * 4 + 3] = keep[k] ? 255 : 0;
      }
      ctx.putImageData(img, 0, 0);
      c.className = "pixel-canvas";
      c.setAttribute("aria-hidden", "true");
      c.style.width = W * cell + "px"; c.style.height = H * cell + "px";
      el.replaceChildren(c);
      el.classList.add("is-pixel");
    };
    els.forEach(draw);
    let t;
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => els.forEach(draw), 150); });
  }


  /* ---------- DESK: objetos arrastrables ---------- */
  function desk() {
    const cfg = C.desk || {};
    const sec = $("[data-desk]");
    if (!sec || !cfg.enabled) return;
    let z = 10;
    // animación de entrada: todos arrancan apilados sobre el nombre y se reparten
    const intro = cfg.intro || {};
    const doIntro = intro.enabled !== false && !reduce;
    const placed = [];
    (cfg.items || []).forEach((it, i) => {
      const el = new Image();
      el.src = it.src; el.alt = it.alt || ""; el.className = "obj"; el.draggable = false;
      el.style.setProperty("--w", it.w || "120px");
      el.style.setProperty("--r", (it.r || 0) + "deg");
      // posición guardada en % para que se adapte al cambiar el tamaño de pantalla
      const mobile = matchMedia("(max-width: 700px)");
      let px, py;
      const reset = () => { px = mobile.matches && it.mx != null ? it.mx : it.x; py = mobile.matches && it.my != null ? it.my : it.y; };
      const place = () => { el.style.left = px + "%"; el.style.top = py + "%"; };
      reset();
      if (doIntro) {
        el.style.left = (intro.x ?? 50) + "%"; el.style.top = (intro.y ?? 45) + "%";
        el.style.scale = intro.scale ?? 0.55;
        el.style.rotate = ((Math.random() - .5) * 60) + "deg";
        el.style.pointerEvents = "none";
        placed.push({ el, it, i, place });
      } else place();
      mobile.addEventListener("change", () => { reset(); place(); });
      let start = null;
      el.addEventListener("pointerdown", e => {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        el.classList.add("is-dragging");
        el.style.zIndex = ++z;
        sec.classList.add("is-touched");
        start = { x: e.clientX, y: e.clientY, px, py, last: e.clientX };
      });
      el.addEventListener("pointermove", e => {
        if (!start) return;
        const W = sec.clientWidth, H = sec.clientHeight;
        px = Math.min(100, Math.max(0, start.px + (e.clientX - start.x) / W * 100));
        py = Math.min(100, Math.max(0, start.py + (e.clientY - start.y) / H * 100));
        const dx = e.clientX - start.last; start.last = e.clientX;
        el.style.rotate = `${(it.r || 0) + Math.max(-1, Math.min(1, dx / 12)) * (cfg.tiltOnDrag ?? 8)}deg`;
        place();
      });
      const end = () => {
        if (!start) return;
        start = null;
        el.classList.remove("is-dragging");
        if (cfg.throwRotate) it.r = (it.r || 0) + (Math.random() - .5) * 14;
        el.style.rotate = `${it.r || 0}deg`;
      };
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
      sec.appendChild(el);
    });

    if (!doIntro || !placed.length) return;
    const dur = intro.duration ?? 1100, stagger = intro.stagger ?? 60, ease = intro.ease || "cubic-bezier(.34, 1.35, .64, 1)";
    const go = () => setTimeout(() => requestAnimationFrame(() => {
      placed.forEach(({ el, it, i, place }) => {
        const d = i * stagger;
        el.style.transition = ["left", "top", "scale", "rotate"].map(pr => `${pr} ${dur}ms ${ease} ${d}ms`).join(", ");
        place();
        el.style.scale = "";
        el.style.rotate = `${it.r || 0}deg`;
        setTimeout(() => { el.style.transition = ""; el.style.pointerEvents = ""; }, dur + d + 50);
      });
    }), intro.delay ?? 350);
    if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
  }

  /* ---------- CARRUSEL AUTOMÁTICO ---------- */
  function carousel() {
    const cfg = C.carousel || {};
    $$("[data-carousel]").forEach(root => {
      const track = $(".carousel__track", root);
      // duplica las imágenes para que el loop no tenga cortes
      [...track.children].forEach(n => { const c = n.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; track.appendChild(c); });
      root.style.setProperty("--carousel-speed", (cfg.speed || 40) + "s");
      root.style.setProperty("--carousel-hover", cfg.pauseOnHover === false ? "running" : "paused");
      if (reduce) track.style.animation = "none";
    });
  }

  /* ---------- FILTROS DEL PORTFOLIO ---------- */
  function filters() {
    const bar = $("[data-filters]"), works = $$("[data-works] .work");
    if (!bar || !works.length) return;
    bar.addEventListener("click", e => {
      const btn = e.target.closest("[data-filter]"); if (!btn) return;
      $$("[data-filter]", bar).forEach(b => b.classList.toggle("is-active", b === btn));
      const f = btn.dataset.filter;
      works.forEach(w => w.classList.toggle("is-hidden", f !== "*" && !w.dataset.tags.split("|").includes(f)));
    });
  }

  function tally() {
    const cfg = C.tally || {};
    const box = $("[data-tally]");
    if (!box || !cfg.formId) return;
    const q = new URLSearchParams({ alignLeft: 1, dynamicHeight: 1 });
    if (cfg.hideTitle) q.set("hideTitle", 1);
    if (cfg.transparentBackground) q.set("transparentBackground", 1);
    const id = encodeURIComponent(cfg.formId);
    // src directo: el formulario se ve aunque el script de Tally no cargue (embed.js solo ajusta la altura)
    box.innerHTML = `<iframe src="https://tally.so/embed/${id}?${q}" data-tally-src="https://tally.so/embed/${id}?${q}" title="Formulario de contacto"></iframe>
      <p class="contact__fallback">¿No ves el formulario? <a href="https://tally.so/r/${id}" target="_blank" rel="noopener">Abrilo acá</a></p>`;
    const s = document.createElement("script");
    s.src = "https://tally.so/widgets/embed.js";
    s.onload = () => window.Tally?.loadEmbeds();
    document.body.appendChild(s);
  }

  $$("[data-year]").forEach(e => (e.textContent = new Date().getFullYear()));
  [nav, desk, carousel, filters, pixelText, reveal, cursor, tally].forEach(fn => { try { fn(); } catch (err) { console.warn(fn.name, err); } });
})();
