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
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 800px)');
  let current = 0, timer = null, showingBack = false, busy = false;

  async function advance() {
    if (busy || document.hidden) return;
    busy = true;
    const next = (current + 1) % slides.length;
    const incoming = showingBack ? front : back;
    const outgoing = showingBack ? back : front;
    const [src, label] = slides[next];

    // Wait for the large 2x image to be fully decoded before starting the transition.
    incoming.onload = null;
    incoming.onerror = null;
    incoming.src = src;
    try {
      if (typeof incoming.decode === 'function') {
        await incoming.decode();
      } else if (!incoming.complete || !incoming.naturalWidth) {
        await new Promise((resolve, reject) => {
          incoming.onload = resolve;
          incoming.onerror = reject;
        });
      }
      if (!incoming.naturalWidth) throw new Error('Gallery image failed to load');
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
    if (caption) caption.textContent = label;
    current = next;
    showingBack = !showingBack;

    window.setTimeout(() => {
      incoming.classList.remove('gallery-spin-in');
      outgoing.classList.remove('gallery-spin-out');
      busy = false;
    }, mobile.matches ? 520 : 760);
  }

  function start() {
    if (reducedMotion || document.hidden || timer) return;
    timer = window.setTimeout(async function tick() {
      await advance();
      if (!document.hidden) timer = window.setTimeout(tick, 2800);
    }, 2800);
  }
  function stop() {
    window.clearTimeout(timer);
    timer = null;
  }
  start();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
})();