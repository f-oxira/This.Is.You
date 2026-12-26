(() => {
  const front = document.querySelector('#gallery-image');
  const back = document.querySelector('#gallery-next');
  if (!front || !back) return;

  const caption = document.querySelector('#gallery-caption');
  const slides = [
    ['https://raw.githubusercontent.com/f-oxira/This-Is-You/main/01_profile_card-2x.png', 'Player profile'],
    ['https://raw.githubusercontent.com/f-oxira/This-Is-You/main/02_names_and_pronouns-2x.png', 'Names & pronouns'],
    ['https://raw.githubusercontent.com/f-oxira/This-Is-You/main/03_flags-2x.png', 'Flags & identity'],
    ['https://raw.githubusercontent.com/f-oxira/This-Is-You/main/04_style-2x.png', 'Make it your style'],
    ['https://raw.githubusercontent.com/f-oxira/This-Is-You/main/05_card_themes-2x.png', 'Profile card themes'],
    ['https://raw.githubusercontent.com/f-oxira/This-Is-You/main/06_pride_capes-2x.png', 'Capes & expression'],
    ['https://raw.githubusercontent.com/f-oxira/This-Is-You/main/07_tags-2x.png', 'Chat tags'],
    ['https://raw.githubusercontent.com/f-oxira/This-Is-You/main/08_settings-2x.png', 'Your settings']
  ];

  const mobile = window.matchMedia('(max-width: 800px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let showingBack = false;
  let timer = null;
  let busy = false;

  function loadImage(img, src) {
    return new Promise((resolve, reject) => {
      if (img.src === src && img.complete && img.naturalWidth > 0) {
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
    if (mobile.matches) {
      // A simple opacity crossfade is more reliable than 3D transforms on phones.
      incoming.classList.remove('gallery-spin-in', 'gallery-spin-out');
      outgoing.classList.remove('gallery-spin-in', 'gallery-spin-out');
      if (incoming === back) {
        incoming.classList.add('is-visible');
        front.classList.add('is-hidden');
      } else {
        incoming.classList.remove('is-hidden');
        back.classList.remove('is-visible');
      }
      window.setTimeout(() => { busy = false; }, reducedMotion ? 50 : 500);
    } else {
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
      }, 760);
    }

    current = next;
    showingBack = !showingBack;
    if (caption) caption.textContent = label;
  }

  function schedule() {
    if (document.hidden || timer) return;
    timer = window.setTimeout(async () => {
      timer = null;
      await advance();
      schedule();
    }, mobile.matches ? 3200 : 2400);
  }

  function stop() {
    window.clearTimeout(timer);
    timer = null;
  }

  schedule();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else schedule();
  });
  mobile.addEventListener?.('change', () => {
    front.classList.remove('gallery-spin-in', 'gallery-spin-out');
    back.classList.remove('gallery-spin-in', 'gallery-spin-out');
  });
})();