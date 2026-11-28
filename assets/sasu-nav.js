/* Shared top navigation for the Prep SASU site.
   Recreates the Google Sites "Vision" theme bar: site title, page links,
   "More" menu for pages that don't fit, search, and a drawer on phones.
   Rendered in a shadow root so page styles and nav styles can't affect each other. */
(function () {
  var PAGES = [
    { t: 'Home', f: 'index.html' },
    { t: 'How to Study', f: 'how-to-study.html' },
    { t: 'AI SASU Coach', f: 'ai-sasu-coach.html' },
    { t: 'Summer Toolkit', f: 'summer-toolkit.html' },
    { t: 'Appointments', f: 'appointments.html' },
    { t: 'Useful Links', f: 'useful-links.html' },
    { t: 'Weekly Self-Evaluation', f: 'weekly-self-evaluation.html' },
    { t: 'AI Writing Support', f: 'ai-writing-support.html' },
    { t: 'FSMEPT Sample', f: 'fsmept-sample.html' },
    { t: 'Workshops', f: 'workshops.html', c: [{ t: '2025-26 Workshops', f: '2025-26-workshops.html' }] },
    { t: 'How SASU Works', f: 'how-sasu-works.html' },
    { t: 'Photo', f: 'photo.html', c: [{ t: '2025–26', f: 'photo-2025-26.html' }] },
    { t: 'Prep Clubs', f: 'prep-clubs.html' },
    { t: 'About us', f: 'about-us.html' },
    { t: 'SASU Together Mentorship Program', f: 'sasu-together-mentorship-program.html', c: [
      { t: 'Mentee SASU Together Mentorship Program', f: 'mentee-sasu-together-mentorship-program.html' },
      { t: 'Mentor SASU Together Mentorship Program', f: 'mentor-sasu-together-mentorship-program.html' }
    ] }
  ];

  // Fonts used by the Google Sites theme
  if (!document.querySelector('link[data-sasu-fonts]')) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.setAttribute('data-sasu-fonts', '');
    l.href = 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&family=Playfair+Display:wght@400;700&display=swap';
    document.head.appendChild(l);
  }

  var CSS = '' +
    /* The host keeps 56px of space in the page; the bar itself is fixed to the top, like Google Sites. */
    ':host{all:initial;display:block;height:56px;font-family:"Open Sans",Arial,sans-serif}' +
    '[hidden]{display:none!important}' +
    '*{box-sizing:border-box}' +
    '.bar{position:fixed;top:0;left:0;right:0;z-index:2147483000}' +
    '.scrim{z-index:2147483001}.drawer{z-index:2147483002}' +
    'a{color:inherit;text-decoration:none}' +
    'button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}' +
    '.bar{height:56px;background:#7683e4;display:flex;align-items:center;padding:0 1px 0 28px;transition:box-shadow .2s}' +
    '.bar.shadow{box-shadow:0 2px 4px rgba(0,0,0,.2)}' +
    '.burger{display:none;width:48px;height:48px;margin-left:-16px;border-radius:50%;align-items:center;justify-content:center}' +
    '.title{font-family:"Playfair Display",Georgia,serif;font-size:19.5px;color:#000;white-space:nowrap;margin-right:20px;flex:none}' +
    '.links{flex:1;display:flex;justify-content:flex-end;align-items:stretch;height:56px;min-width:0;list-style:none;margin:0;padding:0}' +
    '.links>li{position:relative;display:flex;align-items:stretch}' +
    '.links>li>a,.links>li>button{display:flex;align-items:center;gap:2px;padding:0 13px;font-size:16px;color:#000;white-space:nowrap;position:relative}' +
    '.links>li>a:hover,.links>li>button:hover{background:rgba(0,0,0,.06)}' +
    '.links>li.active>a::after,.links>li.active>button::after{content:"";position:absolute;left:11px;right:11px;bottom:0;height:4px;background:#000}' +
    '.links>li.more.active>button::after{right:11px}' +
    '.search-btn{width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none;margin-left:6px}' +
    '.search-btn:hover,.burger:hover{background:rgba(0,0,0,.08)}' +
    'svg{display:block}' +
    /* dropdown */
    '.menu{position:absolute;top:56px;right:0;min-width:260px;max-width:360px;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.25);padding:8px 0;list-style:none;margin:0;display:none}' +
    '.menu.open{display:block}' +
    '.menu li{list-style:none}' +
    '.menu a{display:block;padding:10px 20px;font-size:16px;color:#212121;line-height:1.35}' +
    '.menu a:hover{background:#f1f1f1}' +
    '.menu a.cur{font-weight:700}' +
    '.menu .row{display:flex;align-items:center}' +
    '.menu .row a{flex:1}' +
    '.menu .exp{width:40px;height:40px;display:flex;align-items:center;justify-content:center;margin-right:8px;border-radius:50%}' +
    '.menu .exp:hover{background:#eee}' +
    '.menu .exp svg{transition:transform .15s}' +
    '.menu .exp[aria-expanded="true"] svg{transform:rotate(180deg)}' +
    '.menu ul{padding:0;margin:0}' +
    '.menu ul a{padding-left:40px}' +
    /* search */
    '.sbox{position:absolute;inset:0;background:#7683e4;display:none;align-items:center;padding:0 12px 0 16px;gap:8px}' +
    '.sbox.open{display:flex}' +
    '.sbox input{flex:1;height:40px;border:0;border-radius:4px;padding:0 14px;font:16px "Open Sans",Arial,sans-serif;background:rgba(255,255,255,.92);color:#212121;outline:none}' +
    '.sbox input:focus{background:#fff}' +
    '.results{position:absolute;top:56px;left:0;right:0;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.25);list-style:none;margin:0;padding:6px 0;display:none;max-height:70vh;overflow:auto}' +
    '.results.open{display:block}' +
    '.results a{display:block;padding:12px 24px;font-size:16px;color:#212121}' +
    '.results a:hover,.results a.sel{background:#f1f1f1}' +
    '.results .none{padding:12px 24px;color:#666;font-size:15px}' +
    /* drawer (phones) */
    '.scrim{position:fixed;inset:0;background:rgba(0,0,0,.4);display:none}' +
    '.scrim.open{display:block}' +
    '.drawer{position:fixed;top:0;bottom:0;left:0;width:min(320px,85vw);background:#fff;transform:translateX(-102%);transition:transform .2s ease;overflow:auto;padding:8px 0 24px;box-shadow:2px 0 12px rgba(0,0,0,.25)}' +
    '.drawer.open{transform:none}' +
    '.drawer .dhead{display:flex;align-items:center;gap:8px;padding:4px 12px 12px;border-bottom:1px solid #e0e0e0;margin-bottom:8px}' +
    '.drawer .dhead .title{font-size:20px;margin:0}' +
    '.drawer .close{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center}' +
    '.drawer .menu{display:block;position:static;box-shadow:none;max-width:none;min-width:0;padding:0}' +
    '.drawer .menu a.cur{border-left:4px solid #7683e4;padding-left:16px}' +
    '.drawer .menu ul a.cur{padding-left:36px}' +
    ':focus-visible{outline:3px solid #000;outline-offset:-3px}' +
    '@media (max-width:900px){.burger{display:flex}.links{display:none}.title{font-size:20px;margin:0 auto 0 4px;overflow:hidden;text-overflow:ellipsis}.bar{padding-left:16px}}' +
    '@media (prefers-reduced-motion:reduce){.drawer{transition:none}}';

  var ICON = {
    search: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>',
    chev: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>',
    menu: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>',
    close: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    back: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>'
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fold(s) { return s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i'); }
  function owns(p, cur) { return p.f === cur || (p.c || []).some(function (c) { return c.f === cur; }); }

  function menuItems(list, cur, idp) {
    return list.map(function (p, i) {
      var link = '<a href="' + p.f + '"' + (p.f === cur ? ' class="cur" aria-current="page"' : '') + '>' + esc(p.t) + '</a>';
      if (!p.c) return '<li>' + link + '</li>';
      var open = owns(p, cur);
      var id = idp + i;
      return '<li><div class="row">' + link + '<button class="exp" aria-expanded="' + open + '" aria-controls="' + id + '" aria-label="Show pages under ' + esc(p.t) + '">' + ICON.chev + '</button></div>' +
        '<ul id="' + id + '"' + (open ? '' : ' hidden') + '>' + p.c.map(function (c) {
          return '<li><a href="' + c.f + '"' + (c.f === cur ? ' class="cur" aria-current="page"' : '') + '>' + esc(c.t) + '</a></li>';
        }).join('') + '</ul></li>';
    }).join('');
  }

  class SasuNav extends HTMLElement {
    connectedCallback() {
      if (this._done) return; this._done = true;
      var cur = this.getAttribute('current') || 'index.html';
      var root = this.attachShadow({ mode: 'open' });
      var top = PAGES.map(function (p, i) {
        return '<li data-i="' + i + '"' + (owns(p, cur) ? ' class="active"' : '') + '><a href="' + p.f + '"' + (p.f === cur ? ' aria-current="page"' : '') + '>' + esc(p.t) + '</a></li>';
      }).join('');
      root.innerHTML = '<style>' + CSS + '</style>' +
        '<div class="bar" part="bar">' +
          '<button class="burger" aria-label="Open navigation" aria-expanded="false">' + ICON.menu + '</button>' +
          '<a class="title" href="index.html">FSMVU Prep SASU</a>' +
          '<ul class="links" role="list">' + top +
            '<li class="more" hidden><button aria-haspopup="true" aria-expanded="false">More' + ICON.chev + '</button><ul class="menu" role="list"></ul></li>' +
          '</ul>' +
          '<button class="search-btn" aria-label="Search this site">' + ICON.search + '</button>' +
          '<div class="sbox" role="search"><button class="search-back search-btn" aria-label="Close search">' + ICON.back + '</button>' +
            '<input type="search" placeholder="Search this site" aria-label="Search this site" autocomplete="off"><ul class="results" role="listbox"></ul></div>' +
        '</div>' +
        '<div class="scrim"></div>' +
        '<nav class="drawer" aria-label="Site pages" aria-hidden="true"><div class="dhead"><button class="close" aria-label="Close navigation">' + ICON.close + '</button><a class="title" href="index.html">FSMVU Prep SASU</a></div>' +
          '<ul class="menu" role="list">' + menuItems(PAGES, cur, 'd') + '</ul></nav>';
      this._root = root; this._cur = cur;
      this._wire();
      this._fit();
      var self = this;
      if ('ResizeObserver' in window) new ResizeObserver(function () { self._fit(); }).observe(root.querySelector('.bar'));
      else window.addEventListener('resize', function () { self._fit(); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self._fit(); });
    }

    // Move links that don't fit into the "More" menu, like Google Sites does.
    _fit() {
      var r = this._root, ul = r.querySelector('.links');
      if (getComputedStyle(ul).display === 'none') return;
      var items = [].slice.call(ul.querySelectorAll(':scope > li[data-i]'));
      var more = ul.querySelector('.more');
      items.forEach(function (li) { li.hidden = false; });
      more.hidden = true;
      var bar = r.querySelector('.bar');
      var avail = function () { return ul.getBoundingClientRect().width; };
      var used = function () { var w = 0; [].slice.call(ul.children).forEach(function (li) { if (!li.hidden) w += li.getBoundingClientRect().width; }); return w; };
      var hiddenIdx = [];
      if (used() > avail()) {
        more.hidden = false;
        for (var k = items.length - 1; k > 0 && used() > avail(); k--) { items[k].hidden = true; hiddenIdx.unshift(+items[k].getAttribute('data-i')); }
      }
      var list = hiddenIdx.map(function (i) { return PAGES[i]; });
      more.querySelector('.menu').innerHTML = menuItems(list, this._cur, 'm');
      var curInMore = list.some(function (p) { return owns(p, this._cur); }, this);
      more.classList.toggle('active', curInMore);
      void bar;
    }

    _wire() {
      var r = this._root, self = this;
      var more = r.querySelector('.more'), moreBtn = more.querySelector('button'), moreMenu = more.querySelector('.menu');
      function closeMore() { moreMenu.classList.remove('open'); moreBtn.setAttribute('aria-expanded', 'false'); }
      moreBtn.addEventListener('click', function (e) { e.stopPropagation(); var o = !moreMenu.classList.contains('open'); moreMenu.classList.toggle('open', o); moreBtn.setAttribute('aria-expanded', String(o)); });
      document.addEventListener('click', function (e) { if (!e.composedPath().includes(more)) closeMore(); });
      r.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.exp');
        if (!b) return;
        e.stopPropagation();
        var open = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', String(open));
        var sub = r.getElementById(b.getAttribute('aria-controls'));
        if (sub) sub.hidden = !open;
      });
      // drawer
      var drawer = r.querySelector('.drawer'), scrim = r.querySelector('.scrim'), burger = r.querySelector('.burger');
      function setDrawer(o) { drawer.classList.toggle('open', o); scrim.classList.toggle('open', o); drawer.setAttribute('aria-hidden', String(!o)); burger.setAttribute('aria-expanded', String(o)); if (o) r.querySelector('.drawer .close').focus(); }
      burger.addEventListener('click', function () { setDrawer(true); });
      scrim.addEventListener('click', function () { setDrawer(false); });
      r.querySelector('.drawer .close').addEventListener('click', function () { setDrawer(false); burger.focus(); });
      // search
      var sbox = r.querySelector('.sbox'), input = sbox.querySelector('input'), results = sbox.querySelector('.results');
      var sel = -1, hits = [];
      var flat = [];
      PAGES.forEach(function (p) { flat.push(p); (p.c || []).forEach(function (c) { flat.push(c); }); });
      function openSearch(o) { sbox.classList.toggle('open', o); if (o) { input.value = ''; render(); input.focus(); } else { results.classList.remove('open'); } }
      function render() {
        var q = fold(input.value.trim());
        if (!q) { results.classList.remove('open'); hits = []; return; }
        hits = flat.filter(function (p) { return fold(p.t).indexOf(q) !== -1; });
        sel = hits.length ? 0 : -1;
        results.innerHTML = hits.length ? hits.map(function (p, i) { return '<li><a href="' + p.f + '"' + (i === sel ? ' class="sel"' : '') + '>' + esc(p.t) + '</a></li>'; }).join('') : '<li class="none">No pages match “' + esc(input.value.trim()) + '”</li>';
        results.classList.add('open');
      }
      r.querySelector('.bar > .search-btn').addEventListener('click', function () { openSearch(true); });
      r.querySelector('.search-back').addEventListener('click', function () { openSearch(false); });
      input.addEventListener('input', render);
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') openSearch(false);
        else if (e.key === 'Enter' && sel >= 0) location.href = hits[sel].f;
        else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && hits.length) {
          e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length;
          [].slice.call(results.querySelectorAll('a')).forEach(function (a, i) { a.classList.toggle('sel', i === sel); });
        }
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMore(); setDrawer(false); } });
      // shadow under the bar once the page scrolls, like Google Sites
      var bar = r.querySelector('.bar');
      window.addEventListener('scroll', function () { bar.classList.toggle('shadow', window.scrollY > 0); }, { passive: true });
      void self;
    }
  }
  if (!customElements.get('sasu-nav')) customElements.define('sasu-nav', SasuNav);
})();
