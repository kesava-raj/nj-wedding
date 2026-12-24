/* =====================================================================
   Navin & Joy — Holy Matrimony Interactions
   Envelope gatefold open, antique gold scratch foil, countdown,
   drifting petals (with WCAG 2.2.2 pause control), .ics download,
   scroll-progress & IntersectionObserver fallbacks.
   ===================================================================== */

(() => {
  'use strict';

  const WEDDING_ISO = '2027-01-24T10:30:00+05:30';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supportsViewTimeline = window.CSS?.supports?.('(animation-timeline: view()) and (animation-range: entry)');
  const supportsScrollTimeline = window.CSS?.supports?.('animation-timeline: scroll()');

  const body = document.body;
  const cover = document.getElementById('cover');
  const openBtn = document.getElementById('open-btn');
  const replayBtn = document.getElementById('replay-cover-btn');
  const header = document.getElementById('site-header');
  const toastEl = document.getElementById('toast');

  /* -------------------------------------------------------------------
     TOAST FEEDBACK
     ------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  /* -------------------------------------------------------------------
     GATEFOLD COVER OPEN / REPLAY
     ------------------------------------------------------------------- */
  function openInvitation() {
    if (!cover || cover.hidden) return;
    cover.classList.add('is-opening');
    body.classList.remove('cover-active');
    body.classList.add('is-open');
    window.scrollTo({ top: 0, behavior: 'auto' });

    const finish = () => {
      cover.hidden = true;
      cover.classList.remove('is-opening');
      initScratchFoil();
    };

    const anims = cover.getAnimations();
    if (anims.length > 0) {
      Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise((resolve) => setTimeout(resolve, 1150))
      ]).then(finish);
    } else {
      setTimeout(finish, prefersReducedMotion.matches ? 260 : 950);
    }
  }

  function replayCover() {
    if (!cover) return;
    cover.hidden = false;
    cover.classList.remove('is-opening');
    body.classList.add('cover-active');
    body.classList.remove('is-open');
    window.scrollTo({ top: 0, behavior: 'auto' });
    openBtn?.focus();
  }

  openBtn?.addEventListener('click', openInvitation);
  replayBtn?.addEventListener('click', replayCover);

  /* -------------------------------------------------------------------
     STICKY HEADER ELEVATION & SCROLL PROGRESS FALLBACK
     ------------------------------------------------------------------- */
  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 24);
    if (!supportsScrollTimeline) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      document.documentElement.style.setProperty('--scroll-progress', String(Math.min(1, y / maxScroll)));
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -------------------------------------------------------------------
     SCROLL REVEAL FALLBACK (for browsers without animation-timeline: view())
     ------------------------------------------------------------------- */
  if (!supportsViewTimeline && !prefersReducedMotion.matches) {
    const targets = document.querySelectorAll('.reveal-up');
    targets.forEach((el) => el.classList.add('reveal-fallback'));

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    targets.forEach((el) => io.observe(el));
  }

  /* -------------------------------------------------------------------
     ANTIQUE GOLD FOIL SCRATCH CARD + GOLD DUST SPARKLE BURST
     ------------------------------------------------------------------- */
  const scratchCanvas = document.getElementById('scratch-canvas');
  const sparkleCanvas = document.getElementById('sparkle-canvas');
  const revealBtn = document.getElementById('reveal-btn');
  const resetFoilBtn = document.getElementById('reset-foil-btn');

  let scratchCtx = null;
  let scratching = false;
  let foilRevealed = false;
  let foilW = 0;
  let foilH = 0;

  function initScratchFoil() {
    if (!scratchCanvas || foilRevealed) return;
    const rect = scratchCanvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    foilW = rect.width;
    foilH = rect.height;
    scratchCanvas.width = Math.round(foilW * dpr);
    scratchCanvas.height = Math.round(foilH * dpr);

    scratchCtx = scratchCanvas.getContext('2d');
    if (!scratchCtx) return;
    scratchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scratchCtx.globalCompositeOperation = 'source-over';

    // Brushed antique gold leaf gradient
    const grad = scratchCtx.createLinearGradient(0, 0, foilW, foilH);
    grad.addColorStop(0, '#9d7632');
    grad.addColorStop(0.22, '#d8bc78');
    grad.addColorStop(0.45, '#f2dfab');
    grad.addColorStop(0.68, '#be9647');
    grad.addColorStop(0.88, '#e3ca8a');
    grad.addColorStop(1, '#966f2c');
    scratchCtx.fillStyle = grad;
    scratchCtx.fillRect(0, 0, foilW, foilH);

    // Subtle diagonal metallic brush shimmer lines
    scratchCtx.save();
    scratchCtx.strokeStyle = 'rgba(255, 248, 224, 0.22)';
    scratchCtx.lineWidth = 1;
    for (let i = -foilH; i < foilW + foilH; i += 7) {
      scratchCtx.beginPath();
      scratchCtx.moveTo(i, 0);
      scratchCtx.lineTo(i - foilH * 0.45, foilH);
      scratchCtx.stroke();
    }
    scratchCtx.restore();

    // Inner delicate engraved border
    scratchCtx.strokeStyle = 'rgba(92, 22, 39, 0.25)';
    scratchCtx.lineWidth = 1;
    scratchCtx.strokeRect(12, 12, foilW - 24, foilH - 24);

    // Engraved prompt text on the gold foil
    scratchCtx.fillStyle = 'rgba(72, 46, 12, 0.78)';
    scratchCtx.textAlign = 'center';
    scratchCtx.textBaseline = 'middle';
    scratchCtx.font = '600 13px "Cormorant Garamond", Georgia, serif';
    scratchCtx.fillText('✦  SAVE THE DATE  ✦', foilW / 2, foilH / 2 - 22);
    scratchCtx.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
    scratchCtx.fillText('Scratch to reveal', foilW / 2, foilH / 2 + 12);

    scratchCtx.globalCompositeOperation = 'destination-out';
    scratchCanvas.classList.remove('is-revealed');
    if (revealBtn) revealBtn.hidden = false;
    if (resetFoilBtn) resetFoilBtn.hidden = true;
  }

  function launchSparkles() {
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
    const particles = Array.from({ length: 42 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 4.4;
      return {
        x: cx + (Math.random() - 0.5) * 60,
        y: cy + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        r: 1.5 + Math.random() * 2.8,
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
        p.vy += 0.08;
        p.alpha -= 0.022;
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
      if (alive && frame < 90) {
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
    scratchCanvas?.classList.add('is-revealed');
    if (revealBtn) revealBtn.hidden = true;
    if (resetFoilBtn) resetFoilBtn.hidden = false;
    launchSparkles();
    showToast('Sunday, 24 January 2027 · 10:30 A.M.');
  }

  function resetFoil() {
    foilRevealed = false;
    initScratchFoil();
  }

  function scratchAt(e) {
    if (!scratching || foilRevealed || !scratchCtx || !scratchCanvas) return;
    const rect = scratchCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    scratchCtx.beginPath();
    scratchCtx.arc(x, y, 26, 0, Math.PI * 2);
    scratchCtx.fill();
  }

  function checkClearedRatio() {
    if (foilRevealed || !scratchCtx || !scratchCanvas) return;
    const { width, height } = scratchCanvas;
    if (!width || !height) return;
    const pixels = scratchCtx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    // Sample every 16th pixel's alpha channel
    for (let i = 3; i < pixels.length; i += 64) {
      total++;
      if (pixels[i] < 100) cleared++;
    }
    if (total > 0 && cleared / total > 0.38) {
      revealDate();
    }
  }

  scratchCanvas?.addEventListener('pointerdown', (e) => {
    if (foilRevealed) return;
    scratching = true;
    scratchCanvas.setPointerCapture(e.pointerId);
    scratchAt(e);
  });
  scratchCanvas?.addEventListener('pointermove', scratchAt);
  scratchCanvas?.addEventListener('pointerup', () => {
    if (!scratching) return;
    scratching = false;
    checkClearedRatio();
  });
  scratchCanvas?.addEventListener('pointercancel', () => {
    scratching = false;
  });

  revealBtn?.addEventListener('click', revealDate);
  resetFoilBtn?.addEventListener('click', resetFoil);

  // Redraw scratch foil once Cormorant Garamond finishes loading so engraved text matches
  document.fonts?.ready?.then(() => {
    if (!foilRevealed && !body.classList.contains('cover-active')) {
      initScratchFoil();
    }
  });

  // Re-initialize scratch foil cleanly on orientation/resize if still unscratched
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!foilRevealed && !body.classList.contains('cover-active')) {
        initScratchFoil();
      }
      sizePetalsCanvas();
    }, 200);
  });

  /* -------------------------------------------------------------------
     LIVE COUNTDOWN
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

  function updateCountdown() {
    const diff = Math.floor((targetTime - Date.now()) / 1000);
    if (diff <= 0) {
      if (cdHeading) cdHeading.textContent = 'With Gratitude';
      if (cdGrid) cdGrid.hidden = true;
      if (cdDone) cdDone.hidden = false;
      return;
    }
    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;

    if (cdDays) cdDays.textContent = String(days);
    if (cdHours) cdHours.textContent = pad(hours);
    if (cdMinutes) cdMinutes.textContent = pad(minutes);
    if (cdSeconds) cdSeconds.textContent = pad(seconds);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* -------------------------------------------------------------------
     ADD TO CALENDAR (.ics file download)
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
      // 10:30 A.M. IST = 05:00 UTC, 3-hour block covering Mass & Reception start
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
     COPY ADDRESS & SHARE INVITATION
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
      if (value) copyText(value, 'Address copied to clipboard');
    });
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
        // User cancelled share sheet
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

      if (m.y < -16) {
        Object.assign(m, createMote(false));
      }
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
    if (motionLabel) motionLabel.textContent = petalsPaused ? 'Play motion' : 'Pause motion';
    motionToggle?.setAttribute('aria-label', petalsPaused ? 'Play ambient motion' : 'Pause ambient motion');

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
    const count = window.innerWidth < 600 ? 16 : 26;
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
