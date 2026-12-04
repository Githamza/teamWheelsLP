// hugo_stats.json lists the tags, classes and ids of the built pages, but not
// their attributes, so PurgeCSS would drop every attribute selector
// (`[hidden]`, `[type=button]`, `[aria-expanded=true]`…). This plugin runs
// first and records the attribute names/values the stylesheet itself uses;
// the extractor below reports them as present, so a rule is kept or purged on
// its tags, classes and ids alone.
const cssAttrs = new Set();
const collectAttrs = {
  postcssPlugin: "collect-attribute-selectors",
  Once(root) {
    root.walkRules((rule) => {
      const re = /\[\s*([\w-]+)\s*(?:[~|^$*]?=\s*["']?([^"'\]]*?)["']?\s*(?:\s[is])?)?\]/g;
      let m;
      while ((m = re.exec(rule.selector))) {
        cssAttrs.add(m[1]);
        if (m[2]) m[2].split(/\s+/).forEach((v) => v && cssAttrs.add(v));
      }
    });
  },
};

const purgecss = require("@fullhuman/postcss-purgecss")({
  content: ["./hugo_stats.json"],
  defaultExtractor: (content) => {
    const els = JSON.parse(content).htmlElements;
    return [...(els.tags || []), ...(els.classes || []), ...(els.ids || []), ...cssAttrs];
  },
  safelist: {
    standard: [
    /dark/,
    /^swiper/,
    // state classes toggled by the site's own scripts (never in the HTML)
    /^is-/,
    /^has-/,
    /^no-anim$/,
    /^(focus|focused|playing|open|collapsed|disabled|preloader)$/,
    /^fa-(plus|minus)$/,
    /^(nav-tabs|tab-content|tab-pane)$/,
    /collapsing/,
    /show/,
    // (was /[aria-expanded=true]/: an unescaped character class that matched
    //  almost every selector, so nothing was ever purged)
    /aria-expanded/,
    /^lb-/,
    /^gl/,
    /^go/,
    /^gc/,
    /^gs/,
    /^gi/,
    /^desc/,
    /^zoom/,
    /dragging/,
    /fullscreen/,
    /loaded/,
    /visible/,
    /current/,
    /active/,
    ],
  },
});

module.exports = {
  plugins: [
    ...(process.env.HUGO_ENVIRONMENT === "production" ? [collectAttrs, purgecss] : []),
  ],
};
