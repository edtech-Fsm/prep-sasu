/* Image carousels like the Google Sites ones: arrows on hover, dots, swipe, captions. */
(function () {
  var PREV = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30.83 32.67l-9.17-9.17 9.17-9.17L28 11.5l-12 12 12 12z"/></svg>';
  var NEXT = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17.17 32.92l9.17-9.17-9.17-9.17L20 11.75l12 12-12 12z"/></svg>';
  document.querySelectorAll('.car-wrap').forEach(function (wrap, n) {
    var car = wrap.querySelector('.car');
    var slides = [].slice.call(car.querySelectorAll('.slide'));
    var caps = slides.map(function (s) { return s.getAttribute('data-cap') || ''; });
    var i = 0;
    car.setAttribute('role', 'region');
    car.setAttribute('aria-roledescription', 'carousel');
    car.setAttribute('aria-label', 'Image carousel');
    car.tabIndex = 0;
    var dots = document.createElement('div');
    dots.className = 'dots';
    var cap = document.createElement('div');
    cap.className = 'cap';
    cap.setAttribute('aria-live', 'polite');
    if (slides.length > 1) {
      car.insertAdjacentHTML('beforeend', '<button class="arr prev" aria-label="Previous">' + PREV + '</button><button class="arr next" aria-label="Next">' + NEXT + '</button>');
      slides.forEach(function (_, k) {
        var b = document.createElement('button');
        b.setAttribute('aria-label', 'Show image ' + (k + 1) + ' of ' + slides.length);
        b.addEventListener('click', function () { go(k); });
        dots.appendChild(b);
      });
      wrap.appendChild(dots);
    }
    if (caps.some(Boolean)) wrap.appendChild(cap);
    function go(k) {
      i = (k + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.classList.toggle('on', j === i); s.setAttribute('aria-hidden', String(j !== i)); });
      [].slice.call(dots.children).forEach(function (d, j) { d.setAttribute('aria-current', String(j === i)); });
      cap.textContent = caps[i];
      // load the neighbours' images ahead of time
      [i, i + 1, i - 1].forEach(function (j) { var s = slides[(j + slides.length) % slides.length]; if (s && s.dataset.src) { s.style.backgroundImage = 'url(' + s.dataset.src + ')'; delete s.dataset.src; } });
    }
    var pb = car.querySelector('.prev'), nb = car.querySelector('.next');
    if (pb) pb.addEventListener('click', function () { go(i - 1); });
    if (nb) nb.addEventListener('click', function () { go(i + 1); });
    car.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
    var x0 = null;
    car.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    car.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
    go(0);
    void n;
  });
})();
