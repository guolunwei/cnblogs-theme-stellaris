#!/usr/bin/env node
/**
 * Stellaris build script (Node built-ins only).
 * Usage: node build.js [--out=<dir>]  or  XM_BUILD_OUT=<dir> node build.js
 * Writes only the deliverables users paste or reference via CDN:
 *   dist/custom.paste.css        page custom CSS box
 *   dist/page-begin.paste.html   page header HTML box (favicon + loading spinner)
 *   dist/page-end.paste.html     page footer HTML box (full inline edition)
 *   dist/page-end.cdn.paste.html page footer HTML box (jsDelivr CDN edition)
 *   dist/stellaris.js            standalone enhancement script for the CDN footer
 */
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "src");
const DIST = path.join(__dirname, "dist");

const CSS_ORDER = ["keep.css", "tokens.css", "base.css", "layout.css", "components.css"];
const JS_ORDER = ["adapter.js", "enhance.js"];

const rawOut = process.env.XM_BUILD_OUT
  || ((process.argv.find((a) => a.startsWith("--out=")) || "").slice(6));
const OUT = rawOut ? path.resolve(__dirname, rawOut) : DIST;

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const css = CSS_ORDER.map((f) => {
  const p = path.join(SRC, f);
  if (!fs.existsSync(p)) throw new Error("Missing CSS source: " + f);
  return `/* ==== ${f} ==== */\n` + fs.readFileSync(p, "utf8").trim() + "\n";
}).join("\n");

/* Keep line breaks but strip comments and leading whitespace: CodeMirror in the
   settings form stacks auto-indent on every paste and chokes on single-line CSS. */
const pasteCss = css
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/[ \t]+/g, " ")
  .replace(/ *\n */g, "\n")
  .replace(/\n{2,}/g, "\n")
  .replace(/^\n+|\n+$/g, "")
  .trim();

const js = JS_ORDER.map((f) => {
  const p = path.join(SRC, f);
  if (!fs.existsSync(p)) throw new Error("Missing JS source: " + f);
  const text = fs.readFileSync(p, "utf8").trim();
  if (text.includes("</script")) throw new Error(f + " contains a script-closing token");
  return `/* ==== ${f} ==== */\n` + text + "\n";
}).join("\n");

const spinner = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23e9efff'/%3E%3Cstop offset='.5' stop-color='%238ea2ff'/%3E%3Cstop offset='1' stop-color='%234cd6c4'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='24' height='24' rx='7' fill='%2307080d'/%3E%3Crect x='3.5' y='3.5' width='17' height='17' rx='5.5' fill='url(%23g)'/%3E%3Ccircle cx='14.4' cy='13' r='2.5' fill='%2307080d'/%3E%3C/svg%3E">
<div id="loading">
    <div class="spinner-box">
        <div class="blue-orbit leo"></div>
        <div class="green-orbit leo"></div>
        <div class="red-orbit leo"></div>
        <div class="white-orbit w1 leo"></div>
        <div class="white-orbit w2 leo"></div>
        <div class="white-orbit w3 leo"></div>
    </div>
</div>`;

const pageBegin = `${spinner}
`;
const pageBeginPaste = pageBegin
  .split("\n")
  .map((l) => l.replace(/^[ \t]+/, ""))
  .join("\n");

const CONFIG_BLOCK = `<!-- ===== 星轨 Stellaris · 配置（改这里就能调主题，详见 README） ===== -->
<script>
window.XM = {
  theme: "auto",   // "auto" 跟随系统 | "dark" 常驻深色 | "light" 常驻浅色
  accent: null,    // 例："#38bdf8"，留 null 用默认舱内靛蓝（深色 #93a8ff / 浅色 #4f63e6）
  logo: null,      // 例："https://.../avatar.png"，留 null 用 --xm-brand-mark 头像图（无则隐藏占位图）
  analyticsId: null,   // Baidu Tongji ID; null disables the request entirely
  cursorEffects: "https://blog-static.cnblogs.com/files/home/cursor-effects.js", // null disables; replace with your own URL
  cursorUrl: null      // override --xm-cursor at runtime; null keeps the CSS default
};
</script>`;

const pageEnd = `${CONFIG_BLOCK}

<!-- analytics: opt-in; a pasted copy must not report to the author's account -->
<script>
(function () {
  var id = window.XM && window.XM.analyticsId;
  /* Only a valid 32-char hex id fires a request; anything else fails open to no load. */
  if (typeof id !== "string" || !/^[a-f0-9]{32}$/i.test(id)) return;
  var _hmt = _hmt || [];
  /* The wrapper makes this var local; publish it so hm.js sees the global queue. */
  window._hmt = window._hmt || _hmt;
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?" + id;
  var s = document.getElementsByTagName("script")[0];
  s.parentNode.insertBefore(hm, s);
})();
</script>

<!-- cursor effect: opt-in; the default asset sits on the author's blog path -->
<script>
(function () {
  var url = window.XM && window.XM.cursorEffects;
  /* Only absolute http(s) URLs are injectable; anything else fails open to no load.
     Keep this check backslash-free: this whole block lives in a template literal. */
  if (typeof url !== "string") return;
  /* Mouse-only click effect: skip on touch devices so no full-screen fixed canvas covers the header */
  if (window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
  var scheme = url.toLowerCase();
  if (scheme.indexOf("http://") !== 0 && scheme.indexOf("https://") !== 0) return;
  var s = document.createElement("script");
  s.src = url;
  document.head.appendChild(s);
})();
</script>

<!-- ===== 星轨 Stellaris · 增强脚本（零依赖原生 JS） ===== -->
<script>
${js}
</script>
`;

const stripLeading = (html) => html
  .split("\n")
  .map((l) => l.replace(/^[ \t]+/, ""))
  .join("\n");
const pageEndPaste = stripLeading(pageEnd);

/* CDN footer swaps only the 4th inline script block for a synchronous tag;
   async/defer would race the early theme attribute and load listeners. */
const CDN_SCRIPT_TAG = `<script src="https://cdn.jsdelivr.net/gh/guolunwei/cnblogs-theme-stellaris@main/dist/stellaris.js"></script>`;
const enhanceInline = `<script>\n${js}\n</script>`;
if (!pageEnd.includes(enhanceInline)) {
  throw new Error("Cannot locate the inline enhance block in pageEnd");
}
const pageEndCdn = pageEnd.replace(enhanceInline, () => CDN_SCRIPT_TAG);
const pageEndCdnPaste = stripLeading(pageEndCdn);

/* Compile the exact output strings: template literals eat backslash escapes. */
function compile(code, label) {
  try {
    new Function(code);
  } catch (err) {
    throw new Error(label + " has a syntax error: " + err.message);
  }
}

function compileInlineBlocks(html, label) {
  const scriptRe = /<script>([\s\S]*?)<\/script>/g;
  let match, n = 0;
  while ((match = scriptRe.exec(html)) !== null) {
    compile(match[1], label + " inline script #" + (++n));
  }
  return n;
}

compile(js, "dist/stellaris.js");
compileInlineBlocks(pageEnd, "page-end.html");
compileInlineBlocks(pageEndPaste, "page-end.paste.html");
compileInlineBlocks(pageEndCdn, "page-end.cdn.html");
compileInlineBlocks(pageEndCdnPaste, "page-end.cdn.paste.html");

const files = [
  ["custom.paste.css", pasteCss],
  ["page-begin.paste.html", pageBeginPaste],
  ["page-end.paste.html", pageEndPaste],
  ["page-end.cdn.paste.html", pageEndCdnPaste],
  ["stellaris.js", js]
];
files.forEach(([name, content]) => fs.writeFileSync(path.join(OUT, name), content, "utf8"));

const kb = (n) => (n / 1024).toFixed(1) + " KB";
console.log("Build OK -> " + OUT);
files.forEach(([name]) => {
  console.log("  " + name.padEnd(24) + kb(fs.statSync(path.join(OUT, name)).size));
});
