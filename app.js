// ====== Helpers ======
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

// ====== Navbar scroll ======
const nav = $('#nav');
const onScroll = () => {
  if (!nav) return;
  if (window.scrollY > 20) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ====== Mobile menu ======
const menuToggle = $('#menuToggle');
const navLinks = $('#navLinks');

function closeMenu() {
  if (!navLinks || !menuToggle) return;
  navLinks.classList.remove('open');
  menuToggle.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}
function openMenu() {
  if (!navLinks || !menuToggle) return;
  navLinks.classList.add('open');
  menuToggle.classList.add('open');
  menuToggle.setAttribute('aria-expanded', 'true');
}

if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.contains('open');
    if (isOpen) closeMenu(); else openMenu();
  });
}

// Close menu when clicking a nav link
if (navLinks) {
  $$('.nav-link', navLinks).forEach(link => {
    link.addEventListener('click', () => closeMenu());
  });
}

// Close menu on outside click
document.addEventListener('click', (e) => {
  if (!navLinks || !navLinks.classList.contains('open')) return;
  if (nav && nav.contains(e.target)) return;
  closeMenu();
});

// Inject mobile auth buttons into menu (for small screens)
if (navLinks) {
  const mobileAuth = document.createElement('div');
  mobileAuth.className = 'mobile-auth';
  mobileAuth.innerHTML = `
    <a class="btn btn-outline" href="login.html">تسجيل الدخول</a>
    <a class="btn btn-primary" href="register.html">إنشاء حساب</a>
  `;
  navLinks.appendChild(mobileAuth);
}

// ====== Active nav link on scroll ======
const sections = $$('section[id]');
const navAnchors = $$('.nav-link[href^="#"]');
function setActiveLink() {
  let currentId = 'home';
  const offset = 140;
  sections.forEach(sec => {
    const top = sec.offsetTop - offset;
    const bottom = top + sec.offsetHeight;
    if (window.scrollY >= top && window.scrollY < bottom) currentId = sec.id;
  });
  navAnchors.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + currentId);
  });
}
window.addEventListener('scroll', setActiveLink, { passive: true });
setActiveLink();

// ====== Theme toggle ======
const themeToggle = $('#themeToggle');
const themeIcon = $('#themeIcon');
const THEME_KEY = 'bio-platform-theme';

function applyTheme(theme) {
  const dark = theme === 'dark';
  document.body.classList.toggle('dark', dark);
  if (themeIcon) themeIcon.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

function getPreferredTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

applyTheme(getPreferredTheme());

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = document.body.classList.contains('dark') ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });
}

// ====== Counter animation ======
const counters = $$('.stat-num[data-target]');
let countersDone = false;

function animateCounters() {
  if (countersDone) return;
  const statsBlock = $('.hero-stats');
  if (!statsBlock) return;
  const rect = statsBlock.getBoundingClientRect();
  if (rect.top > window.innerHeight - 60) return;

  countersDone = true;
  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-target'), 10) || 0;
    const duration = 1800;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      counter.textContent = value.toLocaleString('en-US');
      if (progress < 1) requestAnimationFrame(tick);
      else counter.textContent = target.toLocaleString('en-US');
    }
    requestAnimationFrame(tick);
  });
}
window.addEventListener('scroll', animateCounters, { passive: true });
window.addEventListener('load', animateCounters);
animateCounters();

// ====== Reveal on scroll ======
function setupReveal() {
  const targets = [
    ...$$('.grade-card'),
    ...$$('.feature-card'),
    ...$$('.about-visual'),
    ...$$('.about-copy'),
    ...$$('.cta-inner'),
    ...$$('.section-head')
  ];
  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
}
setupReveal();

// ====== Back to top ======
const backToTop = $('#backToTop');
window.addEventListener('scroll', () => {
  if (!backToTop) return;
  if (window.scrollY > 600) backToTop.classList.add('show');
  else backToTop.classList.remove('show');
}, { passive: true });
if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ====== Footer year ======
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ====== Smooth anchor offset for fixed nav ======
$$('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const navH = nav ? nav.offsetHeight : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - navH - 10;
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
    closeMenu();
  });
});

