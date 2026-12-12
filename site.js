(function () {
  'use strict';

  var root = document.documentElement;
  var site = document.querySelector('.ss-site');
  if (!site) return;

  var motion = site.getAttribute('data-motion') || 'off';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var supportsScrollTimeline = Boolean(
    window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')
  );
  var header = document.querySelector('.ss-header');
  var heroMedia = document.querySelector('.ss-hero-media');
  var progress = document.createElement('div');
  progress.className = 'ss-scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);

  var ticking = false;

  function update() {
    ticking = false;
    var scrollTop = window.scrollY || window.pageYOffset || 0;
    var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    var ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

    progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';

    if (header && !header.classList.contains('ss-header-static')) {
      header.classList.toggle('is-scrolled', scrollTop > 12);
    }

    if (heroMedia && motion !== 'off' && !reduceMotion && window.innerWidth > 900) {
      var offset = Math.min(scrollTop, 720) * 0.032;
      heroMedia.style.transform = 'translate3d(0, ' + offset.toFixed(2) + 'px, 0)';
    }
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();

  if (motion !== 'off' && !reduceMotion && !supportsScrollTimeline) {
    root.classList.add('ss-reveal-fallback');
    var revealItems = Array.prototype.slice.call(document.querySelectorAll('.ss-reveal'));

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
      );
      revealItems.forEach(function (item) {
        observer.observe(item);
      });
    } else {
      revealItems.forEach(function (item) {
        item.classList.add('is-visible');
      });
    }
  }

  var galleryImages = Array.prototype.slice.call(
    document.querySelectorAll('.ss-gallery-item img')
  );
  if (galleryImages.length === 0) return;

  var lightbox = document.createElement('div');
  lightbox.className = 'ss-lightbox';
  lightbox.hidden = true;
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Visualizar imagem');
  lightbox.innerHTML =
    '<button type="button" class="ss-lightbox-close" aria-label="Fechar imagem">&times;</button>' +
    '<img alt="">' +
    '<p></p>';
  document.body.appendChild(lightbox);

  var lightboxImage = lightbox.querySelector('img');
  var lightboxCaption = lightbox.querySelector('p');
  var closeButton = lightbox.querySelector('.ss-lightbox-close');
  var lastFocus = null;

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('ss-lightbox-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  function openLightbox(image) {
    if (!lightboxImage || !lightboxCaption || !closeButton) return;
    var figure = image.closest('.ss-gallery-item');
    var caption = figure && figure.querySelector('figcaption');
    lastFocus = document.activeElement;
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || '';
    lightboxCaption.textContent = caption ? caption.textContent.trim() : '';
    lightboxCaption.hidden = !lightboxCaption.textContent;
    lightbox.hidden = false;
    document.body.classList.add('ss-lightbox-open');
    closeButton.focus();
  }

  galleryImages.forEach(function (image) {
    image.setAttribute('tabindex', '0');
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', 'Ampliar imagem');
    image.addEventListener('click', function () {
      openLightbox(image);
    });
    image.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openLightbox(image);
    });
  });

  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox || (event.target.closest && event.target.closest('.ss-lightbox-close'))) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });
})();
