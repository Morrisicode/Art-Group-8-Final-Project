/* ============================================================
   DEVFORGE — script.js
   Handles: nav, canvas BG, scroll animations, team CRUD,
            contact form, footer year, toast notifications
   ============================================================ */

/* ── Utility: show toast notification ── */
function showToast(message, type = 'success') {
  const iconHtml = type === 'success'
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M20 6L9 17l-5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast__icon">${iconHtml}</span> <span class="toast__msg">${message}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.35s ease forwards';
    setTimeout(() => toast.remove(), 360);
  }, 2800);
}

/* ── Dynamic footer copyright year ── */
function setFooterYear() {
  document.querySelectorAll('.js-year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}

/* ── Set active nav link based on current page ── */
function setActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__links a, .nav__mobile a').forEach(a => {
    const href = a.getAttribute('href');
    if (
      href === page ||
      (page === '' && href === 'index.html') ||
      (href && page === href)
    ) {
      a.classList.add('active');
    }
  });
}

/* ── Mobile hamburger toggle ── */
function initHamburger() {
  const btn = document.getElementById('hamburger');
  const menu = document.getElementById('mobileNav');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    btn.classList.toggle('open');
    menu.classList.toggle('open');
  });
  // Close when link clicked
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      btn.classList.remove('open');
      menu.classList.remove('open');
    });
  });
}

/* ── Scroll reveal animation ── */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => observer.observe(el));
}

/* ── Animated canvas background (floating dots + lines) ── */
function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, dots;
  const GOLD = 'rgba(245,166,35,';
  const COUNT = 55;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  function makeDot() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.5,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      a: Math.random() * 0.6 + 0.15,
    };
  }
  function init() {
    resize();
    dots = Array.from({length: COUNT}, makeDot);
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    // Draw connection lines
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.strokeStyle = GOLD + (0.09 * (1 - dist / 150)) + ')';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    // Draw dots
    dots.forEach(d => {
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = GOLD + d.a + ')';
      ctx.fill();
      // Move
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > W) d.vx *= -1;
      if (d.y < 0 || d.y > H) d.vy *= -1;
    });
    requestAnimationFrame(draw);
  }
  window.addEventListener('resize', () => { resize(); });
  init();
  draw();
}

/* ════════════════════════════════════════
   TEAM (source-defined)
   Members are defined in source code and rendered read-only.
════════════════════════════════════════ */

const TEAM_DATA_URL = 'data/team.json';
const SOURCE_TEAM = [
  { id: 'alex', name: 'Alex Morgan', role: 'Lead Engineer', bio: 'Builds resilient, scalable backends and mentors the engineering team.', img: 'images/members/alex.svg' },
  { id: 'casey', name: 'Casey Liu', role: 'Product Designer', bio: 'Designs delightful interfaces and user flows.', img: 'images/members/casey.svg' },
  { id: 'sam', name: 'Sam Patel', role: 'Data Engineer', bio: 'Pipelines, ETL, and ML infrastructure.', img: 'images/members/placeholder.svg' },
];

let TEAM_MEMBERS = SOURCE_TEAM.slice();

function getTeam() {
  return TEAM_MEMBERS.slice();
}

async function loadTeamFromSource() {
  try {
    const res = await fetch(TEAM_DATA_URL, {cache: 'no-store'});
    if (!res.ok) throw new Error('no data');
    const json = await res.json();
    if (Array.isArray(json) && json.length) {
      TEAM_MEMBERS = json;
    }
  } catch (err) {
    // fallback to SOURCE_TEAM already set
    console.info('Using embedded SOURCE_TEAM; to customize place a data/team.json file and images in images/members/');
  }
}

function initials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function renderTeam() {
  const grid = document.getElementById('teamGrid');
  if (!grid) return;
  const team = getTeam();
  if (team.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="icon" aria-hidden="true"><svg width="36" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 11c1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3 1.3 3 3 3zM8 11c1.7 0 3-1.3 3-3S9.7 5 8 5 5 6.3 5 8s1.3 3 3 3zM8 13c-3 0-5 1.5-5 3v1h10v-1c0-1.5-2-3-5-3zm8 0c-.3 0-.6 0-.9.05C16.9 14 18 15 18 16v1h6v-1c0-1.5-2-3-5-3z" fill="currentColor"/></svg></div>
        <p>No team members defined in the source code.</p>
      </div>`;
    return;
  }

  grid.innerHTML = team.map((m, i) => `
    <div class="member-card" data-id="${escHtml(m.id)}" tabindex="0" role="button" style="animation-delay:${i * 0.07}s">
      ${m.img ? `<img src="${escHtml(m.img)}" alt="${escHtml(m.name)}" class="member-avatar" onerror="this.outerHTML='&lt;div class=&quot;member-avatar&quot;&gt;${escHtml(initials(m.name))}&lt;/div&gt;'">` : `<div class="member-avatar">${escHtml(initials(m.name))}</div>`}
      <div class="member-name">${escHtml(m.name)}</div>
      <div class="member-role">${escHtml(m.role)}</div>
      ${m.bio ? `<div class="member-bio">${escHtml(m.bio)}</div>` : ''}
    </div>
  `).join('');

  // Attach click & keyboard handlers for modal opening (use event delegation)
  grid.querySelectorAll('.member-card').forEach(card => {
    card.addEventListener('click', () => openMemberModal(card.dataset.id));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMemberModal(card.dataset.id); } });
  });
}

/* ── Member modal behaviors ── */
const modal = document.getElementById('memberModal');
const modalImg = document.getElementById('modalImg');
const modalTitle = document.getElementById('memberModalTitle');
const modalRole = document.getElementById('memberModalRole');
const modalBio = document.getElementById('memberModalBio');

function openMemberModal(id) {
  const member = getTeam().find(m => m.id === id);
  if (!member) return;
  if (modalImg) modalImg.src = member.img || 'images/members/placeholder.svg';
  if (modalImg) modalImg.alt = member.name;
  if (modalTitle) modalTitle.textContent = member.name;
  if (modalRole) modalRole.textContent = member.role;
  if (modalBio) modalBio.textContent = member.bio || '';
  if (modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    // trap focus to close button for simple accessibility
    const closeBtn = modal.querySelector('[data-action="close"]');
    if (closeBtn) closeBtn.focus();
    document.addEventListener('keydown', onModalKeydown);
  }
}

function closeMemberModal() {
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.removeEventListener('keydown', onModalKeydown);
}

function onModalKeydown(e) {
  if (e.key === 'Escape') closeMemberModal();
}

// Close on backdrop or close button click
document.addEventListener('click', (e) => {
  const action = e.target.closest('[data-action]');
  if (action && action.dataset.action === 'close') closeMemberModal();
});

/* ════════════════════════════════════════
   CONTACT FORM
════════════════════════════════════════ */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Clear errors
    form.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    form.querySelectorAll('input, textarea').forEach(el => el.classList.remove('error'));

    const name    = document.getElementById('cName');
    const email   = document.getElementById('cEmail');
    const message = document.getElementById('cMessage');
    let valid = true;

    if (!name.value.trim()) {
      name.classList.add('error');
      document.getElementById('cNameErr').textContent = 'Please enter your name.';
      valid = false;
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim() || !emailRe.test(email.value)) {
      email.classList.add('error');
      document.getElementById('cEmailErr').textContent = 'Please enter a valid email.';
      valid = false;
    }
    if (!message.value.trim() || message.value.trim().length < 10) {
      message.classList.add('error');
      document.getElementById('cMessageErr').textContent = 'Message must be at least 10 characters.';
      valid = false;
    }

    if (!valid) return;

    // Simulate send
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      form.style.display = 'none';
      const success = document.getElementById('formSuccess');
      if (success) success.style.display = 'block';
    }, 1400);
  });
}

/* ── DOMContentLoaded ── */
document.addEventListener('DOMContentLoaded', async () => {
  document.body.classList.add('page-load');
  setFooterYear();
  setActiveNav();
  initHamburger();
  initScrollReveal();
  initCanvas();
  await loadTeamFromSource();
  renderTeam();
  initContactForm();
});
