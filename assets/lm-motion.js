/* Latitude Marketing: premium scroll motion (smooth scroll, word rise, image reveals, parallax).
   Needs GSAP, ScrollTrigger and Lenis loaded first. Does nothing under prefers-reduced-motion. */
(function () {
  if (window.__lmMotion) return; window.__lmMotion = true;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('lm-motion');
  var css = document.createElement('style');
  css.textContent = 'html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}' +
    '.lm-w{display:inline-block;overflow:hidden;vertical-align:top;padding:0 .02em .1em;margin:0 -.02em -.1em}.lm-wi{display:inline-block;will-change:transform}';
  document.head.appendChild(css);

  /* smooth scroll */
  var lenis = window.Lenis ? new Lenis({ lerp: 0.09, smoothWheel: true }) : null;
  if (lenis) {
    document.documentElement.style.scrollBehavior = 'auto';
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var h = a.getAttribute('href'); if (!h || h.length < 2) return;
        var t = document.querySelector(h); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: -90 });
      });
    });
    window.lmLenis = lenis;
  }

  /* headings: each word rises out of a mask */
  var HEADS = 'h2.display, .proof-header h2, .cta-section h2, [data-lines]';
  document.querySelectorAll(HEADS).forEach(function (el) {
    if (el.dataset.split) return; el.dataset.split = '1';
    var out = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          out.push(/^\s+$/.test(w) ? ' ' : '<span class="lm-w"><span class="lm-wi">' + w + '</span></span>');
        });
      } else if (n.nodeName === 'BR') { out.push('<br>'); }
      else { out.push('<span class="lm-w"><span class="lm-wi">' + n.outerHTML + '</span></span>'); }
    });
    el.innerHTML = out.join('');
    gsap.from(el.querySelectorAll('.lm-wi'), {
      yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.04,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  /* images open from a soft inset and settle from a zoom */
  var REVEAL = '.pj-card, .about-img-inner, .wk-card, .work-card';
  gsap.utils.toArray(REVEAL).forEach(function (el) {
    var r = getComputedStyle(el).borderRadius || '14px';
    var st = { trigger: el, start: 'top 92%', once: true };
    gsap.fromTo(el, { clipPath: 'inset(10% 6% 10% 6% round ' + r + ')' },
      { clipPath: 'inset(0% 0% 0% 0% round ' + r + ')', duration: 1.4, ease: 'expo.out', scrollTrigger: st,
        onComplete: function () { el.style.clipPath = ''; } });
    var m = el.querySelector('.pj-card-img, img, video');
    if (m) gsap.fromTo(m, { scale: 1.18 }, { scale: 1, duration: 1.9, ease: 'expo.out', scrollTrigger: st, clearProps: 'transform' });
  });

  /* gentle parallax inside the founder image */
  gsap.utils.toArray('.about-img-inner video, .about-img-inner img').forEach(function (m) {
    gsap.fromTo(m, { yPercent: -4 }, { yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* big outline numerals rise in as their step comes into view */
  gsap.utils.toArray('.proc-big').forEach(function (n) {
    gsap.fromTo(n, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: 'expo.out',
      scrollTrigger: { trigger: n.parentElement, start: 'top 85%', once: true } });
  });

  /* hero: the brand globe drifts with the pointer and sinks on scroll */
  var globe = document.querySelector('.hero-globe');
  if (globe) {
    var svg = globe.querySelector('.hg-svg'), mono = globe.querySelector('.hg-mono');
    gsap.to(globe, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to(svg, { rotate: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    if (window.matchMedia('(pointer: fine)').matches) {
      var sx = gsap.quickTo(svg, 'x', { duration: 1.4, ease: 'power3.out' }), sy = gsap.quickTo(svg, 'y', { duration: 1.4, ease: 'power3.out' });
      var mx = gsap.quickTo(mono, 'x', { duration: 1.1, ease: 'power3.out' }), my = gsap.quickTo(mono, 'y', { duration: 1.1, ease: 'power3.out' });
      document.querySelector('.hero').addEventListener('pointermove', function (e) {
        var nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        sx(nx * 18); sy(ny * 14); mx(nx * 36); my(ny * 28);
      });
    }
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
