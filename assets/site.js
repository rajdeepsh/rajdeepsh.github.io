(function () {
  var THEMES = [
    ["nus", "nus", "#FFFFFF", "#EF7C00"],
    ["nus-dark", "nus dark", "#0E1A2B", "#FFB26B"],
    ["slate", "slate", "#1F1E1D", "#D97757"],
    ["oat", "oat", "#EDE6DA", "#B4532F"],
    ["catppuccin-mocha", "catppuccin mocha", "#1e1e2e", "#cba6f7"],
    ["catppuccin-latte", "catppuccin latte", "#eff1f5", "#8839ef"],
    ["tokyo-night", "tokyo night", "#1a1b26", "#7aa2f7"],
    ["gruvbox", "gruvbox", "#282828", "#fe8019"],
    ["nord", "nord", "#2e3440", "#88c0d0"],
    ["rose-pine", "rosé pine", "#191724", "#ebbcba"],
    ["dracula", "dracula", "#282a36", "#bd93f9"],
    ["solarized-light", "solarized light", "#fdf6e3", "#b5400f"]
  ];
  var root = document.documentElement;
  var btn = document.getElementById("theme-btn");
  var menu = document.getElementById("theme-menu");

  function indexOf(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i][0] === id) return i;
    return 0;
  }

  function apply(id) {
    var i = indexOf(id);
    root.setAttribute("data-theme", THEMES[i][0]);
    try { localStorage.setItem("theme", THEMES[i][0]); } catch (e) {}
    if (btn) btn.firstChild.textContent = "theme: " + THEMES[i][1] + " ▾";
    if (menu) {
      var items = menu.querySelectorAll(".b");
      for (var j = 0; j < items.length; j++) {
        items[j].classList.toggle("on", j === i);
        items[j].setAttribute("aria-checked", j === i ? "true" : "false");
      }
    }
  }

  function setOpen(open) {
    if (!menu || !btn) return;
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (menu && btn) {
    THEMES.forEach(function (t) {
      var item = document.createElement("button");
      item.type = "button";
      item.className = "b";
      item.setAttribute("role", "menuitemradio");
      var sw = document.createElement("span");
      sw.className = "sw";
      sw.style.background = t[2];
      sw.style.outline = "1px solid " + t[3];
      item.appendChild(sw);
      item.appendChild(document.createTextNode(t[1]));
      item.addEventListener("click", function () { apply(t[0]); setOpen(false); btn.focus(); });
      menu.appendChild(item);
    });
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!menu.classList.contains("open"));
    });
    document.addEventListener("click", function (e) {
      if (!menu.contains(e.target)) setOpen(false);
    });
  }

  apply(root.getAttribute("data-theme") || "nus");

  // Animation switch, off unless the visitor turns it on. It controls the typed page titles, the typed
  // student quotes and the pixel background; each of those registers what to do when it changes.
  var animBtn = document.getElementById("anim-btn");
  var motion = false, motionHooks = [];
  try { motion = localStorage.getItem("animation") === "on"; } catch (e) {}
  function labelMotion() { if (animBtn) animBtn.textContent = "animation: " + (motion ? "on" : "off"); }
  labelMotion();
  function toggleMotion() {
    motion = !motion;
    try { localStorage.setItem("animation", motion ? "on" : "off"); } catch (e) {}
    labelMotion();
    motionHooks.forEach(function (fn) { fn(); });
  }
  if (animBtn) animBtn.addEventListener("click", toggleMotion);

  // The top bar stays at the top; once the page scrolls it gets a backing so it stays readable.
  var bar = document.querySelector(".topbar");
  var menuBtn = document.getElementById("menu-btn");
  var siteMenu = document.getElementById("site-menu");
  if (bar) {
    var onScroll = function () { bar.classList.toggle("scrolled", window.scrollY > 4); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // On phones the pages and tools sit behind a menu button.
  function setMenu(open) {
    if (!bar || !menuBtn) return;
    bar.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open) setOpen(false);
  }
  if (bar && menuBtn && siteMenu) {
    menuBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setMenu(!bar.classList.contains("menu-open"));
    });
    document.addEventListener("click", function (e) {
      if (bar.classList.contains("menu-open") && !siteMenu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
    var wide = window.matchMedia("(min-width: 761px)");
    var onWide = function () { if (wide.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener("change", onWide); else if (wide.addListener) wide.addListener(onWide);
  }


  // Email link is assembled here so the full address never appears in the page source.
  var mails = document.querySelectorAll(".js-email");
  for (var m = 0; m < mails.length; m++) {
    var el = mails[m];
    el.href = "mailto:" + el.getAttribute("data-u") + "@" + el.getAttribute("data-d") + "." + el.getAttribute("data-t");
  }

  // Page titles (the name on the overview, "Teaching." and "Research.") are typed out letter by letter,
  // followed by a blinking cursor. With animation off they are left as plain text.
  var typedEls = document.querySelectorAll(".typed");
  for (var te = 0; te < typedEls.length; te++) (function (nm) {
    var plain = nm.innerHTML, timer = null;
    var stop = function () {
      clearTimeout(timer);
      nm.innerHTML = plain;
      nm.removeAttribute("aria-label");
    };
    var start = function () {
      nm.setAttribute("aria-label", nm.textContent);
      var chars = [];
      (function split(el) {
        Array.prototype.slice.call(el.childNodes).forEach(function (node) {
          if (node.nodeType === 3) {
            var frag = document.createDocumentFragment();
            node.textContent.split("").forEach(function (ch) {
              var sp = document.createElement("span");
              sp.textContent = ch;
              sp.setAttribute("aria-hidden", "true");
              frag.appendChild(sp);
              chars.push(sp);
            });
            el.replaceChild(frag, node);
          } else if (node.nodeType === 1) {
            split(node);
          }
        });
      })(nm);
      var cursor = document.createElement("span");
      cursor.className = "cursor typing";
      cursor.setAttribute("aria-hidden", "true");
      chars.forEach(function (c) { c.classList.add("ch-hide"); });
      nm.insertBefore(cursor, nm.firstChild);
      var k = 0;
      var typeNext = function () {
        if (k >= chars.length) { cursor.classList.remove("typing"); return; }
        var c = chars[k++];
        c.classList.remove("ch-hide");
        // Put the cursor right after the letter just typed (inside the dot's span for the final ".").
        c.parentNode.insertBefore(cursor, c.nextSibling);
        if (k === chars.length) nm.appendChild(cursor);
        timer = setTimeout(typeNext, 90 + Math.random() * 90);
      };
      timer = setTimeout(typeNext, 450);
    };
    if (motion) start();
    motionHooks.push(function () { if (motion) start(); else stop(); });
  })(typedEls[te]);


  // Student quotes in the teaching card are typed out one at a time with a cursor, then held:
  // 3 seconds for short quotes, 5 for long ones (over 100 characters). Hovering or focusing pauses
  // the cycle; the arrows and dots jump to a quote and hold it for at least 12 seconds.
  // With animation off, quotes appear whole with no cursor and still take turns, each staying for as long
  // as it would have with the typing. If the visitor's device asks for reduced motion, they then only
  // change when the arrows or dots are used.
  var rot = document.querySelector(".quotes-rot");
  if (rot) {
    var figs = rot.querySelectorAll(".quote"), qdots = rot.querySelectorAll(".qdot");
    var still2 = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Split each quote into letter spans; a hidden full copy keeps it readable for screen readers.
    var data = Array.prototype.map.call(figs, function (fig) {
      var bq = fig.querySelector("blockquote"), text = bq.textContent;
      bq.textContent = "";
      var sr = document.createElement("span");
      sr.className = "sr-only"; sr.textContent = text;
      var vis = document.createElement("span");
      vis.setAttribute("aria-hidden", "true");
      bq.appendChild(sr); bq.appendChild(vis);
      var chars = text.split("").map(function (ch) {
        var sp = document.createElement("span");
        sp.textContent = ch; vis.appendChild(sp);
        return sp;
      });
      return { vis: vis, chars: chars, cap: fig.querySelector("figcaption"), len: text.length };
    });
    var qcur = document.createElement("span");
    qcur.className = "qcursor";
    qcur.setAttribute("aria-hidden", "true");
    var qi = 0, paused = false, timer = null, lastManual = 0;
    var qbar = rot.querySelector(".qdots");
    if (qbar) qbar.style.setProperty("--qn", qdots.length);
    var hold = function (i) { return data[i].len > 100 ? 5000 : 3000; };

    var type = function (n) {
      clearTimeout(timer);
      qi = (n + figs.length) % figs.length;
      for (var q = 0; q < figs.length; q++) {
        figs[q].classList.toggle("on", q === qi);
        qdots[q].classList.toggle("on", q === qi);
        qdots[q].setAttribute("aria-current", q === qi ? "true" : "false");
      }
      // The orange marker slides to the current segment (see .qdots::after).
      if (qbar) qbar.style.setProperty("--qi", qi);
      var d = data[qi];
      if (!motion) {
        d.chars.forEach(function (c) { c.classList.remove("ch-hide"); });
        if (qcur.parentNode) qcur.parentNode.removeChild(qcur);
        d.cap.classList.remove("cap-hide");
        if (!still2) timer = setTimeout(advance, d.len * 29 + hold(qi));
        return;
      }
      d.chars.forEach(function (c) { c.classList.add("ch-hide"); });
      d.cap.classList.add("cap-hide");
      qcur.classList.add("typing");
      d.vis.insertBefore(qcur, d.vis.firstChild);
      var k = 0;
      var step = function () {
        if (k >= d.chars.length) {
          qcur.classList.remove("typing");
          d.cap.classList.remove("cap-hide");
          timer = setTimeout(advance, hold(qi));
          return;
        }
        var c = d.chars[k++];
        c.classList.remove("ch-hide");
        d.vis.insertBefore(qcur, c.nextSibling);
        timer = setTimeout(step, 18 + Math.random() * 22);
      };
      step();
    };
    var advance = function () {
      if (paused || document.hidden || Date.now() - lastManual < 12000) { timer = setTimeout(advance, 400); return; }
      type(qi + 1);
    };
    var pick = function (n) { lastManual = Date.now(); type(n); };

    for (var d2 = 0; d2 < qdots.length; d2++) {
      (function (n) { qdots[n].addEventListener("click", function () { pick(n); }); })(d2);
    }
    var arrows = rot.querySelectorAll(".qarrow");
    for (var r = 0; r < arrows.length; r++) {
      (function (btn) {
        btn.addEventListener("click", function () { pick(qi + Number(btn.getAttribute("data-step"))); });
      })(arrows[r]);
    }
    rot.addEventListener("mouseenter", function () { paused = true; });
    rot.addEventListener("mouseleave", function () { paused = false; });
    rot.addEventListener("focusin", function () { paused = true; });
    rot.addEventListener("focusout", function () { paused = false; });
    type(0);
    motionHooks.push(function () { type(qi); });
  }

  // Videos show a thumbnail until pressed, then swap in a privacy-enhanced YouTube player.
  // Without JavaScript the thumbnail is a plain link to the video on YouTube.
  // Phones and tablets only let a video start with sound from a tap inside YouTube's own player,
  // so there the player is shown from the start (loaded once it nears the screen) and one tap plays it.
  var touch = window.matchMedia && matchMedia("(pointer: coarse)").matches;
  var ytFrame = function (src, title) {
    var f = document.createElement("iframe");
    f.src = src;
    f.title = title;
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    if (touch) f.loading = "lazy";
    return f;
  };
  var vids = document.querySelectorAll(".video[data-yt]");
  for (var v = 0; v < vids.length; v++) {
    (function (box) {
      var poster = box.querySelector(".video-poster");
      var load = function (autoplay) {
        var f = ytFrame("https://www.youtube-nocookie.com/embed/" + box.getAttribute("data-yt") + "?rel=0" + (autoplay ? "&autoplay=1" : ""),
          poster.getAttribute("aria-label").replace(/^Play the /, ""));
        box.replaceChildren(f);
        return f;
      };
      if (touch) { load(false); return; }
      poster.addEventListener("click", function (e) { e.preventDefault(); load(true).focus(); });
    })(vids[v]);
  }

  // Recordings: one player for every video. A track plays in it, the player's own next button
  // continues down the list, and the list highlights whichever video is playing.
  var player = document.querySelector(".player");
  if (player) {
    var box = player.querySelector(".video");
    var list = player.querySelector(".tracks");
    var trks = player.querySelectorAll(".trk[data-yt]");
    var ids = Array.prototype.map.call(trks, function (t) { return t.getAttribute("data-yt"); });
    var frame = null, ready = false;
    var mark = function (id) {
      for (var k = 0; k < trks.length; k++) {
        if (ids[k] === id) trks[k].setAttribute("aria-current", "true");
        else trks[k].removeAttribute("aria-current");
      }
      // Keep the highlighted track in view inside the list, without scrolling the page.
      var cur = list.querySelector(".trk[aria-current]");
      if (cur) {
        var top = cur.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
        if (top < list.scrollTop || top + cur.offsetHeight > list.scrollTop + list.clientHeight) {
          list.scrollTop = top - (list.clientHeight - cur.offsetHeight) / 2;
        }
      }
    };
    var send = function (msg) {
      msg.id = "rec"; msg.channel = "widget";
      frame.contentWindow.postMessage(JSON.stringify(msg), "*");
    };
    var playAt = function (i, autoplay) {
      ready = false;
      frame = ytFrame("https://www.youtube-nocookie.com/embed/" + ids[i] + "?rel=0&enablejsapi=1" + (autoplay ? "&autoplay=1" : "") +
        "&origin=" + encodeURIComponent(location.origin) + "&playlist=" + ids.slice(i).join(","), "CS4218 recordings");
      frame.addEventListener("load", function () {
        // Ask the player to report what it is playing.
        ready = true;
        send({ event: "listening" });
      });
      box.replaceChildren(frame);
      if (autoplay) mark(ids[i]);
    };
    window.addEventListener("message", function (e) {
      if (!frame || e.source !== frame.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
      var d;
      try { d = JSON.parse(e.data); } catch (err) { return; }
      var id = d && d.info && d.info.videoData && d.info.videoData.video_id;
      if (id && ids.indexOf(id) !== -1) mark(id);
    });
    if (touch) {
      playAt(0, false);
    } else {
      box.querySelector(".video-poster").addEventListener("click", function (e) { e.preventDefault(); playAt(0, true); frame.focus(); });
    }
    for (var q = 0; q < trks.length; q++) {
      (function (i) {
        trks[i].addEventListener("click", function (e) {
          e.preventDefault();
          // On phones, switch the video inside the player that is already there, so it does not reset
          // and need another tap; it plays at once if the viewer has already played something in it.
          if (touch && ready) { send({ event: "command", func: "loadPlaylist", args: [ids, i, 0] }); mark(ids[i]); }
          else playAt(i, !touch);
        });
      })(q);
    }
  }

  // Links to other websites open in a new tab; links within the site stay in the current tab.
  var links = document.querySelectorAll("a[href]");
  for (var n = 0; n < links.length; n++) {
    var a = links[n];
    if (/^https?:$/.test(a.protocol) && a.host !== location.host) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
  }

  // Keyboard shortcuts: 1-4 switch page, t cycles theme, a switches animation, Esc closes the theme menu, then the phone menu.
  var PAGES = { "1": "index.html", "2": "teaching.html", "3": "research.html", "4": "background.html" };
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (menu && menu.classList.contains("open")) { setOpen(false); if (btn) btn.focus(); }
      else if (bar && bar.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (PAGES[e.key]) { window.location.href = PAGES[e.key]; return; }
    if (e.key === "t" || e.key === "T") {
      var next = (indexOf(root.getAttribute("data-theme")) + 1) % THEMES.length;
      apply(THEMES[next][0]);
    }
    if ((e.key === "a" || e.key === "A") && !e.repeat) toggleMotion();
  });

  // Pixel field background: twinkling pixels that drift, part around the mouse and ripple out from clicks.
  // Ported from the tinyllm page; the colour follows the current theme's accent.
  // With animation off, one still frame is drawn and nothing reacts to the mouse or clicks.
  (function () {
    var cv = document.createElement("canvas");
    cv.className = "pixel-field";
    cv.setAttribute("aria-hidden", "true");
    document.body.prepend(cv);
    var ctx = cv.getContext("2d");
    var LEVELS = [];
    function recolor() {
      var hex = (getComputedStyle(root).getPropertyValue("--px").trim() || getComputedStyle(root).getPropertyValue("--a2").trim() || getComputedStyle(root).getPropertyValue("--a1").trim() || "#EF7C00").replace("#", "");
      if (hex.length === 3) hex = hex.replace(/./g, "$&$&");
      var rgb = hex.match(/../g).map(function (h) { return parseInt(h, 16); }).join(",");
      LEVELS = [0.06, 0.13, 0.24, 0.45, 0.8].map(function (a) { return "rgba(" + rgb + "," + a + ")"; });
    }
    recolor();
    new MutationObserver(function () { recolor(); if (!motion) draw(lastDraw); })
      .observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    var CELL = 12, SQ = 9, HOVER_R = 110, COLUMN = 1040;
    var cols = 0, rows = 0, W = 0, H = 0, seed = [], mask = [];
    var mouse = null, sm = { x: 0, y: 0, h: 0 }, ripples = [], lastDraw = 0, running = false;

    function resize() {
      var dpr = window.devicePixelRatio || 1;
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var oldSeed = seed, oldCols = cols, oldRows = rows;
      cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL);
      // Denser in the side margins, sparse behind the content column.
      var half = Math.min(COLUMN, W - 40) / 2;
      seed = []; mask = [];
      for (var c = 0; c < cols; c++) {
        var out = (Math.abs(c * CELL + CELL / 2 - W / 2) - half + 80) / (W / 2 - half + 80);
        // On phones the margins are tiny, so keep the field faint there.
        mask[c] = (0.15 + 0.85 * Math.pow(Math.min(1, Math.max(0, out)), 0.8)) * (W < 700 ? 0.4 : 1);
      }
      // Keep the pixels already on screen, so a still field doesn't reshuffle when a phone's address bar hides.
      for (var r = 0; r < rows; r++) for (var k = 0; k < cols; k++) {
        seed[r * cols + k] = r < oldRows && k < oldCols ? oldSeed[r * oldCols + k] : Math.random();
      }
      if (!motion) draw(lastDraw);
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      var buckets = [[], [], [], [], []];
      // A few random pixels change every frame so the field keeps twinkling.
      if (motion) for (var k = 0; k < cols * rows * 0.004; k++) seed[(Math.random() * cols * rows) | 0] = Math.random();
      for (var r = 0; r < rows; r++) {
        var y = r * CELL + CELL / 2;
        for (var c = 0; c < cols; c++) {
          var x = c * CELL + CELL / 2, i = r * cols + c;
          var wave = 0.5 + 0.25 * Math.sin(c * 0.11 + t * 0.0006) * Math.sin(r * 0.09 - t * 0.0004)
            + 0.25 * Math.sin((c + r) * 0.05 + t * 0.0009);
          var v = mask[c] * wave * 1.3 - seed[i] * 0.55;
          var px = c * CELL, py = r * CELL;
          if (sm.h > 0.01) {
            // Pixels near the cursor slide outwards, as if pushed aside.
            var dx = x - sm.x, dy = y - sm.y, d = Math.hypot(dx, dy);
            if (d < HOVER_R && d > 0.001) {
              var f = (1 - d / HOVER_R) * sm.h, push = f * f * 26;
              px = Math.round(px + dx / d * push); py = Math.round(py + dy / d * push);
            }
          }
          for (var j = 0; j < ripples.length; j++) {
            var rp = ripples[j], dr = Math.abs(Math.hypot(x - rp.x, y - rp.y) - rp.r);
            if (dr < 26) v += (1 - dr / 26) * rp.a * (0.6 + Math.random() * 0.6);
          }
          if (v <= 0.08) continue;
          buckets[Math.min(4, (v * 4.5) | 0)].push(px, py);
        }
      }
      for (var b = 0; b < 5; b++) {
        var list = buckets[b]; if (!list.length) continue;
        ctx.fillStyle = LEVELS[b]; ctx.beginPath();
        for (var q = 0; q < list.length; q += 2) ctx.rect(list[q], list[q + 1], SQ, SQ);
        ctx.fill();
      }
    }

    function loop(t) {
      if (!motion) { running = false; return; }
      requestAnimationFrame(loop);
      if (t - lastDraw < 33) return; // about 30 frames a second is plenty
      var dt = t - lastDraw; lastDraw = t;
      // Ease towards the mouse so the parting follows it smoothly.
      if (mouse) { if (sm.h < 0.01) { sm.x = mouse.x; sm.y = mouse.y; } sm.x += (mouse.x - sm.x) * 0.3; sm.y += (mouse.y - sm.y) * 0.3; }
      sm.h += ((mouse ? 1 : 0) - sm.h) * 0.25;
      if (Math.abs((mouse ? 1 : 0) - sm.h) < 0.02) sm.h = mouse ? 1 : 0;
      if (mouse && Math.hypot(mouse.x - sm.x, mouse.y - sm.y) < 0.5) { sm.x = mouse.x; sm.y = mouse.y; }
      for (var j = ripples.length - 1; j >= 0; j--) {
        var rp = ripples[j]; rp.r += dt * 0.6; rp.a -= dt / 1400;
        if (rp.a <= 0) ripples.splice(j, 1);
      }
      draw(t);
    }

    resize(); addEventListener("resize", resize);
    addEventListener("pointermove", function (e) { if (motion && e.pointerType === "mouse") mouse = { x: e.clientX, y: e.clientY }; });
    document.addEventListener("mouseleave", function () { mouse = null; });
    addEventListener("pointerdown", function (e) { if (motion) ripples.push({ x: e.clientX, y: e.clientY, r: 0, a: 1 }); });
    var run = function () { if (motion && !running) { running = true; requestAnimationFrame(loop); } };
    run();
    motionHooks.push(function () {
      if (motion) { run(); return; }
      mouse = null; sm.h = 0; ripples = [];
      draw(lastDraw);
    });
  })();
})();
