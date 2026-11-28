import yaml from "js-yaml";

export default function (eleventyConfig) {
  // Content lives in YAML/JSON files in src/_data so staff can edit lists without touching templates.
  eleventyConfig.addDataExtension("yml,yaml", (contents) => yaml.load(contents));

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });

  const BUILD = new Date();
  eleventyConfig.addGlobalData("build", {
    year: BUILD.getFullYear(),
    version: BUILD.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14),
    iso: BUILD.toISOString(),
  });

  // Find a page in the site registry by file name.
  eleventyConfig.addFilter("pageInfo", (pages, file) => {
    for (const p of pages) {
      if (p.file === file) return p;
      for (const c of p.children || []) if (c.file === file) return { ...c, group: p.group, parent: p };
    }
    return null;
  });
  eleventyConfig.addFilter("inGroup", (pages, group) => pages.filter((p) => p.group === group));
  // Nunjucks' selectattr has no "equalto" test, so use these instead.
  eleventyConfig.addFilter("where", (list, key, value) => (list || []).filter((x) => x[key] === value));
  eleventyConfig.addFilter("whereNot", (list, key, value) => (list || []).filter((x) => x[key] !== value));
  eleventyConfig.addFilter("groupName", (groups, id) => (groups.find((g) => g.id === id) || {}).name || "");
  eleventyConfig.addFilter("domain", (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
  });
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  eleventyConfig.addFilter("slug", (s) =>
    String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  );
  eleventyConfig.addFilter("fileKind", (url) => {
    if (/docs\.google\.com\/presentation/.test(url)) return "Slides";
    if (/docs\.google\.com\/document/.test(url)) return "Doc";
    if (/forms\.gle|docs\.google\.com\/forms/.test(url)) return "Form";
    if (/drive\.google\.com/.test(url)) return "Drive";
    return "Link";
  });

  // Responsive image. `name` is an image key from src/_data/media.yml.
  eleventyConfig.addShortcode("img", function (media, name, alt, sizes = "100vw", cls = "", loading = "lazy") {
    const info = media.images[name];
    if (!info) throw new Error(`Unknown image: ${name}`);
    const srcset = info.sizes.map((w) => `assets/img/photos/${name}-${w}.webp ${w}w`).join(", ");
    const big = info.sizes[info.sizes.length - 1];
    const esc = (s) => String(s).replace(/"/g, "&quot;");
    return `<img src="assets/img/photos/${name}-${big}.webp" srcset="${srcset}" sizes="${sizes}" width="${info.w}" height="${info.h}" alt="${esc(alt)}" loading="${loading}" decoding="async"${cls ? ` class="${cls}"` : ""}>`;
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "html", "md", "11ty.js"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
