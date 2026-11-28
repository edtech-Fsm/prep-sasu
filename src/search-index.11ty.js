// Builds search-index.json: every page plus guides, links, exam files, workshop files and bots.
export default class {
  data() {
    return { permalink: "search-index.json", eleventyExcludeFromCollections: true };
  }
  render({ site, studyGuides, usefulLinks, fsmept, workshops, writingBots, people }) {
    const group = (id) => (site.groups.find((g) => g.id === id) || {}).name || "";
    const domain = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
    const items = [];
    for (const p of site.pages) {
      items.push({ kind: "Page", title: p.title, meta: `${group(p.group)} · ${p.desc}`, keywords: p.tag, url: p.file });
      for (const c of p.children || []) items.push({ kind: "Page", title: `${p.title}: ${c.title}`, meta: group(p.group), keywords: p.tag, url: c.file });
    }
    for (const lev of studyGuides.levels)
      for (const s of lev.skills)
        items.push({ kind: "Guide", title: `How to study ${s.skill} (${lev.cefr})`, meta: `Türkçe + English slides · ${lev.name}`, keywords: `${s.tr.title} ${s.en.title} ppt sunum`, url: `how-to-study.html#${lev.id}` });
    for (const c of usefulLinks.categories)
      for (const l of c.links)
        items.push({ kind: "Link", title: l.name, meta: `${c.skill} practice · ${domain(l.url)}`, keywords: `website ${c.skill}`, url: l.url });
    for (const s of fsmept.sets)
      items.push({ kind: "File", title: `FSMEPT ${s.label}: ${s.topic}`, meta: `${s.files.length} files · FSMEPT Sample`, keywords: `exam sample practice ${s.section}`, url: `fsmept-sample.html#${s.section}` });
    for (const lev of workshops.levels)
      for (const w of lev.workshops)
        items.push({ kind: "File", title: `${w.skill} workshop: ${w.title}`, meta: `2025–26 · ${lev.name}`, keywords: "workshop materials worksheet " + w.files.map((f) => f.title).join(" "), url: "2025-26-workshops.html" });
    for (const b of writingBots.bots)
      items.push({ kind: "Bot", title: b.title, meta: `AI Writing Support · ${b.cefr}`, keywords: `writing bot chatgpt ai ${b.level}`, url: `ai-writing-support.html#${b.id}` });
    items.push({ kind: "Bot", title: "AI SASU Coach", meta: "AI academic coach on ChatGPT", keywords: "ai coach robot chatgpt", url: "ai-sasu-coach.html" });
    for (const p of people.team)
      items.push({ kind: "Page", title: p.name, meta: `${p.role} · ${p.email}`, keywords: "team contact staff", url: "about-us.html" });
    return JSON.stringify(items);
  }
}
