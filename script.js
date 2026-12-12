(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
  else if (window.matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "light";
  $("#themeToggle").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem("theme", root.dataset.theme);
  });

  /* ---------- Mobile menu ---------- */
  const menuBtn = $("#menuBtn");
  const links = $("#links");
  menuBtn.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menuBtn.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open);
  });
  $$("[data-nav]").forEach((a) => a.addEventListener("click", () => {
    links.classList.remove("open");
    menuBtn.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", false);
  }));

  /* ---------- Typing effect ---------- */
  const words = ["Program Manager.", "Campus Lead.", "Educator.", "Software Developer.", "Problem Solver."];
  const typed = $("#typed");
  if (reduceMotion) typed.textContent = words[0];
  else {
    let w = 0, c = 0, deleting = false;
    const tick = () => {
      const word = words[w];
      typed.textContent = word.slice(0, c);
      if (!deleting && c === word.length) { deleting = true; return setTimeout(tick, 1600); }
      if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; }
      c += deleting ? -1 : 1;
      setTimeout(tick, deleting ? 45 : 85);
    };
    tick();
  }

  /* ---------- Scroll: progress, nav, to-top, active link ---------- */
  const nav = $("#nav");
  const bar = $("#progressBar");
  const toTop = $("#toTop");
  const sections = $$("main section[id]");
  const navLinks = $$("[data-nav]");
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = `${(y / max) * 100}%`;
    nav.classList.toggle("scrolled", y > 20);
    toTop.classList.toggle("show", y > 600);
    let current = "";
    sections.forEach((s) => { if (y >= s.offsetTop - innerHeight * 0.4) current = s.id; });
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => scrollTo({ top: 0 }));

  /* ---------- Reveal on scroll + counters + skill bars ---------- */
  const animateCount = (el) => {
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    const start = performance.now();
    const dur = 1400;
    const step = (t) => {
      const p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add("visible");
      $$("[data-count]", el).forEach(animateCount);
      if (el.dataset.level) $(".bar span", el).style.width = `${el.dataset.level}%`;
      io.unobserve(el);
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });

  /* ---------- Cursor glow + background particles ---------- */
  const glow = $("#glow");
  addEventListener("pointermove", (e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  });

  const canvas = $("#bg");
  const ctx = canvas.getContext("2d");
  let pts = [];
  const mouse = { x: -999, y: -999 };
  const resize = () => {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    const n = Math.min(70, Math.floor((innerWidth * innerHeight) / 22000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
    }));
  };
  addEventListener("resize", resize);
  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  resize();
  const draw = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const light = root.dataset.theme === "light";
    const rgb = light ? "79,70,229" : "148,163,255";
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
      if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
      const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 140) { p.x += (p.x - mouse.x) / dm; p.y += (p.y - mouse.y) / dm; }
      ctx.fillStyle = `rgba(${rgb},0.55)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 130) {
          ctx.strokeStyle = `rgba(${rgb},${(1 - d / 130) * 0.22})`;
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  };
  if (!reduceMotion) draw();

  /* ---------- 3D tilt on photo ---------- */
  const card = $("#photoCard");
  const hero = $(".hero-photo");
  if (!reduceMotion) {
    hero.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
    });
    hero.addEventListener("pointerleave", () => { card.style.transform = ""; });
  }

  /* ---------- Skill card spotlight + filter ---------- */
  $$(".skill").forEach((s) => s.addEventListener("pointermove", (e) => {
    const r = s.getBoundingClientRect();
    s.style.setProperty("--mx", `${e.clientX - r.left}px`);
    s.style.setProperty("--my", `${e.clientY - r.top}px`);
  }));
  $$(".chip").forEach((chip) => chip.addEventListener("click", () => {
    $$(".chip").forEach((c) => c.classList.toggle("active", c === chip));
    const f = chip.dataset.filter;
    $$(".skill").forEach((s) => {
      const show = f === "all" || s.dataset.cat.split(" ").includes(f);
      s.classList.toggle("hidden", !show);
      if (show) { s.classList.add("visible"); $(".bar span", s).style.width = `${s.dataset.level}%`; }
    });
  }));

  /* ---------- Experience tabs + journey ---------- */
  const tabs = $$(".exp-tab");
  const panels = $$(".exp-panel");
  const indicator = $("#expIndicator");
  const jps = $$(".jp");
  const fill = $("#journeyFill");
  const order = ["3", "2", "1", "0"]; // chronological
  const showJob = (id) => {
    tabs.forEach((t) => {
      const on = t.dataset.job === id;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", on);
      if (on) {
        indicator.style.height = `${t.offsetHeight}px`;
        indicator.style.transform = `translateY(${t.offsetTop}px)`;
      }
    });
    panels.forEach((p) => p.classList.toggle("active", p.dataset.panel === id));
    const idx = order.indexOf(id);
    jps.forEach((j) => {
      j.classList.toggle("on", order.indexOf(j.dataset.job) <= idx);
      j.classList.toggle("current", j.dataset.job === id);
    });
    fill.style.width = jps[idx].style.getPropertyValue("--x");
  };
  tabs.forEach((t) => t.addEventListener("click", () => showJob(t.dataset.job)));
  jps.forEach((j) => j.addEventListener("click", () => showJob(j.dataset.job)));
  $(".exp-tabs").addEventListener("keydown", (e) => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const i = tabs.findIndex((t) => t.classList.contains("active"));
    const n = tabs[(i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    n.focus(); showJob(n.dataset.job);
  });
  showJob("0");
  addEventListener("resize", () => showJob($(".exp-tab.active").dataset.job));

  /* ---------- Flip cards (tap on touch) ---------- */
  $$(".flip").forEach((f) => {
    f.addEventListener("click", () => f.classList.toggle("flipped"));
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f.classList.toggle("flipped"); } });
  });

  /* ---------- Copy to clipboard ---------- */
  const toast = $("#toast");
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      showToast(`Copied ${b.dataset.copy} ✓`);
    } catch {
      showToast(b.dataset.copy);
    }
  }));

  $("#year").textContent = new Date().getFullYear();
})();
