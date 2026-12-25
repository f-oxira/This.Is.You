(() => {
  const front = document.querySelector('#gallery-image');
  const back = document.querySelector('#gallery-next');
  if (!front || !back) return;
  const caption = document.querySelector('#gallery-caption');
  const slides = [
    ['assets/gallery/01_profile_card.png', 'Player profile'],
    ['assets/gallery/02_names_and_pronouns.png', 'Names & pronouns'],
    ['assets/gallery/03_flags.png', 'Flags & identity'],
    ['assets/gallery/04_style.png', 'Make it your style'],
    ['assets/gallery/06_pride_capes.png', 'Capes & expression'],
    ['assets/gallery/08_settings.png', 'Your settings']
  ];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0, timer = null, showingBack = false;
  slides.forEach(([src]) => { const preload = new Image(); preload.src = src; });
  async function advance() {
    const next = (current + 1) % slides.length;
    const incoming = showingBack ? front : back;
    const outgoing = showingBack ? back : front;
    const [src, label] = slides[next];
    incoming.src = src;
    try { await incoming.decode(); } catch (_) { return; }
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
    }, 760);
    current = next;
    showingBack = !showingBack;
    if (caption) caption.textContent = label;
  }
  function start() {
    if (reducedMotion || document.hidden || timer) return;
    timer = window.setInterval(() => {
      advance();
    }, 2000);
  }
  function stop() {
    window.clearInterval(timer);
    timer = null;
  }
  start();
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
})();