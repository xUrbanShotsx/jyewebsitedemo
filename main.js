(() => {
  gsap.registerPlugin(ScrollTrigger);

  // Smooth scroll
  const lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach(a =>
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      e.preventDefault();
      lenis.scrollTo(id === '#top' ? 0 : id);
    }));

  // Scroll progress bar
  gsap.to('.progress', { scaleX: 1, ease: 'none',
    scrollTrigger: { scrub: 0.2, start: 0, end: 'max' } });

  // Hero title line reveal
  gsap.from('.hero-title .line span', { yPercent: 110, duration: 1.1, stagger: 0.12, ease: 'power4.out', delay: 0.2 });
  gsap.from('.hero-sub, .hero-loc, .scroll-cue', { opacity: 0, y: 20, duration: 1, stagger: 0.15, delay: 0.9 });
  gsap.from('.nav', { opacity: 0, y: -20, duration: 1, delay: 0.5 });

  // Generic reveals
  gsap.utils.toArray('.reveal').forEach(el => {
    gsap.from(el, { opacity: 0, y: 50, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  // Count-up stats
  document.querySelectorAll('[data-count]').forEach(el => {
    const obj = { v: 0 };
    gsap.to(obj, { v: +el.dataset.count, duration: 1.6, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => (el.textContent = Math.round(obj.v) + (el.dataset.suffix || '')) });
  });

  // Stacked project cards: previous card scales back as the next one covers it
  const cards = gsap.utils.toArray('.project');
  cards.forEach((card, i) => {
    if (i === cards.length - 1) return;
    gsap.to(card, { scale: 0.94, opacity: 0.35, ease: 'none',
      scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
  });

  // Particle field that reacts to the cursor
  const cv = document.getElementById('particles');
  const ctx = cv.getContext('2d');
  const mouse = { x: -999, y: -999 };
  let W, H, dots = [];

  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((W * H) / 900);
    dots = Array.from({ length: n }, () => {
      // Denser toward top-left, like a drifting cloud
      const x = Math.pow(Math.random(), 1.6) * W * 0.8;
      const y = Math.pow(Math.random(), 1.2) * H;
      return { x, y, ox: x, oy: y, vx: 0, vy: 0, r: Math.random() * 1.2 + 0.6,
               c: Math.random() < 0.8 ? '#3fc8ff' : '#ffffff' };
    });
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      const dx = d.x - mouse.x, dy = d.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 110) {
        const f = (110 - dist) / 110;
        d.vx += (dx / dist) * f * 2.2;
        d.vy += (dy / dist) * f * 2.2;
      }
      d.vx += (d.ox - d.x) * 0.02; d.vy += (d.oy - d.y) * 0.02;
      d.vx *= 0.88; d.vy *= 0.88;
      d.x += d.vx; d.y += d.vy;
      ctx.fillStyle = d.c;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  cv.parentElement.addEventListener('mousemove', e => {
    const r = cv.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  cv.parentElement.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });
  addEventListener('resize', build);
  build();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) frame();
  else frame();

  // Testimonial carousel (auto-advances, pauses on hover, dots to jump)
  const quotes = [...document.querySelectorAll('#carousel .quote')];
  const dotsEl = document.getElementById('dots');
  let cur = 0, timer;
  const dotBtns = quotes.map((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Show review ' + (i + 1));
    b.addEventListener('click', () => { show(i); restart(); });
    dotsEl.appendChild(b);
    return b;
  });
  function show(i) {
    cur = (i + quotes.length) % quotes.length;
    quotes.forEach((q, n) => q.classList.toggle('active', n === cur));
    dotBtns.forEach((b, n) => b.classList.toggle('on', n === cur));
  }
  function restart() { clearInterval(timer); timer = setInterval(() => show(cur + 1), 6000); }
  const car = document.getElementById('carousel');
  car.addEventListener('mouseenter', () => clearInterval(timer));
  car.addEventListener('mouseleave', restart);
  show(0); restart();

  // Quote form: no backend yet, so open the visitor's email app with the details filled in
  document.getElementById('quoteForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body = `Name: ${f.get('name')}\nPhone: ${f.get('phone')}\nSuburb: ${f.get('suburb')}\nService: ${f.get('service')}\n\n${f.get('message')}`;
    location.href = 'mailto:hello@example.com.au?subject=' + encodeURIComponent('Quote request: ' + f.get('service')) + '&body=' + encodeURIComponent(body);
  });
})();
