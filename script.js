
/* =========================
   LANGUAGE SWITCH
========================= */

const langToggle = document.getElementById('langToggle');

function setLanguage(lang) {
  const isEnglish = lang === 'en';

  document.documentElement.lang = isEnglish ? 'en' : 'ar';
  document.documentElement.dir = isEnglish ? 'ltr' : 'rtl';

  document.body.classList.toggle('en', isEnglish);

  langToggle.textContent = isEnglish ? '🇬🇧 English' : '🇪🇬 العربية';

  try {
    localStorage.setItem('wedding-lang', lang);
  } catch (error) {
    console.warn('Language preference could not be saved.');
  }
  
  updateCountdown();
}

langToggle.addEventListener('click', () => {
  const current = document.body.classList.contains('en') ? 'en' : 'ar';
  setLanguage(current === 'en' ? 'ar' : 'en');
});

try {
  const savedLanguage = localStorage.getItem('wedding-lang');
  if (savedLanguage === 'en') {
    setLanguage('en');
  }
} catch (error) {
  console.warn('Language preference unavailable.');
}

/* =========================
   ENVELOPE OPENING
========================= */

let envelopeOpened = false;

function openEnvelope() {
  if (envelopeOpened) return;

  envelopeOpened = true;

  const screen = document.getElementById('env-screen');
  const video = document.getElementById('envVideo');
  const music = document.getElementById('bgMusic');
  const hero = document.getElementById('heroVideo');

  function revealInvitation() {
    if (screen.classList.contains('hide')) return;

    screen.classList.add('hide');

    document.getElementById('invitation').classList.add('show');

    document.querySelectorAll('.hero .reveal').forEach(element => {
      element.classList.add('visible');
    });

    if (hero) {
      hero.play().catch(() => {});
    }

    if (music) {
      music.volume = 0.55;
      music.play().catch(() => {});
    }

    setTimeout(() => {
      document.querySelectorAll('#invitation .reveal:not(.visible)')
        .forEach(element => observer.observe(element));
    }, 300);
  }

  if (!video) {
    revealInvitation();
    return;
  }

  video.addEventListener('ended', revealInvitation, { once: true });

  video.addEventListener('error', revealInvitation, { once: true });

  const playPromise = video.play();

  if (playPromise) {
    playPromise.catch(() => {
      revealInvitation();
    });
  }

  // Fallback if the envelope video does not finish.
  setTimeout(revealInvitation, 15000);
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
}, {
  threshold: 0.1
});

document.querySelectorAll('#invitation .reveal').forEach(element => {
  observer.observe(element);
});

/* =========================
   COUNTDOWN
========================= */

const weddingDate = new Date('2026-11-21T19:00:00+02:00');

function updateCountdown() {
    const weddingDate = new Date("2027-01-14T19:00:00");

    const now = new Date();
    const diff = weddingDate - now;

    if (diff <= 0) {
        document.getElementById("wlD").textContent = "0";
        document.getElementById("wlH").textContent = "0";
        document.getElementById("wlM").textContent = "0";
        document.getElementById("wlS").textContent = "0";
        return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    document.getElementById("wlD").textContent = days;
    document.getElementById("wlH").textContent = hours;
    document.getElementById("wlM").textContent = minutes;
    document.getElementById("wlS").textContent = seconds;
}

updateCountdown();
setInterval(updateCountdown, 1000);

/* =========================
   FALLING FLOWER PETALS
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
window.addEventListener('load', () => {
  setTimeout(() => {
    openEnvelope();
  }, 500);
});