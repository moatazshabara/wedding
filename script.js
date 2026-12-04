const IS_WEB = /^https?:$/.test(location.protocol);
const INVITE = {
 invitationId: '883e949b-93af-4199-9545-da0e8a033e14',
 shareUrl: IS_WEB ? location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '') : 'https://moatazesraa.runasp.net/',
 weddingDate: '2027-01-14T19:00:00+02:00',
 calStart: '20270114T170000Z',
 calEnd: '20270114T200000Z',
 locationUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('نادي القوات المسلحة رأس البر دمياط'),
 year: 2027, month: 0, day: 14
};
const COPY = {
 copied:'تم نسخ رابط الدعوة!',
 shareText:'يسعدنا دعوتكم لحفل زفاف معتز وإسراء، الخميس ١٤ يناير ٢٠٢٧، الساعة ٧ مساءً، قاعة ماري مي نادي القوات المسلحة، رأس البر. بحضوركم تتم فرحتنا ♥'
};
const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);
let currentLang = 'ar';
let heartInterval = null;
let opened = false;
let resumeTimer = null;
let autoScrollFrame = null;
let scrollPosition = 0;
let scrollLastTime = null;
let isTouching = false;
let userPausedUntil = 0;
const t = () => currentLang === 'en' ? ENGLISH_COPY : COPY;

const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

/* =========================
   LANGUAGE SWITCH
========================= */
function setLanguage(lang) {
  const en = lang === 'en';
  document.documentElement.lang = en ? 'en' : 'ar';
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  document.body.classList.toggle('en', en);
  $('langCurrent').textContent = en ? 'English' : 'العربية';
  $('langToggle').title = en ? 'العربية' : 'English';
  store.set('wedding-lang', lang);
}
function toggleLanguage() {
  setLanguage(document.body.classList.contains('en') ? 'ar' : 'en');
}
if (store.get('wedding-lang') === 'en') setLanguage('en');

/* =========================
   DARK / LIGHT THEME
========================= */
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  $('themeToggle').setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  store.set('wedding-theme', theme);
}
function toggleTheme() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  setTheme(dark ? 'light' : 'dark');
}
setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

/* =========================
   BACKGROUND MUSIC
   Browsers only allow audio.play() after a real user gesture
   (tap / click / key). Playing it from a timer or after the video
   ends is blocked, so we start it inside the tap itself and
   retry on any later gesture if it was paused.
========================= */
const music = $('bgMusic');
const musicBtn = $('musicToggle');
let envelopeOpened = false;
let userPaused = false;

function updateMusicBtn() {
  musicBtn.textContent = (!music.paused && !userPaused) ? '🔊' : '🔇';
}
function startMusic() {
  if (!music || userPaused) return;
  music.volume = 0.55;
  const p = music.play();
  if (p && p.then) p.then(updateMusicBtn).catch(updateMusicBtn);
}
function toggleMusic() {
  if (music.paused) { userPaused = false; startMusic(); }
  else { userPaused = true; music.pause(); }
  updateMusicBtn();
}
['pointerdown', 'touchend', 'keydown'].forEach(evt =>
  document.addEventListener(evt, () => {
    if (envelopeOpened && music.paused && !userPaused) startMusic();
  }, { passive: true })
);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.pause();
  else if (envelopeOpened && !userPaused) startMusic();
});
music.addEventListener('play', updateMusicBtn);
music.addEventListener('pause', updateMusicBtn);

/* =========================
   ENVELOPE OPENING
========================= */
function openEnvelope() {
  if (envelopeOpened) return;
  envelopeOpened = true;

  const screen = $('env-screen');
  const video = $('envVideo');
  const hero = $('heroVideo');

  screen.classList.add('tapped');
  musicBtn.hidden = false;
  startMusic(); // inside the tap = allowed by the browser

  function revealInvitation() {
    if (screen.classList.contains('hide')) return;
    screen.classList.add('hide');
    $('invitation').classList.add('show');
    if (hero) hero.play().catch(() => {});
  }

  if (!video) return revealInvitation();

  video.addEventListener('ended', revealInvitation, { once: true });
  video.addEventListener('error', revealInvitation, { once: true });
  const p = video.play();
  if (p && p.catch) p.catch(revealInvitation);
  setTimeout(revealInvitation, 15000); // fallback
}

/* =========================
   SCROLL REVEAL
========================= */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('#invitation .reveal').forEach(el => observer.observe(el));

/* =========================
   COUNTDOWN (Egypt time, UTC+2 in January)
========================= */
const weddingDate = new Date('2027-01-14T19:00:00+02:00');

function updateCountdown() {
  const diff = Math.max(0, weddingDate - new Date());
  $('wlD').textContent = Math.floor(diff / 86400000);
  $('wlH').textContent = Math.floor(diff / 3600000) % 24;
  $('wlM').textContent = Math.floor(diff / 60000) % 60;
  $('wlS').textContent = Math.floor(diff / 1000) % 60;
}
updateCountdown();
setInterval(updateCountdown, 1000);

/* =========================
   FALLING PETALS
========================= */
(function createPetals() {
  const flowers = ['🌸', '🌷', '🌹'];
  const count = window.innerWidth < 768 ? 8 : 20;
  for (let i = 0; i < count; i++) {
    const petal = document.createElement('div');
    petal.className = 'petal';
    petal.textContent = flowers[i % flowers.length];
    petal.style.left = Math.random() * 100 + '%';
    petal.style.fontSize = (10 + Math.random() * 10) + 'px';
    petal.style.animationDuration = (10 + Math.random() * 12) + 's';
    petal.style.animationDelay = (Math.random() * 15) + 's';
    document.body.appendChild(petal);
  }
})();
