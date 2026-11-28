/* Prep SASU — shared behaviour for every page. No dependencies. */
(function () {
  "use strict";
  const doc = document.documentElement;
  doc.classList.add("js");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  const fold = (s) => String(s || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");

  /* ---------- Header: shadow on scroll, dropdown panels ---------- */
  const header = $("[data-header]");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  const navBtns = $$(".nav-btn");
  const closePanels = (except) => navBtns.forEach((b) => {
    if (b === except) return;
    b.setAttribute("aria-expanded", "false");
    const p = document.getElementById(b.getAttribute("aria-controls"));
    if (p) p.hidden = true;
  });
  navBtns.forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    const item = btn.parentElement;
    const open = (v) => { if (v) closePanels(btn); btn.setAttribute("aria-expanded", String(v)); panel.hidden = !v; };
    btn.addEventListener("click", (e) => { e.stopPropagation(); open(btn.getAttribute("aria-expanded") !== "true"); });
    let t;
    const canHover = window.matchMedia("(hover: hover)").matches;
    if (canHover) {
      item.addEventListener("mouseenter", () => { clearTimeout(t); open(true); });
      item.addEventListener("mouseleave", () => { t = setTimeout(() => open(false), 160); });
    }
    item.addEventListener("focusout", (e) => { if (!item.contains(e.relatedTarget)) open(false); });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav-item")) closePanels(); });

  /* ---------- Mobile menu ---------- */
  const menu = $("[data-menu]");
  const menuBtn = $("[data-menu-open]");
  const setMenu = (v) => {
    if (!menu) return;
    menu.hidden = !v;
    document.body.classList.toggle("menu-is-open", v);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(v));
    if (v) $("[data-menu-close]", menu).focus(); else if (menuBtn) menuBtn.focus();
  };
  if (menuBtn) menuBtn.addEventListener("click", () => setMenu(true));
  $$("[data-menu-close]").forEach((b) => b.addEventListener("click", () => setMenu(false)));

  /* ---------- Search ---------- */
  const dlg = $("[data-search]");
  let index = null;
  const KIND_ICON = { Page: "M4 11 12 4l8 7v9h-5v-6H9v6H4z", Guide: "M3 4h18v12H3zM12 16v4M8 20h8", Link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1", File: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5", Bot: "M4 8h16v12H4zM12 4v4M9 13h.01M15 13h.01" };
  const svg = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  async function loadIndex() {
    if (index) return index;
    try { const r = await fetch("search-index.json"); index = await r.json(); } catch (e) { index = []; }
    index.forEach((it) => { it._t = fold(it.title); it._h = fold([it.title, it.meta, it.keywords].join(" ")); });
    return index;
  }
  function openSearch() {
    if (!dlg) return;
    setMenu(false);
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    const input = $("#site-search");
    input.value = "";
    render("");
    input.focus();
    loadIndex();
  }
  let sel = 0;
  async function render(q) {
    const list = $("#search-results");
    const hint = $(".search-hint");
    const terms = fold(q).split(/\s+/).filter(Boolean);
    if (!terms.length) { list.innerHTML = ""; hint.hidden = false; return; }
    hint.hidden = true;
    const idx = await loadIndex();
    const scored = [];
    for (const it of idx) {
      if (!terms.every((t) => it._h.includes(t))) continue;
      let s = 0;
      for (const t of terms) { if (it._t.startsWith(t)) s += 6; else if (it._t.includes(t)) s += 3; else s += 1; }
      if (it.kind === "Page") s += 2;
      scored.push([s, it]);
    }
    scored.sort((a, b) => b[0] - a[0]);
    const top = scored.slice(0, 30).map((x) => x[1]);
    sel = 0;
    list.innerHTML = top.length ? top.map((it, i) =>
      `<li><a href="${esc(it.url)}" role="option" aria-selected="${i === 0}"${/^https?:/.test(it.url) ? ' target="_blank" rel="noopener"' : ""}>` +
      `<span class="sr-kind">${svg(KIND_ICON[it.kind] || KIND_ICON.Page)}</span><span class="sr-title">${esc(it.title)}</span>` +
      `<span class="sr-meta">${esc(it.kind)}${it.meta ? " · " + esc(it.meta) : ""}</span>${/^https?:/.test(it.url) ? '<span class="sr-go">↗</span>' : '<span class="sr-go">→</span>'}</a></li>`).join("")
      : `<li class="sr-empty">Nothing found for “${esc(q)}”. Try a skill such as “reading”, or browse the menu.</li>`;
  }
  if (dlg) {
    const input = $("#site-search");
    input.addEventListener("input", () => render(input.value));
    input.addEventListener("keydown", (e) => {
      const links = $$("#search-results a");
      if (!links.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        sel = (sel + (e.key === "ArrowDown" ? 1 : links.length - 1)) % links.length;
        links.forEach((a, i) => a.setAttribute("aria-selected", String(i === sel)));
        links[sel].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") { e.preventDefault(); links[sel].click(); }
    });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }
  $$("[data-search-open]").forEach((b) => b.addEventListener("click", openSearch));
  document.addEventListener("keydown", (e) => {
    const typing = /input|textarea|select/i.test((e.target.tagName || "")) || e.target.isContentEditable;
    if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); openSearch(); }
    if (e.key === "Escape") { setMenu(false); closePanels(); }
  });

  /* ---------- Tabs: [data-tabs] > [role=tablist] > [role=tab][aria-controls] ---------- */
  $$("[data-tabs]").forEach((box) => {
    const tabs = $$('[role="tab"]', box);
    const key = box.dataset.tabs ? "tab:" + box.dataset.tabs : null;
    const show = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const p = document.getElementById(t.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
      if (focus) tab.focus();
      if (key) store.set(key, tab.id);
      if (tab.dataset.hash) history.replaceState(null, "", "#" + tab.dataset.hash);
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => show(t));
      t.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        show(tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length], true);
      });
    });
    const fromHash = tabs.find((t) => t.dataset.hash && "#" + t.dataset.hash === location.hash);
    const saved = key && store.get(key) && document.getElementById(store.get(key));
    show(fromHash || (saved && tabs.includes(saved) ? saved : tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0]));
  });

  /* ---------- Filters: [data-filter] chips filter [data-tags] items inside the same [data-filter-scope] ---------- */
  $$("[data-filter-scope]").forEach((scope) => {
    const chips = $$("[data-filter]", scope);
    const items = $$("[data-tags]", scope);
    const searchInput = $("[data-filter-search]", scope);
    const empty = $("[data-filter-empty]", scope);
    const counter = $("[data-filter-count]", scope);
    let active = "all";
    const apply = () => {
      const q = searchInput ? fold(searchInput.value.trim()) : "";
      let n = 0;
      items.forEach((it) => {
        const okTag = active === "all" || it.dataset.tags.split(" ").includes(active);
        const okQ = !q || fold(it.textContent).includes(q);
        it.hidden = !(okTag && okQ);
        if (!it.hidden) n++;
      });
      $$("[data-filter-group]", scope).forEach((g) => { g.hidden = !$$("[data-tags]", g).some((i) => !i.hidden); });
      if (empty) empty.hidden = n > 0;
      if (counter) counter.textContent = n;
    };
    chips.forEach((c) => c.addEventListener("click", () => {
      active = c.dataset.filter;
      chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      apply();
    }));
    if (searchInput) searchInput.addEventListener("input", apply);
    apply();
  });

  /* ---------- Bilingual blocks: [data-lang-switch] buttons [data-lang] show [data-lang-block] ---------- */
  const langBtns = $$("[data-lang-switch] [data-lang]");
  if (langBtns.length) {
    const setLang = (l) => {
      langBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
      $$("[data-lang-block]").forEach((el) => el.classList.toggle("is-shown", el.dataset.langBlock === l));
      store.set("sasu-lang", l);
    };
    langBtns.forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
    setLang(store.get("sasu-lang") === "tr" ? "tr" : "en");
  }

  /* ---------- Lightbox: [data-lightbox="group"] buttons with data-full and data-caption ---------- */
  const lbItems = $$("[data-lightbox]");
  if (lbItems.length) {
    const lb = document.createElement("dialog");
    lb.className = "lightbox";
    lb.setAttribute("aria-label", "Photo viewer");
    lb.innerHTML = '<div class="lb-top"><span class="lb-count" aria-live="polite"></span><button class="icon-btn lb-close" type="button" aria-label="Close">✕</button></div>' +
      '<div class="lb-stage"><img alt=""><button class="lb-nav lb-prev" type="button" aria-label="Previous photo">‹</button><button class="lb-nav lb-next" type="button" aria-label="Next photo">›</button></div><p class="lb-cap"></p>';
    document.body.appendChild(lb);
    const img = $("img", lb), cap = $(".lb-cap", lb), count = $(".lb-count", lb);
    let group = [], i = 0;
    const show = (k) => {
      i = (k + group.length) % group.length;
      const it = group[i];
      img.src = it.dataset.full; img.alt = it.dataset.alt || "";
      cap.textContent = it.dataset.caption || "";
      count.textContent = `${i + 1} / ${group.length}`;
      $$(".lb-nav", lb).forEach((b) => (b.hidden = group.length < 2));
    };
    lbItems.forEach((it) => it.addEventListener("click", () => {
      group = lbItems.filter((x) => x.dataset.lightbox === it.dataset.lightbox);
      show(group.indexOf(it));
      lb.showModal();
    }));
    $(".lb-prev", lb).addEventListener("click", () => show(i - 1));
    $(".lb-next", lb).addEventListener("click", () => show(i + 1));
    $(".lb-close", lb).addEventListener("click", () => lb.close());
    lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); });
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-stage")) lb.close(); });
    let x0 = null;
    lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  /* ---------- Copy to clipboard: [data-copy="text"] ---------- */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const old = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; }
    catch (e) { b.textContent = b.dataset.copy; }
    setTimeout(() => (b.textContent = old), 1800);
  }));

  /* ---------- Istanbul clock: [data-clock] ---------- */
  const clocks = $$("[data-clock]");
  if (clocks.length) {
    const tick = () => {
      const t = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" }).format(new Date());
      clocks.forEach((c) => (c.textContent = t));
    };
    tick(); setInterval(tick, 20000);
  }

  /* ---------- Reveal on scroll (visible without JS and for reduced motion) ---------- */
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // Elements stay visible; as they scroll into view they get a short upward settle.
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
  }

  /* ---------- Installable app ---------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  let deferred = null;
  const installBtns = $$("[data-install]");
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; installBtns.forEach((b) => (b.hidden = false)); });
  if (isIOS && !isStandalone) installBtns.forEach((b) => (b.hidden = false));
  installBtns.forEach((b) => b.addEventListener("click", async () => {
    if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; installBtns.forEach((x) => (x.hidden = true)); }
    else if (isIOS) { alert("To install: tap the Share button in Safari, then “Add to Home Screen”."); }
  }));
})();
