(() => {
  const image = document.querySelector('#gallery-image');
  if (!image) return;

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
  let timer;

  slides.slice(1).forEach(([src]) => { const preload = new Image(); preload.src = src; });

  function showNext() {
    current = (current + 1) % slides.length;
    image.classList.add('is-changing');
    window.setTimeout(() => {
      image.src = slides[current][0];
      image.alt = slides[current][1] + ' in This Is You for Minecraft';
      if (caption) caption.textContent = slides[current][1];
      image.classList.remove('is-changing');
    }, 280);
    if (progress) {
      progress.classList.remove('run');
      void progress.offsetWidth;
      progress.classList.add('run');
    }
  }

  if (!reducedMotion) {
    if (progress) progress.classList.add('run');
    timer = window.setInterval(showNext, 3800);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.clearInterval(timer);
      else {
        window.clearInterval(timer);
        timer = window.setInterval(showNext, 3800);
      }
    });
  }
})();