/* Summer Toolkit: profile choice, week ticking, checklists, readiness check.
   Progress is saved in this browser under the same key as the original toolkit. */
(function () {
  "use strict";
  const KEY = "fsmvu_toolkit_v1";
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  let state = load();
  const ensure = () => { ["g1Weeks", "g2Weeks", "g1Check", "g2YN"].forEach((k) => (state[k] = state[k] || {})); };
  ensure();
  let FB = { selfAssessment: [], weekProgress: [] };
  try { FB = JSON.parse(document.getElementById("toolkit-feedback").textContent); } catch (e) {}

  const pick = (bands, pct) => bands.find((b) => pct >= b.min && pct <= b.max) || bands[bands.length - 1];
  const feedback = (box, bands, pct) => {
    const el = box.querySelector("[data-feedback]");
    const b = bands.length ? pick(bands, Math.round(pct)) : null;
    if (!el || !b) return;
    el.className = "feedback fb-" + b.cls;
    el.innerHTML = "<b></b><span></span>";
    el.firstChild.textContent = b.title;
    el.lastChild.textContent = b.text;
  };
  const setBar = (box, done, total) => {
    box.querySelector("[data-done]").textContent = done;
    const bar = box.querySelector(".bar");
    bar.setAttribute("aria-valuenow", done);
    bar.firstElementChild.style.width = (total ? (done / total) * 100 : 0) + "%";
  };

  function syncWeeks(group) {
    const key = group === "g1" ? "g1Weeks" : "g2Weeks";
    const boxes = $$(`input[data-group="${group}"]`);
    boxes.forEach((cb) => { cb.checked = !!state[key][cb.dataset.week]; cb.closest(".week").classList.toggle("done", cb.checked); });
    const done = boxes.filter((cb) => cb.checked).length;
    const box = document.querySelector(`[data-progress="${group}"]`);
    if (box) { setBar(box, done, boxes.length); feedback(box, FB.weekProgress, (done / boxes.length) * 100); }
  }
  function syncChecks() {
    $$("input[data-key]").forEach((cb) => { cb.checked = !!(state[cb.dataset.key] || {})[cb.dataset.idx]; cb.closest("li").classList.toggle("done", cb.checked); });
  }
  function syncYN() {
    const btns = $$("[data-yn]");
    btns.forEach((b) => b.setAttribute("aria-pressed", String(state.g2YN[b.dataset.yn] === b.dataset.val)));
    const total = new Set(btns.map((b) => b.dataset.yn)).size;
    const yes = Object.values(state.g2YN).filter((v) => v === "yes").length;
    const box = document.querySelector("[data-yn-progress]");
    if (box) { setBar(box, yes, total); feedback(box, FB.selfAssessment, (yes / total) * 100); }
  }
  function setProfile(p, scroll) {
    state.profile = p; save();
    $$("[data-profile]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.profile === p)));
    $$("[data-plan]").forEach((s) => (s.hidden = s.dataset.plan !== p));
    if (scroll) document.getElementById(p === "g1" ? "group1" : "group2").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function syncAll() { syncWeeks("g1"); syncWeeks("g2"); syncChecks(); syncYN(); }

  $$("[data-profile]").forEach((b) => b.addEventListener("click", () => setProfile(b.dataset.profile, true)));
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches("input[data-group]")) { state[t.dataset.group === "g1" ? "g1Weeks" : "g2Weeks"][t.dataset.week] = t.checked; save(); syncWeeks(t.dataset.group); }
    if (t.matches("input[data-key]")) { state[t.dataset.key][t.dataset.idx] = t.checked; save(); syncChecks(); }
  });
  $$("[data-yn]").forEach((b) => b.addEventListener("click", () => {
    const i = b.dataset.yn, v = b.dataset.val;
    state.g2YN[i] = state.g2YN[i] === v ? null : v; save(); syncYN();
  }));
  const reset = document.querySelector("[data-reset]");
  if (reset) reset.addEventListener("click", () => {
    if (!confirm("Reset all your saved progress on this device? This cannot be undone.")) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    state = { profile: state.profile }; ensure(); syncAll();
  });
  const print = document.querySelector("[data-print]");
  if (print) print.addEventListener("click", () => window.print());
  // Open every section for printing, then restore
  let opened = [];
  window.addEventListener("beforeprint", () => { opened = $$("details:not([open])"); opened.forEach((d) => d.setAttribute("open", "")); $$("[data-plan]").forEach((s) => (s.hidden = false)); });
  window.addEventListener("afterprint", () => { opened.forEach((d) => d.removeAttribute("open")); if (state.profile) setProfile(state.profile); });

  syncAll();
  if (state.profile === "g1" || state.profile === "g2") setProfile(state.profile);
  else { $$("[data-plan]").forEach((s) => (s.hidden = true)); }
})();
