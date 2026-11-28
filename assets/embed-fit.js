/* Grow each inset frame to the height of the page code inside it, so there is no inner scrollbar. */
(function () {
  document.querySelectorAll('iframe.embed-inset').forEach(function (f) {
    function fit() {
      try {
        var d = f.contentDocument, w = f.contentWindow;
        if (!d || !d.body) return;
        var b = d.body, cs = w.getComputedStyle(b);
        var bottom = b.getBoundingClientRect().bottom + w.scrollY + parseFloat(cs.marginBottom || 0);
        var h = Math.ceil(Math.max(bottom, d.documentElement.getBoundingClientRect().height));
        if (h > 0 && Math.abs(h - f.offsetHeight) > 1) { f.style.aspectRatio = 'auto'; f.style.height = h + 'px'; }
      } catch (e) { /* frame not readable: keep the Google Sites proportions */ }
    }
    function watch() {
      fit();
      try {
        var d = f.contentDocument;
        if ('ResizeObserver' in window) new ResizeObserver(fit).observe(d.body);
        if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
      } catch (e) {}
      setTimeout(fit, 600); setTimeout(fit, 2000);
    }
    f.addEventListener('load', watch);
    if (f.contentDocument && f.contentDocument.readyState === 'complete') watch();
    window.addEventListener('resize', fit);
  });
})();
