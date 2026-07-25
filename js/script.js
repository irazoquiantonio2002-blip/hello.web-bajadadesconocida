document.addEventListener('DOMContentLoaded', function () {
  var WHATSAPP_NUMBER = '526121576523';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Loader de marca + video principal */
  var pageLoader = document.getElementById('page-loader');
  var heroVideo = document.querySelector('[data-hero-video]');
  var loaderShownAt = Date.now();
  var loaderDismissed = false;

  var hideLoader = function () {
    if (!pageLoader || loaderDismissed) return;
    loaderDismissed = true;

    var minimumTime = reduceMotion.matches ? 0 : 600;
    var wait = Math.max(0, minimumTime - (Date.now() - loaderShownAt));

    window.setTimeout(function () {
      pageLoader.classList.add('is-hidden');
      window.setTimeout(function () {
        if (pageLoader && pageLoader.parentNode) {
          pageLoader.parentNode.removeChild(pageLoader);
        }
      }, 650);
    }, wait);
  };

  var syncHeroPlayback = function () {
    if (!heroVideo) return;

    heroVideo.defaultMuted = true;
    heroVideo.muted = true;

    if (reduceMotion.matches || document.hidden) {
      heroVideo.pause();
      return;
    }

    var playPromise = heroVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {
        /* El póster permanece como respaldo si el navegador bloquea autoplay. */
      });
    }
  };

  if (heroVideo) {
    if (reduceMotion.matches) {
      heroVideo.pause();
      hideLoader();
    } else if (heroVideo.readyState >= 3) {
      hideLoader();
      syncHeroPlayback();
    } else {
      heroVideo.addEventListener('canplay', function () {
        hideLoader();
        syncHeroPlayback();
      }, { once: true });
      heroVideo.addEventListener('error', hideLoader, { once: true });
    }
  } else if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader, { once: true });
  }

  window.setTimeout(hideLoader, 4500);

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', function () {
      syncHeroPlayback();
      if (reduceMotion.matches) hideLoader();
    });
  } else if (typeof reduceMotion.addListener === 'function') {
    reduceMotion.addListener(syncHeroPlayback);
  }

  document.addEventListener('visibilitychange', syncHeroPlayback);

  /* Header sticky */
  var header = document.querySelector('.header');
  var onScroll = function () {
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
    var backTop = document.querySelector('.fab-top');
    if (backTop) {
      backTop.classList.toggle('is-visible', window.scrollY > 600);
    }
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Menu móvil */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('is-open');
      document.body.classList.toggle('nav-locked');
      toggle.setAttribute('aria-expanded', nav.classList.contains('is-open'));
    });

    /* Acordeón de submenús en móvil */
    document.querySelectorAll('.has-dropdown > .nav-link').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (window.innerWidth <= 1024) {
          e.preventDefault();
          var parent = link.parentElement;
          document.querySelectorAll('.has-dropdown.is-open').forEach(function (open) {
            if (open !== parent) open.classList.remove('is-open');
          });
          parent.classList.toggle('is-open');
        }
      });
    });

    /* Cerrar menú móvil al elegir un enlace final */
    document.querySelectorAll('.nav a:not(.has-dropdown > .nav-link)').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        document.body.classList.remove('nav-locked');
      });
    });
  }

  /* Scroll reveal */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Botones "Reservar por WhatsApp" con mensaje prellenado */
  document.querySelectorAll('[data-whatsapp-tour]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var tour = btn.getAttribute('data-whatsapp-tour');
      var msg = 'Hola Baja Desconocida, quiero cotizar/reservar: ' + tour + '. Podrian darme mas informacion?';
      window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
    });
  });

  /* Formulario de contacto -> arma mensaje de WhatsApp */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#f-name').value.trim();
      var phone = form.querySelector('#f-phone').value.trim();
      var interest = form.querySelector('#f-interest').value;
      var message = form.querySelector('#f-message').value.trim();

      var msg = 'Hola Baja Desconocida, soy ' + name + '.' +
        (interest ? ' Me interesa: ' + interest + '.' : '') +
        (message ? ' ' + message : '') +
        (phone ? ' Mi telefono de contacto es ' + phone + '.' : '');

      window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
      form.reset();
    });
  }

  /* Año dinámico en footer */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
