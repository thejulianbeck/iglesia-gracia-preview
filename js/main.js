// Menú móvil + fachada ligera de YouTube
(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('menu');
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function () { setOpen(false); });
  }

  // El iframe de YouTube solo se carga al hacer clic (sin cookies hasta entonces).
  document.querySelectorAll('.facade').forEach(function (box) {
    var link = box.querySelector('.facade-link');
    if (!link) return;
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.videoId + '?autoplay=1&rel=0';
      iframe.title = box.dataset.videoTitle || 'Prédica en YouTube';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      box.replaceChildren(iframe);
      iframe.focus();
    });
  });

  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();

// Galerías de ministerios y proyectos (ventana accesible + vista ampliada)
(function () {
  // Pega aquí el enlace del álbum de Google Fotos de cada proyecto para mostrar el botón «Ver álbum completo».
  var PROJECTS = {
    alabanza: {
      googlePhotosUrl: '',
      photos: [
        { src: 'assets/img/alabanza-1350.webp', thumb: 'assets/img/alabanza-800.webp', w: 1350, h: 900, alt: 'Equipo de alabanza de Gracia' },
        { src: 'assets/img/alabanza-g2-1200.webp', thumb: 'assets/img/alabanza-g2-480.webp', w: 1200, h: 800, alt: 'Músicos y cantantes de alabanza durante un tiempo de adoración' },
        { src: 'assets/img/alabanza-g3-1200.webp', thumb: 'assets/img/alabanza-g3-480.webp', w: 1200, h: 800, alt: 'Banda de alabanza de Gracia tocando al aire libre' },
        { src: 'assets/img/alabanza-g4-1200.webp', thumb: 'assets/img/alabanza-g4-480.webp', w: 1200, h: 800, alt: 'Equipo de alabanza en el escenario del auditorio' }
      ]
    },
    faro: {
      googlePhotosUrl: '',
      photos: [
        { src: 'assets/img/faro-de-luz-1400.webp', thumb: 'assets/img/faro-de-luz-800.webp', w: 1400, h: 1050, alt: 'Comunidad de Gracia Faro de Luz' },
        { src: 'assets/img/faro-g2-1200.webp', thumb: 'assets/img/faro-g2-480.webp', w: 1200, h: 800, alt: 'Niños y jóvenes de Gracia Faro de Luz' },
        { src: 'assets/img/faro-g3-1200.webp', thumb: 'assets/img/faro-g3-480.webp', w: 1200, h: 900, alt: 'Reunión de Gracia Faro de Luz' },
        { src: 'assets/img/faro-g4-1200.webp', thumb: 'assets/img/faro-g4-480.webp', w: 1200, h: 800, alt: 'Pastora predicando en el auditorio de Gracia' }
      ]
    },
    latidos: {
      googlePhotosUrl: '',
      photos: [
        { src: 'assets/img/latidos-1350.webp', thumb: 'assets/img/latidos-800.webp', w: 1350, h: 900, alt: 'Participantes de Gracia Latidos en la piscina' },
        { src: 'assets/img/latidos-g2-1200.webp', thumb: 'assets/img/latidos-g2-480.webp', w: 1200, h: 800, alt: 'Nadador de Gracia Latidos en la piscina' },
        { src: 'assets/img/latidos-g3-1200.webp', thumb: 'assets/img/latidos-g3-480.webp', w: 1200, h: 800, alt: 'Participantes de Gracia Latidos compartiendo al aire libre' },
        { src: 'assets/img/latidos-g4-1200.webp', thumb: 'assets/img/latidos-g4-480.webp', w: 1133, h: 1700, alt: 'Llegada de Gracia Latidos' }
      ]
    }
  };

  var dlg = document.getElementById('gallery');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var titleEl = dlg.querySelector('#gallery-title');
  var leadEl = dlg.querySelector('.gallery-lead');
  var descEl = dlg.querySelector('.gallery-desc');
  var grid = dlg.querySelector('.gallery-grid');
  var album = dlg.querySelector('a.gallery-album');
  var pending = dlg.querySelector('.gallery-album.is-pending');
  var lb = dlg.querySelector('.lightbox');
  var lbImg = lb.querySelector('img');
  var lbCount = lb.querySelector('.lightbox-count');
  var current = null, index = 0, opener = null, lastThumb = null;

  function openProject(key, btn) {
    var data = PROJECTS[key];
    var card = btn.closest('.ministry');
    if (!data || !card) return;
    current = data;
    opener = btn;
    titleEl.textContent = card.querySelector('h4').textContent;
    var lead = card.querySelector('.ministry-lead');
    leadEl.textContent = lead ? lead.textContent : '';
    var desc = card.querySelector('p:last-of-type');
    descEl.textContent = desc && desc !== lead ? desc.textContent : '';
    grid.replaceChildren();
    data.photos.forEach(function (ph, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gallery-thumb';
      b.setAttribute('aria-label', 'Ampliar foto ' + (i + 1) + ' de ' + data.photos.length + ': ' + ph.alt);
      var img = document.createElement('img');
      img.src = ph.thumb;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = ph.w; img.height = ph.h;
      b.appendChild(img);
      b.addEventListener('click', function () { openLightbox(i, b); });
      li.appendChild(b);
      grid.appendChild(li);
    });
    var url = (data.googlePhotosUrl || '').trim();
    if (url) { album.href = url; album.hidden = false; pending.hidden = true; }
    else { album.hidden = true; pending.hidden = false; }
    closeLightbox(false);
    dlg.showModal();
    document.documentElement.classList.add('has-modal');
    dlg.querySelector('.gallery-close').focus();
  }

  function show(i) {
    var n = current.photos.length;
    index = (i + n) % n;
    var ph = current.photos[index];
    lbImg.src = ph.src;
    lbImg.alt = ph.alt;
    lbCount.textContent = (index + 1) + ' / ' + n;
  }
  function openLightbox(i, thumb) {
    lastThumb = thumb;
    show(i);
    lb.hidden = false;
    dlg.classList.add('is-zoomed');
    lb.querySelector('.lightbox-close').focus();
  }
  function closeLightbox(refocus) {
    if (lb.hidden) return;
    lb.hidden = true;
    dlg.classList.remove('is-zoomed');
    if (refocus !== false && lastThumb) lastThumb.focus();
  }

  document.querySelectorAll('.ministry-open').forEach(function (btn) {
    btn.addEventListener('click', function () { openProject(btn.dataset.project, btn); });
  });
  dlg.querySelector('.gallery-close').addEventListener('click', function () { dlg.close(); });
  lb.querySelector('.lightbox-close').addEventListener('click', function () { closeLightbox(true); });
  lb.querySelector('.lightbox-prev').addEventListener('click', function () { show(index - 1); });
  lb.querySelector('.lightbox-next').addEventListener('click', function () { show(index + 1); });

  dlg.addEventListener('cancel', function (e) {
    if (!lb.hidden) { e.preventDefault(); closeLightbox(true); }
  });
  dlg.addEventListener('close', function () {
    closeLightbox(false);
    document.documentElement.classList.remove('has-modal');
    if (opener) opener.focus();
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
    tx = null;
  }, { passive: true });
})();

// Movimiento editorial: revelados, líneas doradas, progreso de lectura y parallax suave
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Revelados
  var groups = [
    ['.section-head', 0], ['.schedule-item', 0.1], ['.map-embed', 0], ['.step', 0.12], ['.expect', 0],
    ['.latest', 0], ['.faith-head', 0], ['.faith-text p', 0.08], ['.pastor-lead', 0], ['.pastor', 0.1],
    ['.ministry', 0.12], ['.sermons-grid > *', 0.1]
  ];
  var items = [];
  groups.forEach(function (g) {
    document.querySelectorAll(g[0]).forEach(function (el, i) {
      el.classList.add('reveal');
      if (g[1]) el.style.setProperty('--d', (Math.min(i, 4) * g[1]).toFixed(2) + 's');
      items.push(el);
    });
  });
  var lines = Array.prototype.slice.call(document.querySelectorAll('.steps, .schedule-grid, .subhead'));
  lines.forEach(function (el) { el.classList.add('reveal-line'); });
  var all = items.concat(lines);
  var show = function (el) { el.classList.add('is-in'); };
  if (!('IntersectionObserver' in window) || reduce) {
    all.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px 12% 0px', threshold: 0.01 });
    all.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) show(el);
      else io.observe(el);
    });
    // Respaldo: nada queda invisible (p. ej. saltos por anclas o capturas de página completa)
    window.addEventListener('beforeprint', function () { all.forEach(show); });
    setTimeout(function () {
      all.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 1.2) show(el); });
    }, 2500);
  }

  // Progreso de lectura
  var bar = document.createElement('div');
  bar.className = 'read-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  // Parallax muy suave solo en escritorio con puntero fino
  var parallax = [];
  if (!reduce && window.matchMedia('(pointer: fine) and (min-width: 960px)').matches) {
    ['.hero-media img', '.expect-media img'].forEach(function (sel) {
      var img = document.querySelector(sel);
      if (!img) return;
      img.parentElement.style.overflow = 'hidden';
      parallax.push(img);
    });
  }
  var ticking = false;
  function update() {
    ticking = false;
    var doc = root.scrollHeight - window.innerHeight;
    var p = doc > 0 ? Math.min(1, Math.max(0, window.scrollY / doc)) : 0;
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    parallax.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var center = r.top + r.height / 2 - window.innerHeight / 2;
      var shift = Math.max(-16, Math.min(16, -center * 0.04));
      img.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0) scale(1.06)';
    });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } });
  update();
})();
