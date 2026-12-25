(() => {
  const front = document.querySelector('#gallery-image');
  const back = document.querySelector('#gallery-next');
  if (!front || !back) return;

  const caption = document.querySelector('#gallery-caption');
  const progress = document.querySelector('#gallery-progress');
  const slides = [
    ['assets/gallery/01_profile_card.png', 'Player profile'],
    ['assets/gallery/02_names_and_pronouns.png', 'Names & pronouns'],
    ['assets/gallery/03_flags.png', 'Flags & identity'],
    ['assets/gallery/04_style.png', 'Make it your style'],
    ['assets/gallery/06_pride_capes.png', 'Capes & expression'],
    ['assets/gallery/08_settings.png', 'Your settings']
  ];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let timer = null;
  let showingBack = false;

  slides.forEach(([src]) => { const preload = new Image(); preload.src = src; });

  function advance() {
    const next = (current + 1) % slides.length;
    const incoming = showingBack ? front : back;
    const outgoing = showingBack ? back : front;
    const [src, label] = slides[next];
    incoming.onload = () => {
      incoming.alt = label + ' in This Is You for Minecraft';
      incoming.classList.add('is-visible');
      outgoing.classList.remove('is-visible');
      current = next;
      showingBack = !showingBack;
      if (caption) caption.textContent = label;
    };
    incoming.src = src;
    if (incoming.complete && incoming.naturalWidth) incoming.onload();
  }

  function start() {
    if (reducedMotion || document.hidden || timer) return;
    if (progress) {
      progress.classList.remove('run');
      void progress.offsetWidth;
      progress.classList.add('run');
    }
    timer = window.setInterval(() => {
      advance();
      if (progress) {
        progress.classList.remove('run');
        void progress.offsetWidth;
        progress.classList.add('run');
      }
    }, 2600);
  }
  function stop() {
    window.clearInterval(timer);
    timer = null;
    if (progress) progress.classList.remove('run');
  }
  if (!reducedMotion) start();
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
})();