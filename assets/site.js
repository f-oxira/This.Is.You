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

  const processedImages = new Map();

  function prepareScreenshot(src) {
    if (processedImages.has(src)) return processedImages.get(src);
    const task = new Promise((resolve, reject) => {
      const source = new Image();
      source.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = source.naturalWidth;
          canvas.height = source.naturalHeight;
          const context = canvas.getContext('2d', { willReadFrequently: true });
          if (!context) { resolve(src); return; }
          context.drawImage(source, 0, 0);
          const frame = context.getImageData(0, 0, canvas.width, canvas.height);
          const { data, width, height } = frame;
          const visited = new Uint8Array(width * height);
          const queue = new Int32Array(width * height);
          let head = 0, tail = 0;
          const isEdgeBlack = (pixel) => {
            const p = pixel * 4;
            return data[p + 3] > 0 && data[p] < 18 && data[p + 1] < 18 && data[p + 2] < 18;
          };
          const add = (pixel) => {
            if (!visited[pixel] && isEdgeBlack(pixel)) {
              visited[pixel] = 1;
              queue[tail++] = pixel;
            }
          };
          for (let x = 0; x < width; x++) {
            add(x);
            add((height - 1) * width + x);
          }
          for (let y = 0; y < height; y++) {
            add(y * width);
            add(y * width + width - 1);
          }
          const rose = [[185,120,130],[212,154,158],[169,104,120]];
          const mix = (a,b,t) => Math.round(a + (b-a) * t);
          while (head < tail) {
            const pixel = queue[head++];
            const x = pixel % width, y = Math.floor(pixel / width);
            const t = Math.min(1, (x / Math.max(1,width-1)) * .72 + (y / Math.max(1,height-1)) * .28);
            const a = t < .5 ? rose[0] : rose[1];
            const b = t < .5 ? rose[1] : rose[2];
            const local = t < .5 ? t * 2 : (t - .5) * 2;
            const p = pixel * 4;
            data[p] = mix(a[0],b[0],local);
            data[p+1] = mix(a[1],b[1],local);
            data[p+2] = mix(a[2],b[2],local);
            if (x > 0) add(pixel - 1);
            if (x + 1 < width) add(pixel + 1);
            if (y > 0) add(pixel - width);
            if (y + 1 < height) add(pixel + width);
          }
          context.putImageData(frame, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } catch (_) { resolve(src); }
      };
      source.onerror = () => reject(new Error('Image failed'));
      source.crossOrigin = 'anonymous';
      source.src = src;
    });
    processedImages.set(src, task);
    return task;
  }

  async function loadImage(img, src) {
    const prepared = await prepareScreenshot(src);
    return new Promise((resolve, reject) => {
      if (img.src === prepared && img.complete && img.naturalWidth > 0) {
        resolve();
        return;
      }
      img.onload = () => { img.onload = null; img.onerror = null; resolve(); };
      img.onerror = () => { img.onload = null; img.onerror = null; reject(new Error('Image failed')); };
      img.src = prepared;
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
  if (privacyShot) loadImage(privacyShot, 'assets/gallery/10_privacy.png').catch(() => {});
  schedule();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else schedule();
  });

})();