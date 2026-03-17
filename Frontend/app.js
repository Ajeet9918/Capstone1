/**
 * NOVA DUSTBIN — Main Application JS
 * app.js — Particles, charts, scroll effects, dashboard, AI demo, counters
 */

/* ══════════════════════════════
   1. PARTICLE CANVAS
══════════════════════════════ */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x      = Math.random() * W;
      this.y      = Math.random() * H;
      this.size   = Math.random() * 1.4 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.28;
      this.speedY = (Math.random() - 0.5) * 0.28;
      this.opacity = Math.random() * 0.45 + 0.08;
      this.isGreen = Math.random() > 0.72;
      this.color  = this.isGreen ? '#00ff88' : '#ffffff';
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle   = this.color;
      if (this.isGreen) { ctx.shadowBlur = 8; ctx.shadowColor = '#00ff88'; }
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 130; i++) particles.push(new Particle());

  (function loop() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 95) {
          ctx.save();
          ctx.globalAlpha = (1 - dist / 95) * 0.07;
          ctx.strokeStyle = '#00ff88';
          ctx.lineWidth   = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
      particles[i].update();
      particles[i].draw();
    }
    requestAnimationFrame(loop);
  })();
}


/* ══════════════════════════════
   2. NAVBAR
══════════════════════════════ */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Hamburger
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeMenu  = document.getElementById('closeMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => mobileMenu.classList.add('open'));
    closeMenu?.addEventListener('click', () => mobileMenu.classList.remove('open'));
    mobileMenu.querySelectorAll('.mm-link').forEach(l =>
      l.addEventListener('click', () => mobileMenu.classList.remove('open'))
    );
  }

  // Populate user info in nav if logged in
  const session = typeof Auth !== 'undefined' ? Auth.getSession() : null;
  const userNameEl = document.getElementById('nav-user-name');
  if (userNameEl && session) {
    userNameEl.textContent = session.name;
    const avatarEl = document.getElementById('nav-avatar');
    if (avatarEl) avatarEl.textContent = session.avatar || '👤';
  }

  // Logout button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      if (typeof Auth !== 'undefined') Auth.logout();
    });
  }
}


/* ══════════════════════════════
   3. SCROLL FADE-IN
══════════════════════════════ */
function initScrollFade() {
  const observer = new IntersectionObserver(
    (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );
  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
}


/* ══════════════════════════════
   4. DASHBOARD
══════════════════════════════ */
function initDashboard() {
  // Live clock
  const timeEl = document.getElementById('dash-time');
  if (timeEl) {
    const tick = () => {
      timeEl.textContent = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      }) + ' IST';
    };
    tick();
    setInterval(tick, 1000);
  }

  // Chart.js pie
  const dashSection = document.getElementById('dashboard');
  if (!dashSection || typeof Chart === 'undefined') return;
  let chartDone = false;

  const chartObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !chartDone) {
      chartDone = true;

      const ctx2 = document.getElementById('wasteChart')?.getContext('2d');
      if (ctx2) {
        new Chart(ctx2, {
          type: 'doughnut',
          data: {
            labels: ['Plastic', 'Organic', 'Metal', 'Paper'],
            datasets: [{
              data: [35, 40, 15, 10],
              backgroundColor: [
                'rgba(59,130,246,0.82)', 'rgba(34,197,94,0.82)',
                'rgba(245,158,11,0.82)', 'rgba(139,92,246,0.82)'
              ],
              borderColor: ['#3b82f6','#22c55e','#f59e0b','#8b5cf6'],
              borderWidth: 2,
              hoverOffset: 8
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '66%',
            plugins: {
              legend: {
                position: 'right',
                labels: {
                  color: 'rgba(255,255,255,0.65)',
                  font: { size: 10, family: "'DM Sans'" },
                  padding: 12, boxWidth: 11
                }
              },
              tooltip: { callbacks: { label: c => ` ${c.label}: ${c.parsed}%` } }
            }
          }
        });
      }

      // Animate fill bars
      setTimeout(() => {
        document.querySelectorAll('.fill-bar-inner').forEach(bar => {
          bar.style.width = bar.dataset.width;
        });
      }, 350);
    }
  }, { threshold: 0.3 });

  chartObserver.observe(dashSection);
}


/* ══════════════════════════════
   5. AI DEMO
══════════════════════════════ */
function initAiDemo() {
  const sampleBtns  = document.querySelectorAll('.sample-btn');
  const uploadBox   = document.getElementById('upload-box');
  const resultBox   = document.getElementById('result-box');
  const uploadTitle = document.getElementById('upload-title');
  const uploadSub   = document.getElementById('upload-sub');
  const uploadIcon  = document.getElementById('upload-icon');

  if (!sampleBtns.length || !uploadBox) return;

  const typeMap = {
    plastic: { label: '🔵 Plastic Bottle',    color: '#3b82f6' },
    organic: { label: '🟢 Organic Waste',      color: '#22c55e' },
    metal:   { label: '🟡 Metal / Aluminium',  color: '#f59e0b' },
    paper:   { label: '🟣 Paper / Cardboard',  color: '#8b5cf6' },
    ewaste:  { label: '🔴 Electronic Waste',   color: '#ef4444' }
  };

  sampleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sampleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const type  = btn.dataset.type;
      const conf  = parseFloat(btn.dataset.conf);
      const tags  = btn.dataset.tags.split(',');
      const info  = typeMap[type];

      uploadBox.classList.add('analyzing');
      resultBox?.classList.remove('show');
      uploadTitle.textContent = '🔍 Analyzing image…';
      uploadSub.textContent   = 'Running NovaCNN-v3.2 inference pipeline';
      uploadIcon.textContent  = '⚡';

      setTimeout(() => {
        uploadBox.classList.remove('analyzing');
        uploadTitle.textContent = '✅ Classification Complete';
        uploadSub.textContent   = 'Click another sample to re-analyze';
        uploadIcon.textContent  = '✓';

        if (resultBox) {
          document.getElementById('result-label').textContent    = info.label;
          document.getElementById('result-badge').textContent    = type.toUpperCase();
          document.getElementById('result-badge').style.background = info.color;
          document.getElementById('conf-pct').textContent        = conf + '%';
          document.getElementById('conf-fill').style.width       = '0%';

          const tagsEl = document.getElementById('result-tags');
          if (tagsEl) tagsEl.innerHTML = tags.map(t => `<div class="tag">${t.trim()}</div>`).join('');

          const ms = Math.floor(Math.random() * 80 + 120);
          const timeEl = document.getElementById('analysis-time');
          if (timeEl) timeEl.textContent = ms;

          resultBox.classList.add('show');
          setTimeout(() => {
            document.getElementById('conf-fill').style.width = conf + '%';
          }, 120);
        }
      }, 1200);
    });
  });
}


/* ══════════════════════════════
   6. ECO COUNTER ANIMATION
══════════════════════════════ */
function initCounters() {
  const statsSection = document.getElementById('stats');
  if (!statsSection) return;

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target);
    const suffix   = el.dataset.suffix || '';
    const duration = 2000;
    const stepMs   = 16;
    const steps    = duration / stepMs;
    const inc      = target / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += inc;
      if (current >= target) { current = target; clearInterval(timer); }
      const val = Math.round(current);
      el.textContent = val >= 100000
        ? Math.round(val / 1000) + 'K' + suffix
        : val >= 1000
          ? (val / 1000).toFixed(0) + 'K' + suffix
          : val + suffix;
    }, stepMs);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      statsSection.querySelectorAll('.stat-num[data-target]').forEach(animateCounter);
      counterObserver.unobserve(statsSection);
    }
  }, { threshold: 0.4 });

  counterObserver.observe(statsSection);
}


/* ══════════════════════════════
   7. TOAST NOTIFICATION
══════════════════════════════ */
function showToast(message, type = 'success', duration = 3500) {
  const toast   = document.getElementById('toast');
  const iconEl  = toast?.querySelector('.toast-icon');
  const textEl  = toast?.querySelector('.toast-text');
  if (!toast) return;

  iconEl.textContent = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
  textEl.textContent = message;
  toast.className    = `show ${type}`;

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.className = ''; }, duration);
}


/* ══════════════════════════════
   8. SMOOTH ACTIVE NAV LINKS
══════════════════════════════ */
function initActiveLinks() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');
  if (!sections.length || !links.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.remove('active-link'));
        const active = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
        if (active) active.classList.add('active-link');
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });

  sections.forEach(s => obs.observe(s));
}


/* ══════════════════════════════
   9. BOOT
══════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNavbar();
  initScrollFade();
  initDashboard();
  initAiDemo();
  initCounters();
  initActiveLinks();
});

// Expose toast globally
window.showToast = showToast;
