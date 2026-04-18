/* =============================================
   Watch Takes Courage — App JavaScript
   ============================================= */

// ── Navbar ──────────────────────────────────────
const hamburger = document.querySelector('.hamburger');
const navLinks  = document.querySelector('.nav-links');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('open');
  });
}

// Highlight active page link
document.querySelectorAll('.nav-links a').forEach(link => {
  if (link.href === window.location.href) link.classList.add('active');
});

// ── Tabs ─────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    const group  = btn.closest('.tab-group');
    if (!group) return;
    group.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    group.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const panel = group.querySelector(`[data-panel="${target}"]`);
    if (panel) panel.classList.add('active');
  });
});

// ── Accordion ────────────────────────────────────
document.querySelectorAll('.accordion-header').forEach(header => {
  header.addEventListener('click', () => {
    const item = header.closest('.accordion-item');
    item.classList.toggle('open');
  });
});

// ── LocalStorage helpers ──────────────────────────
const DB = {
  get: (key) => JSON.parse(localStorage.getItem('wtc_' + key) || '[]'),
  set: (key, data) => localStorage.setItem('wtc_' + key, JSON.stringify(data)),
  add: (key, item) => {
    const arr = DB.get(key);
    arr.unshift({ ...item, id: Date.now(), createdAt: new Date().toISOString() });
    DB.set(key, arr);
    return arr;
  }
};

// ── Alert helper ─────────────────────────────────
function showAlert(container, type, message, duration = 5000) {
  const div = document.createElement('div');
  div.className = `alert alert-${type}`;
  div.innerHTML = `<span>${type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️'}</span><span>${message}</span>`;
  container.prepend(div);
  if (duration) setTimeout(() => div.remove(), duration);
  return div;
}

// ── Star display ─────────────────────────────────
function starDisplay(rating) {
  const r = Math.round(Number(rating) || 0);
  return '★'.repeat(r) + '☆'.repeat(5 - r);
}

// ── Counter animation ─────────────────────────────
function animateCounters() {
  document.querySelectorAll('[data-counter]').forEach(el => {
    const target = parseInt(el.dataset.counter, 10);
    let current  = 0;
    const step   = Math.ceil(target / 60);
    const timer  = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString();
      if (current >= target) clearInterval(timer);
    }, 25);
  });
}
if ('IntersectionObserver' in window) {
  const statsSection = document.querySelector('.stats-section');
  if (statsSection) {
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { animateCounters(); obs.disconnect(); }
    }, { threshold: 0.3 }).observe(statsSection);
  }
}

// ── Expose helpers globally ───────────────────────
window.DB        = DB;
window.showAlert = showAlert;
window.starDisplay = starDisplay;
