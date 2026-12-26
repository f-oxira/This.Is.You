(() => {
  const front = document.querySelector('#gallery-image');
  const back = document.querySelector('#gallery-next');
  if (!front || !back) return;

  const caption = document.querySelector('#gallery-caption');
  const slides = [
    ['assets/gallery/01_profile_card.png', 'Player profile'],
    ['assets/gallery/09_badges.png', 'Badges & identity tags'],
    ['assets/gallery/02_names_and_pronouns.png', 'Names & pronouns'],
    ['assets/gallery/03_flags.png', 'Flags & identity'],
    ['assets/gallery/04_style.png', 'Make it your style'],
    ['assets/gallery/06_pride_capes.png', 'Capes & expression'],
    ['assets/gallery/08_settings.png', 'Your settings']
  ];

  const progress = document.querySelector('#gallery-progress');
  const privacyShot = document.querySelector('.privacy-shot img');
  let current = 0;
  let showingBack = false;
  let timer = null;
  let busy = false;


  function loadImage(img, src) {
    return new Promise((resolve, reject) => {
      if (img.getAttribute('src') === src && img.complete && img.naturalWidth > 0) {
        resolve();
        return;
      }
      img.onload = () => { img.onload = null; img.onerror = null; resolve(); };
      img.onerror = () => { img.onload = null; img.onerror = null; reject(new Error('Image failed')); };
      img.src = src;
      if (img.complete && img.naturalWidth > 0) {
        img.onload = null;
        img.onerror = null;
        resolve();
      }
    });
  }

  async function advance() {
    if (busy || document.hidden) return;
    busy = true;
    const next = (current + 1) % slides.length;
    const incoming = showingBack ? front : back;
    const outgoing = showingBack ? back : front;
    const [src, label] = slides[next];

    try {
      await loadImage(incoming, src);
    } catch (_) {
      busy = false;
      return;
    }

    incoming.alt = label + ' in This Is You for Minecraft';
    incoming.classList.remove('gallery-spin-in', 'gallery-spin-out');
    outgoing.classList.remove('gallery-spin-in', 'gallery-spin-out');
    void incoming.offsetWidth;
    incoming.classList.add('gallery-spin-in');
    outgoing.classList.add('gallery-spin-out');
    if (incoming === back) {
      incoming.classList.add('is-visible');
      front.classList.add('is-hidden');
    } else {
      incoming.classList.remove('is-hidden');
      back.classList.remove('is-visible');
    }
    window.setTimeout(() => {
      incoming.classList.remove('gallery-spin-in');
      outgoing.classList.remove('gallery-spin-out');
      busy = false;
    }, 900);

    current = next;
    showingBack = !showingBack;
    if (caption) caption.textContent = label;
    if (progress) { progress.classList.remove('run'); void progress.offsetWidth; progress.classList.add('run'); }
  }

  function schedule() {
    if (document.hidden || timer) return;
    timer = window.setTimeout(async () => {
      timer = null;
      await advance();
      schedule();
    }, 2400);
  }

  function stop() {
    window.clearTimeout(timer);
    timer = null;
  }

  if (progress) progress.classList.add('run');
  loadImage(front, slides[0][0]).catch(() => {});
  // The privacy screenshot is loaded normally by the browser.
  schedule();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else schedule();
  });

})();