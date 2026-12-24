/* =====================================================================
   Navin & Joy — Holy Matrimony Interactions
   Gatefold seal burst, 3D tilt, antique gold foil scratch card,
   digit-pop countdown, blessing wishes + WhatsApp sharing, .ics export,
   active nav highlighting, sunlit dust motes, and smooth fallbacks.
   ===================================================================== */

(() => {
  'use strict';

  const WEDDING_ISO = '2027-01-24T10:30:00+05:30';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supportsViewTimeline = window.CSS?.supports?.('(animation-timeline: view()) and (animation-range: entry)');
  const supportsScrollTimeline = window.CSS?.supports?.('animation-timeline: scroll()');
  const supportsFineHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  const body = document.body;
  const cover = document.getElementById('cover');
  const openBtn = document.getElementById('open-btn');
  const replayBtn = document.getElementById('replay-cover-btn');
  const header = document.getElementById('site-header');
  const toastEl = document.getElementById('toast');
  const burstCanvas = document.getElementById('burst-canvas');
  const bCtx = burstCanvas?.getContext('2d') || null;

  /* -------------------------------------------------------------------
     TOAST FEEDBACK
     ------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3000);
  }

  /* -------------------------------------------------------------------
     SHARED CELEBRATION GOLD SPARK BURST (seal open, wishes, reveal)
     ------------------------------------------------------------------- */
  let burstParticles = [];
  let burstRaf = null;

  function sizeBurstCanvas() {
    if (!burstCanvas || !bCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    burstCanvas.width = Math.round(window.innerWidth * dpr);
    burstCanvas.height = Math.round(window.innerHeight * dpr);
    bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function triggerGoldBurst(originX, originY, count = 48) {
    if (!burstCanvas || !bCtx || prefersReducedMotion.matches) return;
    sizeBurstCanvas();
    const palette = ['#d7be83', '#f5e8c8', '#b4904f', '#ffffff', '#8f6e34', '#7d8568'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.2 + Math.random() * 6.4;
      burstParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.0,
        size: 1.8 + Math.random() * 3.8,
        alpha: 1,
        decay: 0.014 + Math.random() * 0.016,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
    if (!burstRaf) {
      const step = () => {
        bCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        burstParticles = burstParticles.filter((p) => p.alpha > 0.02);
        for (const p of burstParticles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.11;
          p.vx *= 0.985;
          p.alpha -= p.decay;
          bCtx.globalAlpha = Math.max(0, p.alpha);
          bCtx.fillStyle = p.color;
          bCtx.beginPath();
          bCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          bCtx.fill();
        }
        bCtx.globalAlpha = 1;
        if (burstParticles.length > 0) {
          burstRaf = requestAnimationFrame(step);
        } else {
          burstRaf = null;
          bCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        }
      };
      burstRaf = requestAnimationFrame(step);
    }
  }

  /* -------------------------------------------------------------------
     4-ACT 3D ENVELOPE OPEN / REPLAY CHOREOGRAPHY
     Act 1: Wax seal ripples, sparks & breaks away
     Act 2: Hinged triangular flap flips open in true 3D
     Act 3: Printed NJ card slides up out of the envelope pocket
     Act 4: Card blooms seamlessly into the full wedding invitation
     ------------------------------------------------------------------- */
  let coverBusy = false;
  let coverTimers = [];

  function clearCoverTimers() {
    coverTimers.forEach((id) => clearTimeout(id));
    coverTimers = [];
  }

  function openInvitation() {
    if (!cover || cover.hidden || coverBusy) return;
    coverBusy = true;
    clearCoverTimers();

    if (prefersReducedMotion.matches) {
      cover.classList.add('is-exiting');
      body.classList.remove('cover-active');
      body.classList.add('is-open');
      coverTimers.push(setTimeout(() => {
        cover.hidden = true;
        cover.classList.remove('is-exiting');
        coverBusy = false;
        initScratchFoil();
      }, 280));
      return;
    }

    const rect = openBtn?.getBoundingClientRect();
    if (rect) {
      triggerGoldBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 60);
    }

    // Act 1: break seal & flip flap open in 3D
    cover.classList.add('is-unsealing');

    // Act 2: pull printed NJ card up out of envelope pocket
    coverTimers.push(setTimeout(() => {
      cover.classList.add('is-card-rising');
    }, 520));

    // Act 3: reveal live hero underneath while card blooms & dissolves
    coverTimers.push(setTimeout(() => {
      body.classList.remove('cover-active');
      body.classList.add('is-open');
      window.scrollTo({ top: 0, behavior: 'auto' });
      cover.classList.add('is-exiting');
      sweepVisible();
      updateHeroSunlight();
    }, 1520));

    // Act 4: clean hide & initialize scratch foil
    coverTimers.push(setTimeout(() => {
      cover.hidden = true;
      cover.classList.remove('is-unsealing', 'is-card-rising', 'is-exiting');
      coverBusy = false;
      initScratchFoil();
    }, 2250));
  }

  function replayCover() {
    if (!cover) return;
    clearCoverTimers();
    coverBusy = false;
    cover.hidden = false;
    cover.classList.remove('is-unsealing', 'is-card-rising', 'is-exiting');
    body.classList.add('cover-active');
    body.classList.remove('is-open');
    window.scrollTo({ top: 0, behavior: 'auto' });
    openBtn?.focus();
  }

  openBtn?.addEventListener('click', openInvitation);
  replayBtn?.addEventListener('click', replayCover);

  /* -------------------------------------------------------------------
     SUBTLE 3D TILT ON POINTER-CAPABLE DESKTOP DEVICES
     ------------------------------------------------------------------- */
  if (supportsFineHover.matches && !prefersReducedMotion.matches) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      let raf = null;
      card.addEventListener('pointermove', (e) => {
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          const rx = (-py * 5.5).toFixed(2);
          const ry = (px * 6.5).toFixed(2);
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
        });
      });
      card.addEventListener('pointerleave', () => {
        if (raf) cancelAnimationFrame(raf);
        card.style.transform = '';
      });
    });
  }

  /* -------------------------------------------------------------------
     STICKY HEADER, SCROLL PROGRESS, TIMELINE & HERO SUNLIGHT GLOW
     ------------------------------------------------------------------- */
  const timeline = document.getElementById('wedding-timeline');
  const churchStage = document.getElementById('church-stage');
  let glowRaf = null;

  function updateHeroSunlight() {
    if (!churchStage || prefersReducedMotion.matches) return;
    const r = churchStage.getBoundingClientRect();
    const vh = window.innerHeight;
    // Glow swells warmly from 0.22 (at hero arrival) up to 1.0 (as you scroll past the church)
    const raw = (vh * 0.88 - r.top) / Math.max(1, r.height * 0.95);
    const glow = Math.min(1, Math.max(0.18, raw));
    churchStage.style.setProperty('--hero-glow', glow.toFixed(3));
  }

  /* Interactive 3D multi-depth parallax on hero church, angels, doves & sun */
  if (churchStage && !prefersReducedMotion.matches) {
    const heroSec = document.getElementById('hero') || churchStage;
    let sceneRaf = null;
    const setSceneTilt = (nx, ny) => {
      if (sceneRaf) cancelAnimationFrame(sceneRaf);
      sceneRaf = requestAnimationFrame(() => {
        // nx, ny in [-0.5, 0.5]
        churchStage.style.setProperty('--scene-rx', `${(-ny * 6.5).toFixed(2)}deg`);
        churchStage.style.setProperty('--scene-ry', `${(nx * 8).toFixed(2)}deg`);
        churchStage.style.setProperty('--scene-px', `${(nx * 18).toFixed(1)}px`);
        churchStage.style.setProperty('--scene-py', `${(ny * 14).toFixed(1)}px`);
      });
    };
    if (supportsFineHover.matches) {
      heroSec.addEventListener('pointermove', (e) => {
        const r = heroSec.getBoundingClientRect();
        const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
        const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
        setSceneTilt(nx, ny);
      });
      heroSec.addEventListener('pointerleave', () => setSceneTilt(0, 0));
    } else {
      // Touch drag gently tilts the 3D scene on phones & tablets without blocking scroll
      churchStage.addEventListener('touchmove', (e) => {
        const t = e.touches[0];
        if (!t) return;
        const r = churchStage.getBoundingClientRect();
        const nx = Math.max(-0.5, Math.min(0.5, (t.clientX - r.left) / r.width - 0.5));
        const ny = Math.max(-0.5, Math.min(0.5, (t.clientY - r.top) / r.height - 0.5));
        setSceneTilt(nx, ny);
      }, { passive: true });
      churchStage.addEventListener('touchend', () => setSceneTilt(0, 0), { passive: true });
    }
  }

  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 24);
    if (!supportsScrollTimeline) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      document.documentElement.style.setProperty('--scroll-progress', String(Math.min(1, y / maxScroll)));
    }
    if (!supportsViewTimeline && timeline && !prefersReducedMotion.matches) {
      const r = timeline.getBoundingClientRect();
      const vh = window.innerHeight;
      const pct = Math.min(1, Math.max(0, (vh * 0.72 - r.top) / Math.max(1, r.height * 0.85)));
      timeline.style.setProperty('--timeline-progress', String(pct));
    }
    if (glowRaf) cancelAnimationFrame(glowRaf);
    glowRaf = requestAnimationFrame(updateHeroSunlight);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -------------------------------------------------------------------
     ACTIVE NAV SECTION HIGHLIGHTING
     ------------------------------------------------------------------- */
  const navLinks = [...document.querySelectorAll('.site-nav a[data-nav]')];
  const sectionMap = new Map();
  navLinks.forEach((a) => {
    const id = a.getAttribute('href')?.slice(1);
    const sec = id ? document.getElementById(id) : null;
    if (sec) sectionMap.set(sec, a);
  });

  if (sectionMap.size > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            navLinks.forEach((l) => l.removeAttribute('aria-current'));
            const active = sectionMap.get(entry.target);
            if (active) active.setAttribute('aria-current', 'true');
          }
        }
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );
    sectionMap.forEach((_, sec) => navObserver.observe(sec));
  }

  /* -------------------------------------------------------------------
     ROCK-SOLID SCROLL REVEALS (Works reliably on iOS Safari & WebView)
     Never traps elements at opacity: 0 inside nav jumps or cover opens.
     ------------------------------------------------------------------- */
  const revealTargets = [...document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-bloom, .reveal-clip')];
  if (!prefersReducedMotion.matches && revealTargets.length > 0) {
    revealTargets.forEach((el) => {
      el.classList.add('reveal-fallback');
      if (el.classList.contains('reveal-left')) el.classList.add('is-left');
      if (el.classList.contains('reveal-right')) el.classList.add('is-right');
      if (el.classList.contains('reveal-bloom')) el.classList.add('is-bloom');
      if (el.classList.contains('reveal-clip')) el.classList.add('is-clip');
    });

    const revealInView = (el) => {
      el.classList.add('is-visible');
      io.unobserve(el);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.95) {
            revealInView(entry.target);
          }
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px 40px 0px' }
    );
    revealTargets.forEach((el) => io.observe(el));

    // Safety sweep: ensure anything already above/in viewport after hash-jump is visible
    var sweepVisible = () => {
      const limit = window.innerHeight * 1.08;
      for (const el of revealTargets) {
        if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top < limit) {
          revealInView(el);
        }
      }
    };
    window.addEventListener('scroll', sweepVisible, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(sweepVisible, 80));
    setTimeout(sweepVisible, 250);
  } else {
    var sweepVisible = () => {};
  }

  /* -------------------------------------------------------------------
     ANTIQUE GOLD FOIL SCRATCH CARD + SPARKLE BURST
     ------------------------------------------------------------------- */
  const scratchCard = document.getElementById('scratch-card');
  const scratchCanvas = document.getElementById('scratch-canvas');
  const sparkleCanvas = document.getElementById('sparkle-canvas');
  const revealBtn = document.getElementById('reveal-btn');
  const resetFoilBtn = document.getElementById('reset-foil-btn');

  let scratchCtx = null;
  let scratching = false;
  let foilRevealed = false;
  let foilInitialized = false;

  function initScratchFoil() {
    if (!scratchCanvas || foilRevealed) return;
    const rect = scratchCanvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    foilInitialized = true;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width;
    const h = rect.height;
    scratchCanvas.width = Math.round(w * dpr);
    scratchCanvas.height = Math.round(h * dpr);

    scratchCtx = scratchCanvas.getContext('2d');
    if (!scratchCtx) return;
    scratchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scratchCtx.globalCompositeOperation = 'source-over';

    const grad = scratchCtx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#9d7632');
    grad.addColorStop(0.24, '#d8bc78');
    grad.addColorStop(0.46, '#f4e3b2');
    grad.addColorStop(0.68, '#be9647');
    grad.addColorStop(0.88, '#e3ca8a');
    grad.addColorStop(1, '#966f2c');
    scratchCtx.fillStyle = grad;
    scratchCtx.fillRect(0, 0, w, h);

    // Fine metallic brushed lines
    scratchCtx.save();
    scratchCtx.strokeStyle = 'rgba(255, 248, 224, 0.24)';
    scratchCtx.lineWidth = 1;
    for (let i = -h; i < w + h; i += 7) {
      scratchCtx.beginPath();
      scratchCtx.moveTo(i, 0);
      scratchCtx.lineTo(i - h * 0.45, h);
      scratchCtx.stroke();
    }
    scratchCtx.restore();

    scratchCtx.strokeStyle = 'rgba(92, 22, 39, 0.28)';
    scratchCtx.lineWidth = 1;
    scratchCtx.strokeRect(12, 12, w - 24, h - 24);

    scratchCtx.fillStyle = 'rgba(72, 46, 12, 0.82)';
    scratchCtx.textAlign = 'center';
    scratchCtx.textBaseline = 'middle';
    scratchCtx.font = '600 13px "Cormorant Garamond", Georgia, serif';
    scratchCtx.fillText('✦  SAVE THE DATE  ✦', w / 2, h / 2 - 22);
    scratchCtx.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
    scratchCtx.fillText('Scratch to reveal', w / 2, h / 2 + 12);

    scratchCtx.globalCompositeOperation = 'destination-out';
    scratchCanvas.classList.remove('is-revealed');
    scratchCard?.classList.remove('is-cleared');
    if (revealBtn) revealBtn.hidden = false;
    if (resetFoilBtn) resetFoilBtn.hidden = true;
  }

  function launchCardSparkles() {
    if (!sparkleCanvas || prefersReducedMotion.matches) return;
    const rect = sparkleCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sparkleCanvas.width = Math.round(rect.width * dpr);
    sparkleCanvas.height = Math.round(rect.height * dpr);
    const ctx = sparkleCanvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const colors = ['#d7be83', '#f2e2b8', '#a8843f', '#ffffff', '#8c2d45'];
    const particles = Array.from({ length: 50 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 5;
      return {
        x: cx + (Math.random() - 0.5) * 70,
        y: cy + (Math.random() - 0.5) * 32,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        r: 1.6 + Math.random() * 3,
        alpha: 1,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    });

    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, rect.width, rect.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.085;
        p.alpha -= 0.02;
        if (p.alpha > 0) {
          alive = true;
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      frame++;
      if (alive && frame < 100) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
      }
    }
    requestAnimationFrame(step);
  }

  function revealDate() {
    if (foilRevealed) return;
    foilRevealed = true;
    const frame = scratchCard?.closest('.reveal-fallback');
    if (frame) frame.classList.add('is-visible');
    scratchCanvas?.classList.add('is-revealed');
    scratchCard?.classList.add('is-cleared');
    if (revealBtn) revealBtn.hidden = true;
    if (resetFoilBtn) resetFoilBtn.hidden = false;
    launchCardSparkles();
    showToast('Sunday, 24 January 2027 · 10:30 A.M.');
  }

  function resetFoil() {
    foilRevealed = false;
    initScratchFoil();
  }

  function scratchAt(e) {
    if (!scratching || foilRevealed || !scratchCtx || !scratchCanvas) return;
    const rect = scratchCanvas.getBoundingClientRect();
    scratchCtx.beginPath();
    scratchCtx.arc(e.clientX - rect.left, e.clientY - rect.top, 28, 0, Math.PI * 2);
    scratchCtx.fill();
  }

  function checkClearedRatio() {
    if (foilRevealed || !scratchCtx || !scratchCanvas) return;
    const { width, height } = scratchCanvas;
    if (!width || !height) return;
    const pixels = scratchCtx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < pixels.length; i += 64) {
      total++;
      if (pixels[i] < 100) cleared++;
    }
    if (total > 0 && cleared / total > 0.36) revealDate();
  }

  let moveCount = 0;
  scratchCanvas?.addEventListener('pointerdown', (e) => {
    if (foilRevealed) return;
    scratching = true;
    moveCount = 0;
    try { scratchCanvas.setPointerCapture(e.pointerId); } catch {}
    scratchAt(e);
  });
  scratchCanvas?.addEventListener('pointermove', (e) => {
    if (!scratching || foilRevealed) return;
    scratchAt(e);
    if (++moveCount % 10 === 0) checkClearedRatio();
  });
  scratchCanvas?.addEventListener('pointerup', () => {
    if (!scratching) return;
    scratching = false;
    checkClearedRatio();
  });
  scratchCanvas?.addEventListener('pointercancel', () => { scratching = false; });

  revealBtn?.addEventListener('click', revealDate);
  resetFoilBtn?.addEventListener('click', resetFoil);

  document.fonts?.ready?.then(() => {
    if (!foilRevealed && !body.classList.contains('cover-active')) {
      initScratchFoil();
    }
  });

  // Also ensure foil paints the moment the Save the Date section enters view
  if (scratchCard && 'IntersectionObserver' in window) {
    const foilObserver = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !foilRevealed && !foilInitialized) {
        initScratchFoil();
      }
    }, { threshold: 0.05 });
    foilObserver.observe(scratchCard);
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!foilRevealed && !body.classList.contains('cover-active')) initScratchFoil();
      sizePetalsCanvas();
      sizeBurstCanvas();
    }, 200);
  });

  /* -------------------------------------------------------------------
     LIVE COUNTDOWN WITH SUBTLE DIGIT TICK-POP
     ------------------------------------------------------------------- */
  const targetTime = new Date(WEDDING_ISO).getTime();
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');
  const cdGrid = document.getElementById('countdown-grid');
  const cdDone = document.getElementById('countdown-done');
  const cdHeading = document.getElementById('countdown-heading');
  const pad = (n) => String(n).padStart(2, '0');

  function setDigit(el, value) {
    if (!el || el.textContent === value) return;
    el.textContent = value;
    if (!prefersReducedMotion.matches) {
      el.classList.remove('tick-pop');
      void el.offsetWidth;
      el.classList.add('tick-pop');
    }
  }

  function updateCountdown() {
    const diff = Math.floor((targetTime - Date.now()) / 1000);
    if (diff <= 0) {
      if (cdHeading) cdHeading.innerHTML = '<span>With Gratitude</span>';
      if (cdGrid) cdGrid.hidden = true;
      if (cdDone) cdDone.hidden = false;
      return;
    }
    setDigit(cdDays, String(Math.floor(diff / 86400)));
    setDigit(cdHours, pad(Math.floor((diff % 86400) / 3600)));
    setDigit(cdMinutes, pad(Math.floor((diff % 3600) / 60)));
    setDigit(cdSeconds, pad(diff % 60));
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* -------------------------------------------------------------------
     INTERACTIVE BLESSING CHIPS
     ------------------------------------------------------------------- */
  const blessingChips = document.querySelectorAll('.blessing-chip');
  const blessingFeedback = document.getElementById('blessing-feedback');

  blessingChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      blessingChips.forEach((c) => c.classList.remove('is-chosen'));
      chip.classList.add('is-chosen');
      const wish = chip.getAttribute('data-wish') || '';
      const r = chip.getBoundingClientRect();
      triggerGoldBurst(r.left + r.width / 2, r.top + r.height / 2, 28);

      if (blessingFeedback) {
        blessingFeedback.textContent = `“${wish}” — Thank you for your prayers!`;
        blessingFeedback.hidden = false;
      }
    });
  });

  /* -------------------------------------------------------------------
     ADD TO CALENDAR (.ics download)
     ------------------------------------------------------------------- */
  document.getElementById('calendar-btn')?.addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Navin & Joy Wedding//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:navin-joy-wedding-20270124@manapparai',
      'DTSTAMP:20261224T000000Z',
      'DTSTART:20270124T050000Z',
      'DTEND:20270124T083000Z',
      'SUMMARY:Holy Matrimony — Issack Navin & Joy Prasanna',
      'LOCATION:Our Lady of Lourdes Church, Manapparai',
      'DESCRIPTION:Nuptial Mass at 10:30 A.M. at Our Lady of Lourdes Church, Manapparai, followed by Reception at RMANS Mahal, Pothamettupatty, Manapparai.',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'navin-and-joy-wedding.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Calendar invite downloaded');
  });

  /* -------------------------------------------------------------------
     COPY ADDRESS, WHATSAPP SHARE & NATIVE SHARE
     ------------------------------------------------------------------- */
  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      temp.remove();
      showToast(successMsg);
    }
  }

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy');
      if (value) copyText(value, 'Address & map link copied');
    });
  });

  document.getElementById('whatsapp-share-btn')?.addEventListener('click', () => {
    const inviteText =
      '✝ With the blessings of God and our families, we cordially invite you to the Holy Matrimony of Er. Issack Navin J. & Dr. Joy Prasanna J.\n\n' +
      'Sunday, 24 January 2027 · Nuptial Mass at 10:30 A.M.\n' +
      'Our Lady of Lourdes Church, Manapparai\n' +
      'Reception at RMANS Mahal, Pothamettupatty\n\n' +
      window.location.href;
    window.open(`https://wa.me/?text=${encodeURIComponent(inviteText)}`, '_blank', 'noopener,noreferrer');
  });

  document.getElementById('share-btn')?.addEventListener('click', async () => {
    const shareData = {
      title: 'Issack Navin & Joy Prasanna — Wedding Invitation',
      text: 'You are cordially invited to the Holy Matrimony of Er. Issack Navin J. and Dr. Joy Prasanna J. on Sunday, 24 January 2027 at Our Lady of Lourdes Church, Manapparai.',
      url: window.location.href
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // cancelled
      }
    } else {
      copyText(window.location.href, 'Invitation link copied to clipboard');
    }
  });

  /* -------------------------------------------------------------------
     SOFT SUNLIT ATMOSPHERIC DUST MOTES (subtle, natural, WCAG 2.2.2)
     ------------------------------------------------------------------- */
  const petalsCanvas = document.getElementById('petals-canvas');
  const motionToggle = document.getElementById('motion-toggle');
  const motionLabel = document.getElementById('motion-label');
  const pCtx = petalsCanvas?.getContext('2d') || null;

  let petalsPaused = prefersReducedMotion.matches;
  let petalsRaf = null;
  let motes = [];
  let vw = 0;
  let vh = 0;

  function sizePetalsCanvas() {
    if (!petalsCanvas || !pCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth;
    vh = window.innerHeight;
    petalsCanvas.width = Math.round(vw * dpr);
    petalsCanvas.height = Math.round(vh * dpr);
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createMote(randomY = false) {
    return {
      x: Math.random() * vw,
      y: randomY ? Math.random() * vh : vh + 12,
      radius: 2 + Math.random() * 4.5,
      vy: -(0.12 + Math.random() * 0.24),
      vx: -0.08 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.006 + Math.random() * 0.01,
      baseAlpha: 0.18 + Math.random() * 0.28,
      warmth: Math.random() > 0.45 ? '218, 184, 114' : '255, 246, 224'
    };
  }

  function drawPetals() {
    if (!pCtx || petalsPaused) return;
    pCtx.clearRect(0, 0, vw, vh);
    for (const m of motes) {
      m.phase += m.phaseSpeed;
      m.x += m.vx + Math.sin(m.phase) * 0.14;
      m.y += m.vy;

      if (m.y < -16) Object.assign(m, createMote(false));
      if (m.x > vw + 16) m.x = -12;
      if (m.x < -16) m.x = vw + 12;

      const twinkle = 0.55 + 0.45 * Math.sin(m.phase * 1.4);
      const alpha = m.baseAlpha * twinkle;
      const g = pCtx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.radius * 2.2);
      g.addColorStop(0, `rgba(${m.warmth}, ${alpha.toFixed(3)})`);
      g.addColorStop(0.5, `rgba(${m.warmth}, ${(alpha * 0.35).toFixed(3)})`);
      g.addColorStop(1, `rgba(${m.warmth}, 0)`);
      pCtx.fillStyle = g;
      pCtx.beginPath();
      pCtx.arc(m.x, m.y, m.radius * 2.2, 0, Math.PI * 2);
      pCtx.fill();
    }
    petalsRaf = requestAnimationFrame(drawPetals);
  }

  function syncPetalsState() {
    body.classList.toggle('petals-paused', petalsPaused);
    const label = petalsPaused ? 'Play ambient motion' : 'Pause ambient motion';
    if (motionLabel) motionLabel.textContent = label;
    motionToggle?.setAttribute('aria-label', label);
    motionToggle?.setAttribute('title', label);

    if (petalsPaused) {
      if (petalsRaf) cancelAnimationFrame(petalsRaf);
      petalsRaf = null;
      pCtx?.clearRect(0, 0, vw, vh);
    } else if (!petalsRaf) {
      drawPetals();
    }
  }

  if (petalsCanvas && pCtx) {
    sizePetalsCanvas();
    const count = window.innerWidth < 600 ? 15 : 24;
    motes = Array.from({ length: count }, () => createMote(true));
    syncPetalsState();

    motionToggle?.addEventListener('click', () => {
      petalsPaused = !petalsPaused;
      syncPetalsState();
    });

    prefersReducedMotion.addEventListener?.('change', (e) => {
      petalsPaused = e.matches;
      syncPetalsState();
    });
  }
})();
