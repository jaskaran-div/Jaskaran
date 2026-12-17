(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Ring cards (built from data) ---------- */
  const ringData = [
    { k: 'LMS', t: 'Platform', d: 'Courses, progress and payments', c: 'signal' },
    { k: 'HRMS', t: 'Internal', d: 'Employee records and HR work', c: 'white' },
    { k: 'RN', t: 'Mobile', d: 'React Native apps that share the web APIs', c: 'blue' },
    { k: 'API', t: 'Backend', d: 'REST APIs with auth and data flow', c: 'steel' },
    { k: 'AWS', t: 'Cloud', d: 'EC2 servers, S3 storage, deploys', c: 'paper' },
    { k: 'Trek', t: 'Eco Explorers', d: 'Trek publishing with an admin dashboard', c: 'signal' },
    { k: 'Redis', t: 'Performance', d: 'Caching in front of PostgreSQL', c: 'steel' },
    { k: 'Pay', t: 'Integrations', d: 'Payment gateways and third-party services', c: 'white' },
    { k: 'Next', t: 'Websites', d: 'AevoLabs and Apex InfoTech sites', c: 'blue' },
    { k: 'WP', t: 'WordPress', d: 'Elementor builds, PHP and site speed', c: 'white' },
    { k: 'CI/CD', t: 'Delivery', d: 'Pipelines and production releases', c: 'paper' },
  ];
  const wheel = $('#wheel');
  if (wheel) {
    const n = ringData.length;
    wheel.innerHTML = ringData.map((r, i) => `
      <div class="rcard rcard--${r.c}" style="--a:${(360 / n) * i}deg">
        ${r.c === 'signal' || r.c === 'blue' ? '<span class="rcard__shape"></span>' : ''}
        <div class="rcard__top"><span>${r.t}</span></div>
        <div style="position:relative">
          <div class="rcard__k">${r.k}</div>
          <p class="rcard__d">${r.d}</p>
        </div>
      </div>`).join('');

    const sizeRing = () => {
      const w = Math.max(130, Math.min(250, window.innerWidth * 0.17));
      const r = (w / (2 * Math.tan(Math.PI / n))) * 1.14;
      wheel.style.setProperty('--card-w', w + 'px');
      wheel.style.setProperty('--r', r + 'px');
    };
    sizeRing();
    window.addEventListener('resize', sizeRing);
  }

  /* ---------- Hero wheel: cards turn on their own, right to left ---------- */
  const fanData = [
    { k: 'JS', d: 'Software developer based in Faridabad', c: 'me' },
    { k: 'RN', d: 'React Native apps on shared web APIs', c: 'white' },
    { k: 'AWS', d: 'EC2 servers, S3 storage and deploys', c: 'blue' },
    { k: 'HRMS', d: 'Employee records and HR tools', c: 'paper' },
    { k: 'Redis', d: 'Caching for faster responses', c: 'signal' },
    { k: 'Trek', d: 'Trek publishing with an admin dashboard', c: 'black' },
    { k: 'Next', d: 'Fast, SEO-friendly client websites', c: 'white' },
    { k: 'WP', d: 'WordPress and Elementor sites', c: 'paper' },
    { k: 'SEO', d: 'SEO, AEO and GEO for search and AI answers', c: 'signal' },
    { k: 'CI/CD', d: 'Pipelines and production releases', c: 'blue' },
    { k: 'API', d: 'REST APIs with auth and payments', c: 'black' },
    { k: 'LMS', d: 'Courses, lessons and progress tracking', c: 'signal' },
  ];
  const fan = $('#fan');
  if (fan) {
    fan.innerHTML = fanData.map((f) => `
      <div class="fcard fcard--${f.c}" tabindex="0">
        <div class="fcard__in">
          <span class="fcard__k">${f.k}</span>
          <span class="fcard__d">${f.d}</span>
        </div>
      </div>`).join('');
    const fcards = $$('.fcard', fan);
    const n = fcards.length;
    let step = window.innerWidth < 900 ? 20 : 15;
    window.addEventListener('resize', () => { step = window.innerWidth < 900 ? 20 : 15; });
    let offset = 0;              // degrees
    let speed = reduce ? 0 : 7;  // degrees per second
    let target = speed;
    let held = null;
    let visible = true;
    let last = performance.now();

    fcards.forEach((card) => {
      const on = () => { held = card; target = 0; };
      const off = () => { if (held === card) held = null; target = reduce ? 0 : 7; };
      card.addEventListener('mouseenter', on);
      card.addEventListener('mouseleave', off);
      card.addEventListener('focus', on);
      card.addEventListener('blur', off);
    });

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(fan);

    const place = () => {
      const span = n * step;
      const half = span / 2;
      fcards.forEach((card, i) => {
        const t = ((i * step - offset + half) % span + span) % span; // 0..span, grows over time
        const a = half - t; // enters at the right edge, leaves at the left
        const edge = Math.abs(a) / half;
        card.style.transform = `rotate(${a}deg)`;
        card.style.opacity = edge > 0.82 ? Math.max(0, (1 - edge) / 0.18) : 1;
        card.style.zIndex = card === held ? 200 : 100 - Math.round(Math.abs(a));
      });
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      speed += (target - speed) * Math.min(1, dt * 6);
      if (visible) {
        offset -= speed * dt;
        place();
      }
      requestAnimationFrame(tick);
    };
    place();
    requestAnimationFrame(tick);
  }

  /* ---------- Experience accordion ---------- */
  $$('.exp__row').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.exp__item');
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 520);
    });
  });

  /* ---------- Statement: split into words ---------- */
  const statement = $('[data-words]');
  if (statement) {
    statement.innerHTML = statement.textContent.trim().split(/\s+/)
      .map((w) => `<span class="w">${w}</span>`).join(' ');
  }

  /* ---------- Marquee: duplicate content ---------- */
  $$('.marquee__track').forEach((t) => { t.innerHTML += t.innerHTML + t.innerHTML; });

  const loader = $('.loader');

  if (!hasGsap || reduce) {
    if (loader) loader.remove();
    $$('.statement__text .w').forEach((w) => (w.style.color = 'inherit'));
    return;
  }

  /* ================= Motion ================= */
  gsap.registerPlugin(ScrollTrigger);

  let lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 1.4 });
      else window.scrollTo({ top: target === 0 ? 0 : target.offsetTop, behavior: 'smooth' });
    });
  });

  /* ---------- Loader + hero intro (the one orchestrated moment) ---------- */
  gsap.set('.fan', { yPercent: 70 });
  gsap.set('.slice, .hero__row', { yPercent: 60, opacity: 0 });
  gsap.set('.hero__block', { scaleY: 0 });
  gsap.set('.orb', { scale: 0 });

  const counter = { v: 0 };
  const num = $('.loader__num');
  const intro = gsap.timeline({ onComplete: () => { lenis && lenis.start(); loader && loader.remove(); } });
  intro
    .to(counter, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: () => (num.textContent = Math.round(counter.v)) })
    .to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' })
    .to('.hero__block', { scaleY: 1, duration: 1.1, ease: 'expo.out' }, '-=0.35')
    .to('.slice', { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out' }, '<0.1')
    .fromTo('.slice', { '--off': '0.6em' }, { '--off': '0.06em', duration: 1.4, ease: 'expo.out' }, '<')
    .to('.hero__row', { yPercent: 0, opacity: 1, duration: 1, ease: 'expo.out' }, '<0.15')
    .to('.fan', { yPercent: 0, duration: 1.2, ease: 'expo.out' }, '<0.1')
    .to('.orb', { scale: 1, duration: 1, ease: 'back.out(2)', stagger: 0.1 }, '<0.2');

  /* ---------- Hero scroll ---------- */
  const heroTl = gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
  heroTl
    .fromTo('.slice', { '--off': '0.06em', '--wdth': 125 }, { '--off': '0.9em', '--wdth': 70, ease: 'none', immediateRender: false }, 0)
    .to('.fan', { y: -120, ease: 'none' }, 0)
    .to('.hero__block', { scaleY: 1.6, ease: 'none' }, 0);
  $$('.orb').forEach((o) => {
    heroTl.to(o, { y: () => -260 * parseFloat(o.dataset.depth), ease: 'none' }, 0);
  });

  /* ---------- Statement word reveal ---------- */
  gsap.to('.statement__text .w', {
    color: '#000',
    stagger: 0.1,
    ease: 'none',
    scrollTrigger: { trigger: '.statement__text', start: 'top 80%', end: 'bottom 45%', scrub: true },
  });

  /* ---------- Ring: pinned, scroll turns the wheel ---------- */
  if (wheel) {
    gsap.set(wheel, { rotationX: -12, rotationY: 0 });
    gsap.timeline({
      scrollTrigger: { trigger: '.ring', start: 'top top', end: '+=260%', pin: true, scrub: 1 },
    })
      .to(wheel, { rotationY: -360, ease: 'none' }, 0)
      .fromTo('.ring__title', { yPercent: 0, scale: 1 }, { yPercent: -30, scale: 0.88, ease: 'none' }, 0)
      .fromTo('.ring__scene', { scale: 0.72 }, { scale: 0.9, ease: 'none' }, 0);
  }

  /* ---------- Work: slides tilt back as the next one stacks on ---------- */
  const slides = $$('.slide');
  slides.forEach((slide, i) => {
    const next = slides[i + 1];
    if (!next) return;
    gsap.to(slide, {
      scale: 0.92,
      rotationX: 10,
      '--dim': 0.35,
      ease: 'power1.in',
      scrollTrigger: { trigger: next, start: 'top 75%', end: 'top 9%', scrub: true },
    });
  });

  /* ---------- Process words slide in ---------- */
  $$('.process__w').forEach((w, i) => {
    gsap.fromTo(w, { xPercent: i % 2 ? -18 : 18 }, {
      xPercent: 0, ease: 'none',
      scrollTrigger: { trigger: w, start: 'top bottom', end: 'top 50%', scrub: true },
    });
  });

  /* ---------- Stack marquee tied to scroll ---------- */
  $$('.marquee').forEach((m) => {
    const dir = Number(m.dataset.dir);
    const track = $('.marquee__track', m);
    gsap.fromTo(track, { xPercent: dir < 0 ? 0 : -33 }, {
      xPercent: dir < 0 ? -33 : 0, ease: 'none',
      scrollTrigger: { trigger: '.tech', start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  /* ---------- Contact headline ---------- */
  gsap.fromTo('.contact__line:first-child', { xPercent: -25 }, {
    xPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 20%', scrub: true },
  });
  gsap.fromTo('.contact__line--r', { xPercent: 25 }, {
    xPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 20%', scrub: true },
  });

  /* ---------- Nav colour follows the section under it ---------- */
  const nav = $('.nav');
  const darks = $$('.ring, .process, .slide--black, .slide--blue');
  gsap.ticker.add(() => {
    let light = false;
    for (const el of darks) {
      const r = el.getBoundingClientRect();
      if (r.top <= 30 && r.bottom >= 30 && r.left <= 60) { light = true; break; }
    }
    nav.classList.toggle('is-light', light);
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
