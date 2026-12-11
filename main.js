/* Mainstreet Acres — interactions and motion
   Motion: GSAP + ScrollTrigger. Effects modeled on Skiper UI (words intro,
   text-roll nav, expand-on-hover panels, text scroll reveal) and Componentry
   (scroll-velocity marquee, magnetic buttons, animated WebGL gradient).
   Everything still shows if GSAP is missing or motion is reduced. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var hasGsap = !!(gsap && ST);
  if (!hasGsap || reduce) root.classList.remove("anim");

  /* ---------- Header ---------- */
  var chrome = document.querySelector(".chrome");
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (chrome) {
      chrome.classList.toggle("scrolled", y > 40);
      chrome.classList.toggle("hide", y > 320 && y > lastY && !document.body.classList.contains("menu-open"));
    }
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var mm = document.querySelector(".mobile-menu");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector("b").textContent = open ? "Close" : "Menu";
    if (mm) mm.setAttribute("aria-hidden", String(!open));
    if (open && hasGsap && !reduce) gsap.fromTo(".mobile-menu nav a", { yPercent: 50, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, stagger: .05, ease: "power3.out", delay: .15 });
  }
  if (toggle) {
    toggle.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); toggle.focus(); } });
    if (mm) mm.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  }

  /* ---------- Background video: pause button, respect reduced motion ---------- */
  document.querySelectorAll(".hero-bg video, .np-video video").forEach(function (v) {
    var btn = v.parentNode.querySelector(".video-toggle") || v.closest(".hero").querySelector(".video-toggle");
    var pauseIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" fill="currentColor"/><rect x="9.5" y="2" width="3.5" height="12" fill="currentColor"/></svg>';
    var playIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>';
    function sync() { if (!btn) return; btn.innerHTML = v.paused ? playIcon : pauseIcon; btn.setAttribute("aria-label", v.paused ? "Play background video" : "Pause background video"); }
    if (reduce) { v.removeAttribute("autoplay"); v.pause(); } else { var p = v.play(); if (p && p.catch) p.catch(sync); }
    v.addEventListener("play", sync); v.addEventListener("pause", sync);
    if (btn) btn.addEventListener("click", function () { if (v.paused) v.play(); else v.pause(); });
    sync();
  });

  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Safe forms (FormSubmit) ----------
     Any <form data-safe-form data-success="id">. Safety: no double sends,
     loading state, 12 s timeout, error fallback that keeps what was typed,
     honeypot, blank-only answers rejected, length limits in the HTML. */
  var isFilled = function (el) {
    if (el.type === "checkbox" || el.type === "radio") {
      if (el.type === "radio") return !!el.form.querySelector('input[name="' + el.name + '"]:checked');
      return el.checked;
    }
    return el.checkValidity() && el.value.trim() !== "";
  };

  document.querySelectorAll("form[data-safe-form]").forEach(function (form) {
    var btn = form.querySelector('button[type="submit"]');
    var label = btn.querySelector(".label") || btn;
    var original = label.textContent;
    var errorEl = form.querySelector(".form-error");
    var success = document.getElementById(form.dataset.success);
    var fallback = form.dataset.fallback || "Please try again in a moment.";
    var sending = false;

    function showSuccess() {
      form.hidden = true;
      if (success) { success.hidden = false; success.focus({ preventScroll: true }); success.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); }
    }
    function clearMark(e) { var el = e.target; if (el.classList.contains("is-invalid") && isFilled(el)) el.classList.remove("is-invalid"); if (el.type === "radio") form.querySelectorAll('input[name="' + el.name + '"]').forEach(function (r) { r.closest(".choice") && r.closest(".choice").querySelector(".cc").classList.remove("is-invalid"); }); }
    form.addEventListener("input", clearMark);
    form.addEventListener("change", clearMark);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sending) return;
      errorEl.textContent = "";
      if (typeof form.beforeSend === "function") form.beforeSend();
      var first = null;
      form.querySelectorAll("[required]").forEach(function (el) {
        var ok = isFilled(el);
        var mark = el.type === "radio" ? el.closest(".choice").querySelector(".cc") : el;
        mark.classList.toggle("is-invalid", !ok);
        if (!ok && !first) first = el;
      });
      if (first) {
        errorEl.textContent = first.type === "checkbox" ? "Please check the box to agree." : first.type === "radio" ? "Please choose an option." : "Please fill in the highlighted field.";
        first.focus();
        return;
      }
      if (form.querySelector('[name="_honey"]').value) { showSuccess(); return; } // bots: pretend, send nothing

      var payload = {};
      new FormData(form).forEach(function (raw, key) {
        if (typeof raw !== "string") return;
        var value = raw.trim();
        if (!value && key.charAt(0) !== "_") return;
        payload[key] = payload[key] ? payload[key] + ", " + value : value;
      });

      sending = true; btn.disabled = true; label.textContent = "Sending…";
      // FormSubmit can take a minute to answer. After 10 s we thank the visitor
      // and keep waiting in the background (no resend, so no duplicate emails);
      // a late failure updates the note so the request isn't silently lost.
      var slow = false, late = null;
      var slowTimer = setTimeout(function () {
        slow = true; showSuccess();
        if (success) { late = document.createElement("p"); late.className = "form-late"; success.appendChild(late);
          late.innerHTML = 'It can take a minute to reach us. If you don’t hear back within one business day, please call <a href="tel:+13052222226">305-222-2226</a>.'; }
      }, 10000);
      fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json().catch(function () { return {}; });
      }).then(function (json) {
        if (json.success === false || json.success === "false") throw new Error(json.message || "Not sent");
        clearTimeout(slowTimer);
        if (!slow) showSuccess(); else if (late) late.textContent = "Received. We’ll be in touch soon.";
      }).catch(function () {
        clearTimeout(slowTimer);
        if (slow) { if (late) late.innerHTML = 'We couldn’t confirm this reached us. Please call <a href="tel:+13052222226">305-222-2226</a> so we don’t miss it.'; return; }
        errorEl.innerHTML = "Something went wrong sending this. " + fallback;
        sending = false; btn.disabled = false; label.textContent = "Try again";
      });
    });
    form.dataset.original = original;
  });

  /* ---------- Party request: no past dates + a readable date in the email ---------- */
  var party = document.getElementById("party-form");
  if (party) {
    var partyDate = document.getElementById("pp-date");
    var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    partyDate.min = today.toISOString().slice(0, 10);
    party.beforeSend = function () {
      var v = partyDate.value;
      party.querySelector('[name="Event date"]').value = v
        ? new Date(v + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
        : "";
    };
  }

  /* ---------- Waiver: automatic date + add another child ---------- */
  var waiver = document.getElementById("waiver-form");
  if (waiver) {
    var now = new Date();
    var pretty = now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    document.getElementById("w-date").value = pretty;
    waiver.beforeSend = function () {
      var t = new Date();
      waiver.querySelector('[name="Date signed"]').value = t.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      waiver.querySelector('[name="Signed at"]').value = t.toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" }) + " (Miami time)";
    };
    var kids = document.getElementById("kids");
    var addKid = document.getElementById("add-kid");
    var MAX_KIDS = 10;
    function renumber() {
      var rows = kids.querySelectorAll(".kid-row");
      rows.forEach(function (r, i) {
        var inp = r.querySelector("input");
        inp.setAttribute("aria-label", "Child " + (i + 1) + " full name");
        var rm = r.querySelector("button");
        if (rm) rm.setAttribute("aria-label", "Remove child " + (i + 1));
      });
      addKid.hidden = rows.length >= MAX_KIDS;
    }
    addKid.addEventListener("click", function () {
      var row = document.createElement("div");
      row.className = "kid-row";
      row.innerHTML = '<input name="Children" type="text" maxlength="80" autocomplete="off" placeholder="Child\'s full name"><button type="button">×</button>';
      row.querySelector("button").addEventListener("click", function () { row.remove(); renumber(); });
      kids.appendChild(row);
      renumber();
      row.querySelector("input").focus();
    });
    renumber();
  }

  /* ---------- Events: featured + calendar from assets/events.js ---------- */
  var list = document.getElementById("event-list");
  if (list && window.MSA_EVENTS) {
    var CATS = { music: "Live music & concerts", festival: "Seasonal festivals", family: "Family experiences", special: "Special events" };
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var events = window.MSA_EVENTS.filter(function (e) { return e.recurring || new Date(e.end || e.start) >= today; })
      .sort(function (a, b) { return (a.recurring ? 1 : 0) - (b.recurring ? 1 : 0) || new Date(a.start) - new Date(b.start); });
    var esc = function (s) { var d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML; };
    var fmtDay = function (d) { return d.toLocaleDateString("en-US", { day: "numeric", timeZone: "America/New_York" }); };
    var fmtMon = function (d) { return d.toLocaleDateString("en-US", { month: "short", timeZone: "America/New_York" }); };
    var fmtTime = function (e) {
      var s = new Date(e.start), o = { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" };
      var t = s.toLocaleTimeString("en-US", o);
      if (e.end) t += " – " + new Date(e.end).toLocaleTimeString("en-US", o);
      return s.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "America/New_York" }) + " · " + t;
    };
    function ticketBtn(e) {
      if (!e.tickets) return '<a class="btn btn-ghost" href="tel:+13052222226">Call for details</a>';
      return '<a class="btn" href="' + esc(e.tickets) + '" target="_blank" rel="noopener">Get tickets <span class="arrow" aria-hidden="true">→</span></a>';
    }
    function render(cat) {
      var shown = events.filter(function (e) { return cat === "all" || e.category === cat; });
      if (!shown.length) {
        list.innerHTML = '<div class="empty"><b>Nothing on the calendar here yet</b>New events are added all the time. Follow <a href="https://www.instagram.com/mainstreetacres/" target="_blank" rel="noopener">@mainstreetacres</a> or call <a href="tel:+13052222226">305-222-2226</a>.</div>';
        return;
      }
      var html = "", month = "";
      shown.forEach(function (e) {
        if (e.recurring) {
          if (month !== "every") { html += '<h3 class="month">Every weekend</h3>'; month = "every"; }
          html += '<article class="event-row"><div class="d"><b>★</b><small>Sat · Sun</small></div><div><span class="cat">' + esc(CATS[e.category] || "") + '</span><h3>' + esc(e.title) + '</h3><p>' + esc(e.when) + ' · ' + esc(e.summary) + '</p></div><div class="act">' + (e.link ? '<a class="btn btn-ghost" href="' + esc(e.link) + '">Learn more</a>' : "") + '</div></article>';
          return;
        }
        var s = new Date(e.start);
        var m = s.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "America/New_York" });
        if (m !== month) { html += '<h3 class="month">' + esc(m) + '</h3>'; month = m; }
        html += '<article class="event-row"><div class="d"><b>' + fmtDay(s) + '</b><small>' + fmtMon(s) + '</small></div><div><span class="cat">' + esc(CATS[e.category] || "") + '</span><h3>' + esc(e.title) + '</h3><p>' + esc(fmtTime(e)) + '</p><p>' + esc(e.summary) + '</p></div><div class="act">' + ticketBtn(e) + '</div></article>';
      });
      list.innerHTML = html;
    }
    document.querySelectorAll(".filters button").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll(".filters button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        render(b.dataset.cat);
      });
    });
    render("all");

    var feat = document.getElementById("featured-event");
    var f = events.filter(function (e) { return e.featured && !e.recurring; })[0];
    if (feat) {
      if (!f) { feat.hidden = true; }
      else {
        var fs = new Date(f.start);
        var mainImg = feat.querySelector(".fe-main") || feat.querySelector("img");
        mainImg.src = f.image; mainImg.alt = f.imageAlt || "";
        var blurImg = feat.querySelector(".fe-blur");
        if (blurImg) blurImg.src = f.image;
        feat.querySelector(".d b").textContent = fmtDay(fs);
        feat.querySelector(".d small").textContent = fmtMon(fs);
        feat.querySelector(".t").textContent = fmtTime(f);
        feat.querySelector("h3").textContent = f.title;
        feat.querySelector(".fe-sum").textContent = f.summary;
        feat.querySelector(".fe-act").innerHTML = ticketBtn(f).replace("btn btn-ghost", "btn btn-tan").replace('class="btn"', 'class="btn btn-brass"');
      }
    }
  }

  /* ---------- Animated WebGL gradient (palette from data-palette) ---------- */
  var PALETTES = {
    saddle: ["0.29,0.20,0.14", "0.54,0.35,0.21", "0.77,0.60,0.36", "0.62,0.27,0.15"],
    gold: ["0.05,0.04,0.03", "0.20,0.14,0.07", "0.83,0.66,0.31", "0.45,0.06,0.07"]
  };
  document.querySelectorAll("canvas.gradient").forEach(function (canvas) {
    var gl = canvas.getContext("webgl", { antialias: false });
    if (!gl) { canvas.remove(); return; }
    var p = PALETTES[canvas.dataset.palette] || PALETTES.saddle;
    var fs = [
      "precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;",
      "vec3 c1=vec3(" + p[0] + ");vec3 c2=vec3(" + p[1] + ");vec3 c3=vec3(" + p[2] + ");vec3 c4=vec3(" + p[3] + ");",
      "float n(vec2 p){return sin(p.x)*sin(p.y);}",
      "void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=uv*vec2(r.x/r.y,1.)*1.6;",
      "float a=n(q*1.3+vec2(t*.14,t*.09))+.5*n(q*2.7-vec2(t*.1,-t*.16))+.25*n(q*5.1+t*.05);",
      "a-=.4*length(uv-m);float b=n(q.yx*1.7+vec2(-t*.1,t*.12)+a);",
      "vec3 col=mix(c1,c2,smoothstep(-.9,.9,a));col=mix(col,c3,smoothstep(.4,1.25,b)*.55);col=mix(col,c4,smoothstep(.7,1.4,-b)*.4);",
      "float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);col+=(g-.5)*.045;",
      "gl_FragColor=vec4(col,1.);}"
    ].join("");
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"), uM = gl.getUniformLocation(prog, "m");
    var mouse = [.5, .5], target = [.5, .5], visible = true, start = performance.now();
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(canvas.clientWidth * dpr * .6);
      canvas.height = Math.round(canvas.clientHeight * dpr * .6);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    function frame(now) {
      if (!visible) return;
      mouse[0] += (target[0] - mouse[0]) * .05; mouse[1] += (target[1] - mouse[1]) * .05;
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, reduce ? 4 : (now - start) / 1000);
      gl.uniform2f(uM, mouse[0], mouse[1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduce) requestAnimationFrame(frame);
    }
    size();
    window.addEventListener("resize", function () { size(); if (reduce) frame(performance.now()); });
    canvas.parentNode.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      target = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { var was = visible; visible = en[0].isIntersecting; if (visible && !was) requestAnimationFrame(frame); }).observe(canvas);
    requestAnimationFrame(frame);
  });

  /* ---------- Everything below needs GSAP ---------- */
  function endPreload() { root.classList.remove("preload"); try { sessionStorage.setItem("msa-main-intro", "1"); } catch (e) {} }
  if (!hasGsap || reduce) { endPreload(); return; }
  gsap.registerPlugin(ST);

  var bar = document.querySelector(".progress");
  if (bar) gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });

  function heroIn() {
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    var bg = document.querySelector(".hero-bg");
    if (bg) tl.fromTo(bg, { scale: 1.15 }, { scale: 1, duration: 2.2 }, 0);
    var lines = document.querySelectorAll(".hero h1 .line > span");
    if (lines.length) tl.to(lines, { y: 0, duration: 1.4, stagger: .12 }, .2);
    var bits = document.querySelectorAll(".hero [data-reveal]");
    if (bits.length) tl.fromTo(bits, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: .1 }, .55);
  }

  if (root.classList.contains("preload")) {
    var pre = document.querySelector(".preloader");
    var word = pre && pre.querySelector(".word span");
    if (!pre || !word) { endPreload(); heroIn(); }
    else {
      var ptl = gsap.timeline({ onComplete: endPreload });
      ["A little country.", "A lot of memories."].forEach(function (w) {
        ptl.call(function () { word.textContent = w; });
        ptl.fromTo(pre.querySelector(".word"), { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: "power3.out" });
        ptl.to(pre.querySelector(".word"), { yPercent: -40, opacity: 0, duration: .35, ease: "power3.in" }, "+=.35");
      });
      ptl.to(pre, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" });
      ptl.add(heroIn, "-=.6");
      setTimeout(function () { if (root.classList.contains("preload")) ptl.progress(1); }, 6000);
    }
  } else {
    heroIn();
  }

  var rest = gsap.utils.toArray("[data-reveal]").filter(function (el) { return !el.closest(".hero"); });
  gsap.set(rest, { y: 46, opacity: 0 });
  ST.batch(rest, { start: "top 88%", once: true, onEnter: function (b) { gsap.to(b, { y: 0, opacity: 1, duration: 1.1, ease: "power3.out", stagger: .1, overwrite: true }); } });

  gsap.utils.toArray("[data-clip]").forEach(function (el) {
    var img = el.querySelector(".fe-main") || el.querySelector("img") || el;
    gsap.timeline({ scrollTrigger: { trigger: el, start: "top 82%", once: true } })
      .to(el, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut" })
      .from(img, { scale: 1.3, duration: 1.8, ease: "expo.out" }, "<.1");
  });

  document.querySelectorAll(".statement").forEach(function (el) {
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) split(child);
      });
    })(el);
    gsap.to(el.querySelectorAll(".w"), { opacity: 1, stagger: .08, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: .6 } });
  });

  document.querySelectorAll(".marquee-track").forEach(function (track) {
    var x = 0, dir = -1, base = 0, // scroll-driven only: no auto-scrolling marquee (Impeccable)
    boost = 0, half = track.scrollWidth / 2;
    window.addEventListener("resize", function () { half = track.scrollWidth / 2; });
    ST.create({ trigger: track, start: "top bottom", end: "bottom top", onUpdate: function (s) { var v = s.getVelocity(); dir = v < 0 ? 1 : -1; boost = Math.min(Math.abs(v) / 120, 14); } });
    gsap.ticker.add(function () {
      boost *= .94; x += dir * (base + boost);
      if (x <= -half) x += half; if (x > 0) x -= half;
      track.style.transform = "translate3d(" + x + "px,0,0)";
    });
  });

  gsap.utils.toArray("[data-drift]").forEach(function (el) {
    gsap.fromTo(el, { xPercent: parseFloat(el.dataset.drift) }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "center 40%", scrub: .8 } });
  });

  var fw = document.querySelector(".footer-word");
  if (fw) gsap.fromTo(fw, { xPercent: 6 }, { xPercent: -6, ease: "none", scrollTrigger: { trigger: fw, start: "top bottom", end: "bottom top", scrub: true } });

  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var xTo = gsap.quickTo(el, "x", { duration: .6, ease: "power3.out" });
      var yTo = gsap.quickTo(el, "y", { duration: .6, ease: "power3.out" });
      el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .3); yTo((e.clientY - r.top - r.height / 2) * .4); });
      el.addEventListener("pointerleave", function () { xTo(0); yTo(0); });
    });
  }

  window.addEventListener("load", function () { ST.refresh(); });
})();
