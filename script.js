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
  copied: 'تم نسخ رابط الدعوة!',
  failed: 'تعذّر النسخ، انسخ الرابط يدويًا',
  shareText: 'يسعدنا دعوتكم لحفل زفاف معتز وإسراء، الخميس ١٤ يناير ٢٠٢٧، الساعة ٧ مساءً، قاعة ماري مي نادي القوات المسلحة، رأس البر. بحضوركم تتم فرحتنا ♥'
};
const ENGLISH_COPY = {
  copied: 'Invitation link copied!',
  failed: 'Could not copy, please copy the link manually',
  shareText: 'We are delighted to invite you to the wedding of Moataz & Israa, Thursday 14 January 2027, 7 PM, Ras El Bar. Your presence completes our joy ♥'
};
const tx = () => document.body.classList.contains('en') ? ENGLISH_COPY : COPY;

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
  buildShareLinks();
}
function toggleLanguage() {
  setLanguage(document.body.classList.contains('en') ? 'ar' : 'en');
}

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
   SHARE (WhatsApp / Facebook / Telegram / Copy)
========================= */
function buildShareLinks() {
  const url = INVITE.shareUrl;
  const msg = tx().shareText;
  const wa = $('whatsappShare'), fb = $('facebookShare'), tg = $('telegramShare');
  if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(url + '\n\n' + msg);
  if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  if (tg) tg.href = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(msg);
}

let shareStatusTimer = null;
function showShareStatus(text) {
  const el = $('shareStatus');
  if (!el) return;
  el.textContent = text;
  clearTimeout(shareStatusTimer);
  shareStatusTimer = setTimeout(() => { el.textContent = ''; }, 3500);
}
async function copyInviteLink() {
  const url = INVITE.shareUrl;
  let ok = false;
  try {
    await navigator.clipboard.writeText(url);
    ok = true;
  } catch (e) {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      ta.remove();
    } catch (e2) { ok = false; }
  }
  showShareStatus(ok ? tx().copied : tx().failed);
}
$('copyShare').addEventListener('click', copyInviteLink);

if (store.get('wedding-lang') === 'en') setLanguage('en'); else buildShareLinks();

/* =========================
   BACKGROUND MUSIC
   Browsers only allow audio.play() after a real user gesture
   (tap / click / key), so we start it inside the tap itself and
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
   AUTO SCROLL
   Starts after the invitation is revealed. Any touch / wheel / key /
   click pauses it, and it resumes by itself after a short idle time.
   Stops when it reaches the bottom.
========================= */
const AUTO_SCROLL_SPEED = 38;      // pixels per second (raise for faster)
const AUTO_SCROLL_START_DELAY = 1800;
const AUTO_SCROLL_IDLE_RESUME = 3500;

let autoScrollFrame = null;
let autoScrollActive = false;
let scrollPosition = 0;
let scrollLastTime = null;
let isTouching = false;
let userPausedUntil = 0;

function pauseAutoScroll() {
  userPausedUntil = performance.now() + AUTO_SCROLL_IDLE_RESUME;
  scrollLastTime = null;
}
function autoScrollStep(now) {
  if (!autoScrollActive) return;

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

  if (isTouching || now < userPausedUntil) {
    scrollPosition = window.scrollY;   // follow the user's own position
    scrollLastTime = null;
  } else {
    if (scrollLastTime === null) {
      scrollLastTime = now;
      scrollPosition = window.scrollY;
    }
    const dt = Math.min((now - scrollLastTime) / 1000, 0.1);
    scrollLastTime = now;
    scrollPosition += AUTO_SCROLL_SPEED * dt;

    if (scrollPosition >= maxScroll - 1) {
      window.scrollTo({ top: maxScroll, behavior: 'instant' });
      stopAutoScroll();               // reached the end
      return;
    }
    window.scrollTo({ top: scrollPosition, behavior: 'instant' });
  }
  autoScrollFrame = requestAnimationFrame(autoScrollStep);
}
function startAutoScroll() {
  if (autoScrollActive) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  autoScrollActive = true;
  scrollPosition = window.scrollY;
  scrollLastTime = null;
  autoScrollFrame = requestAnimationFrame(autoScrollStep);
}
function stopAutoScroll() {
  autoScrollActive = false;
  if (autoScrollFrame) cancelAnimationFrame(autoScrollFrame);
  autoScrollFrame = null;
  scrollLastTime = null;
}
window.addEventListener('touchstart', () => { isTouching = true; pauseAutoScroll(); }, { passive: true });
window.addEventListener('touchend', () => { isTouching = false; pauseAutoScroll(); }, { passive: true });
window.addEventListener('touchcancel', () => { isTouching = false; pauseAutoScroll(); }, { passive: true });
['wheel', 'keydown', 'mousedown'].forEach(evt =>
  window.addEventListener(evt, pauseAutoScroll, { passive: true })
);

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
    setTimeout(startAutoScroll, AUTO_SCROLL_START_DELAY);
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
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* =========================
   COUNTDOWN (Egypt time, UTC+2 in January)
========================= */
const weddingDate = new Date(INVITE.weddingDate);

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
