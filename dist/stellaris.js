/* ==== adapter.js ==== */
/* ==========================================================================
   Stellaris · DOM selector adapter
   Collects platform-private selectors in one registry so the enhancement
   layer can stay skin-agnostic. enhance.js consumes pick()/pickAll() only.
   Runs before enhance.js (see build.js JS_ORDER) as a standalone IIFE.
   ========================================================================== */
(function () {
  "use strict";

  var XM = window.XM || {};

  /* Registry is grouped by skin/skeleton. Each key holds an ordered array of
     candidate selectors; the first matching candidate wins. Multiple
     candidates absorb known cnblogs drift (see docs/adapter.md). */
  var XM_SELECTORS = {
    simplememory: {
      postBody:          ["#cnblogs_post_body", ".postCon", "#post_detail", ".postBody"],
      header:            ["#header", "#blogTitle", "header.site"],
      sideBar:           ["#sideBar", "#sidebar", ".sideBar"],
      navMenuLinks:      ["#navList a.menu", "#navList a", ".menu a"],
      blogLogo:          ["#blogLogo", ".blogLogo", "#blogLogo img"],
      blogLogoLink:      ["#lnkBlogLogo", "a#lnkBlogLogo"],
      tagCloud:          [".catListTag", "#sidebar_tag", ".tag-cloud", "#tagCloud"],
      archiveMonthItems: [".entrylistItem", ".entrylistItemPostCon", ".post-list-item"],
      archiveDayTitles:  [".day > .postTitle", ".day .postTitle", ".postTitle"],
      /* List-page meta cleanup: platform strings ("posted @", "阅读(12)") and
         the read-more link trapped inside the clamped excerpt. */
      postMeta:          [".day .postDesc", ".postDesc", ".entrylistItemPostDesc"],
      postDateLink:      [".day .dayTitle a", ".entrylistItem a[title='permalink']"],
      excerptDesc:       [".c_b_p_desc"],
      readMoreLink:      [".c_b_p_desc_readmore"],
      sidebarBlocks:     ["#sideBarMain .sidebar-block", "#sideBarMain #sidebar_categories"],
      postDays:          [".day"],
      hljsLineTable:     ["table.hljs-ln", ".hljs-ln"],
      tocButton:         [".cnblogs-toc-button", ".toc-button"],
      /* Root-level nodes that enhance.js used to hard-code via getElementById /
         querySelectorAll. Keeping them here lets missing skeletons degrade. */
      loading:           ["#loading"],
      codeBlocks:        ["#cnblogs_post_body pre, .postCon pre"],
      mainContent:       ["#mainContent"],
      tagList:           ["#taglist, .catListTag, #sidebar_toptags"]
    },
    fallback: {
      postBody:          ["article", ".post-content", ".entry-content", "#content"],
      header:            ["header", "#top", ".site-header"],
      sideBar:           ["aside", "#side", ".sidebar"],
      navMenuLinks:      ["nav a", ".nav a"],
      blogLogo:          [".logo img", "header img"],
      blogLogoLink:      ["a.logo", 'a[href="/"]'],
      tagCloud:          [".tags", ".tagcloud", ".widget_tag_cloud"],
      archiveMonthItems: [".archive-item", ".post-list-item", ".entry-list > li"],
      archiveDayTitles:  [".post-title", "h2.postTitle", ".entry-title"],
      postMeta:          [".post-meta", ".post-info", ".postDesc"],
      postDateLink:      [".post-date a", "time a"],
      excerptDesc:       [".excerpt", ".summary", ".c_b_p_desc"],
      readMoreLink:      [".read-more", ".more-link"],
      sidebarBlocks:     ["aside .widget", ".sidebar .widget", "#sidebar .widget"],
      hljsLineTable:     ["table.hljs-ln"],
      tocButton:         [".toc-toggle", ".toc-button"],
      /* Keep code-copy usable on skins without the SimpleMemory containers. */
      codeBlocks:        ["pre"],
      mainContent:       ["main", "#content"],
      tagList:           [".tags", ".tagcloud"]
    }
  };

  /* Custom selectors merge per key (override, not wholesale replace). Custom
     candidates go first, built-in ones stay as a fallback. Invalid selector
     strings are rejected here so one bad value cannot poison a whole key. */
  function validSelector(s) {
    if (typeof s !== "string" || !s) return false;
    try {
      document.querySelector(s);
      return true;
    } catch (e) {
      return false;
    }
  }

  function asArray(v) {
    if (Array.isArray(v)) return v;
    if (typeof v === "string") return [v];
    return null;
  }

  function unique(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (out.indexOf(list[i]) === -1) out.push(list[i]);
    }
    return out;
  }

  function mergeKey(group, key, v) {
    var arr = asArray(v);
    if (!arr) return;
    var clean = arr.filter(validSelector);
    if (!clean.length) return; /* all invalid: keep the built-in candidates */
    if (!XM_SELECTORS[group]) XM_SELECTORS[group] = {};
    var base = XM_SELECTORS[group][key] || [];
    XM_SELECTORS[group][key] = unique(clean.concat(base));
  }

  function applyCustom(custom) {
    if (!custom || typeof custom !== "object") return;
    Object.keys(custom).forEach(function (name) {
      var v = custom[name];
      if (asArray(v)) {
        /* Flat form: { postBody: ["..."] } merges into the default group. */
        mergeKey("simplememory", name, v);
      } else if (v && typeof v === "object") {
        /* Grouped form: { simplememory: { postBody: ["..."] } }. */
        Object.keys(v).forEach(function (key) {
          mergeKey(name, key, v[key]);
        });
      }
    });
  }

  applyCustom(XM.selectors);

  function candidates(key, group) {
    var out = [];
    var primary = XM_SELECTORS[group];
    if (primary && primary[key]) out = out.concat(primary[key]);
    /* The fallback group always trails, so a missing skin node degrades quietly. */
    if (group !== "fallback" && XM_SELECTORS.fallback && XM_SELECTORS.fallback[key]) {
      out = out.concat(XM_SELECTORS.fallback[key]);
    }
    return out;
  }

  /* Return the first matching node for a component key, or null. No match is
     a normal outcome: the caller silently skips that component (see
     enhance.js initLogo's isolated try/catch). Never throws, never creates
     placeholder nodes, never blocks later init. */
  function pick(key, group) {
    var list = candidates(key, group || "simplememory");
    for (var i = 0; i < list.length; i++) {
      try {
        var node = document.querySelector(list[i]);
        if (node) return node;
      } catch (e) {
        continue;
      }
    }
    return null;
  }

  function pickAll(key, group) {
    var list = candidates(key, group || "simplememory");
    var out = [];
    for (var i = 0; i < list.length; i++) {
      try {
        var nodes = document.querySelectorAll(list[i]);
        for (var j = 0; j < nodes.length; j++) out.push(nodes[j]);
      } catch (e) {
        continue;
      }
    }
    return out;
  }

  /* Single public handle for enhance.js and console inspection. A second
     global alias would drift out of sync with the merged registry. */
  window.XM_ADAPTER = {
    SELECTORS: XM_SELECTORS,
    pick: pick,
    pickAll: pickAll
  };
})();

/* ==== enhance.js ==== */
/* ==========================================================================
   星轨 Stellaris · 渐进增强脚本（原生 JS，零依赖）
   功能：三态主题 / 阅读进度 / 返回顶部 / 目录 TOC / 代码块复制 / loading 兜底
        / window.XM.logo / 运行时页头偏移 / 原生 dialog 图片灯箱
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- 0. 适配层接入 + 配置归一化 ---------- */
  var AD = window.XM_ADAPTER || null;

  /* All platform-private selectors live in adapter.js; enhance.js only asks
     for a component key. pickAll() merges every candidate, so de-duplicate. */
  function pick(key) {
    try {
      return AD && typeof AD.pick === "function" ? AD.pick(key) : null;
    } catch (e) {
      return null;
    }
  }
  function pickAll(key) {
    var list;
    try {
      list = AD && typeof AD.pickAll === "function" ? AD.pickAll(key) : [];
    } catch (e) {
      return [];
    }
    var out = [], i;
    for (i = 0; i < list.length; i++) {
      if (out.indexOf(list[i]) === -1) out.push(list[i]);
    }
    return out;
  }

  function isPlainObject(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
  }
  var FEATURE_KEYS = ["toc", "copy", "lineNumbers", "lightbox", "readingTime", "progress", "metaText"];

  /* The value is embedded in url("...") via setProperty; reject anything that
     could close the string or inject a new CSS declaration/rule. */
  function validCursorUrl(v) {
    if (typeof v !== "string") return false;
    if (!/^(https?:\/\/|data:image\/)/i.test(v)) return false;
    return !/[";}]/.test(v);
  }

  /* Pure: never writes back to window.XM. Illegal values fail open to defaults
     so a partially valid config can never be half-applied. */
  function normalizeConfig(raw) {
    var src = isPlainObject(raw) ? raw : {};
    var out = {
      theme: "auto",
      accent: null,
      logo: null,
      debug: false,
      features: {},
      selectors: null,
      cursorUrl: null
    };
    var i;
    for (i = 0; i < FEATURE_KEYS.length; i++) out.features[FEATURE_KEYS[i]] = true;

    if (src.theme === "auto" || src.theme === "dark" || src.theme === "light") out.theme = src.theme;
    if (typeof src.accent === "string" && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(src.accent)) {
      out.accent = src.accent;
    }
    if (typeof src.logo === "string" && src.logo) out.logo = src.logo;
    if (validCursorUrl(src.cursorUrl)) out.cursorUrl = src.cursorUrl;
    if (src.debug === true) out.debug = true;
    if (isPlainObject(src.features)) {
      for (i = 0; i < FEATURE_KEYS.length; i++) {
        if (src.features[FEATURE_KEYS[i]] === false) out.features[FEATURE_KEYS[i]] = false;
      }
    }
    /* selectors are consumed by adapter.js before this script runs; keep a
       read-only reference here, never mutate the registry or window.XM. */
    if (isPlainObject(src.selectors)) out.selectors = src.selectors;
    return out;
  }
  var cfg = normalizeConfig(window.XM);

  function warn(msg) {
    if (cfg.debug !== true) return;
    try { console.warn("[XM] " + msg); } catch (e) {}
  }

  var STORE_KEY = "xm-theme-mode";
  var RAIL_KEY = "xm-rail-mode";
  var root = document.documentElement;

  /* ---------- 1. 主题三态（立即执行，避免闪白） ---------- */
  var STATE = ["auto", "dark", "light"];
  function validMode(v) {
    return v === "auto" || v === "dark" || v === "light";
  }
  /* 优先级固定 localStorage > cfg.theme > auto；非法值视为无值。
     "auto" 是合法存储值，绝不能被当作非法丢弃。 */
  function resolveMode(saved) {
    if (validMode(saved)) return saved;
    if (validMode(cfg.theme)) return cfg.theme;
    return "auto";
  }

  /* 只用于判读「当前外观」（深/浅），绝不驱动状态机。 */
  function effectiveMode() {
    var attr = root.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    try {
      return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    } catch (e) {
      return "dark";
    }
  }

  var storageOK = true;
  var saved = null;
  try {
    saved = localStorage.getItem(STORE_KEY);
  } catch (e) {
    storageOK = false;
  }

  var mode = resolveMode(saved);
  /* auto 也显式写属性：tokens.css 的 :root:not([data-theme="dark"]) 依赖它。 */
  root.setAttribute("data-theme", mode);
  /* "auto" is a real stored state: persist it explicitly, never removeItem. */
  if (saved !== mode) {
    try { localStorage.setItem(STORE_KEY, mode); } catch (e) { storageOK = false; }
  }

  /* ---------- 1b. 目录轨偏好（收起 / 固定），先写属性避免首屏跳动 ---------- */
  var railOn = true;
  try {
    if (localStorage.getItem(RAIL_KEY) === "off") railOn = false;
  } catch (e) {}
  if (!railOn) root.setAttribute("data-xm-rail", "off");
  function savePref(key, val) {
    try { localStorage.setItem(key, val); return true; } catch (e) { return false; }
  }

  /* 自定义主色覆盖（可选）：合法时四项全写，非法时全不写 */
  function applyAccent() {
    if (!cfg.accent) return;
    root.style.setProperty("--xm-accent", cfg.accent);
    root.style.setProperty("--xm-accent-text", cfg.accent);
    root.style.setProperty("--xm-accent-soft", hexToRgba(cfg.accent, 0.14));
    /* Keep the ambient glow in sync with a custom accent; --xm-glow was an orphan. */
    root.style.setProperty("--xm-glow-color", hexToRgba(cfg.accent, 0.22));
  }

  function hexToRgba(hex, alpha) {
    var h = String(hex).replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (h.length !== 6 || isNaN(n)) return "rgba(95,178,255," + alpha + ")";
    return (
      "rgba(" +
      ((n >> 16) & 255) + "," +
      ((n >> 8) & 255) + "," +
      (n & 255) + "," +
      alpha + ")"
    );
  }

  applyAccent();

  /* ---------- 2. DOM 就绪后的增强 ---------- */
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  /* 所有图标 svg 统一 aria-hidden + focusable=false；innerHTML 仅接收本文件内的静态常量，
     不拼接任何不可信字符串（TOC 目录项与 logo 一律 textContent / setAttribute）。 */
  var ICON_SUN =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';
  var ICON_MOON =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var ICON_AUTO =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 6.5a5.5 5.5 0 0 1 0 11"/></svg>';
  var ICON_TOP =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  var ICON_TOC =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 6h16M4 12h11M4 18h7"/><circle cx="20" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="14" cy="18" r="1" fill="currentColor" stroke="none"/></svg>';
  var ICON_CHEVRON =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
  /* Rail collapse (double chevron right) / pin back to the side column. */
  var ICON_RAIL_HIDE =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 6l6 6-6 6M13 6l6 6-6 6"/></svg>';
  var ICON_RAIL_PIN =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/></svg>';
  /* Reading-progress ring around the back-to-top button; dashoffset driven by --xm-scroll-pct. */
  var ICON_RING =
    '<svg class="xm-ring" viewBox="0 0 52 52" aria-hidden="true" focusable="false"><circle class="xm-ring__track" cx="26" cy="26" r="24"/><circle class="xm-ring__bar" cx="26" cy="26" r="24" pathLength="100"/></svg>';

  /* 「点下去会变成什么」：auto→MOON(下一态 dark)、dark→SUN(下一态 light)、light→AUTO(下一态 auto) */
  var ICON_BY_MODE = { auto: ICON_MOON, dark: ICON_SUN, light: ICON_AUTO };
  var LABEL_BY_MODE = {
    auto: "主题：跟随系统，点击切换为固定深色",
    dark: "主题：固定深色，点击切换为固定浅色",
    light: "主题：固定浅色，点击切换为跟随系统"
  };

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  ready(function () {
    /* ---- 共享状态：所有组件闭包共用；任一组件失败不得中断其余初始化 ---- */
    var reduceMotion = false, rmq = null;
    function onReduceChange(e) { reduceMotion = !!(e && e.matches); }
    function scrollBehavior() { return reduceMotion ? "auto" : "smooth"; }

    var headerOffsetPx = 56; /* JS 未执行时的兜底，与 --xm-s14 一致 */
    var header = null, postBody = null, blocks = [];
    var headings = [];
    var bar = null, topBtn = null, fab = null, themeBtn = null;
    var tocBtn = null, tocPanel = null, tocBody = null;
    var tocBuilt = false, tocOpen = false, tocItems = [], currentActive = null, pendingFocus = null;
    var spyScheduled = false;
    /* Wide-screen sticky TOC rail (>=1440): same headings, separate anchors. */
    var rail = null, railBody = null, railItems = [], currentRail = null;
    var searchShortcutInput = null;
    var lbMask = null, lastTrigger = null, HAS_SHOWMODAL = false;
    var copyStatus = null;
    var lnTimer = null, lnObs = null, contentObs = null;
    var ticking = false;

    /* Each component is isolated: a failure never writes DOM, never toasts,
       and never blocks the remaining initializers (qa-checklist §3.1). */
    function guard(name, fn) {
      try { fn(); } catch (e) {
        warn(name + " skipped: " + (e && e.message ? e.message : e));
      }
    }

    var TOC_PANEL_ID = "xm-toc-panel";
    var TOC_TITLE_ID = "xm-toc-title";

    /* ---- 标题工具 ---- */
    function collectHeadings(host) {
      var out = [];
      if (!host) return out;
      Array.prototype.forEach.call(host.querySelectorAll("h2,h3"), function (h) {
        if (h.closest && h.closest("blockquote,pre,table,figcaption")) return;
        if (h.getAttribute("aria-hidden") === "true") return;
        if (h.getClientRects && h.getClientRects().length === 0) return;
        out.push(h);
      });
      return out;
    }

    /* 标题纯文本：排除 .cnblogs-toc-button 子树与 aria-hidden 节点，img 取 alt，合并空白 */
    function headingText(h) {
      var parts = [];
      function walk(node) {
        if (node.nodeType === 3) {
          parts.push(node.nodeValue);
          return;
        }
        if (node.nodeType !== 1) return;
        if (node.getAttribute("aria-hidden") === "true") return;
        if (node.classList && (node.classList.contains("cnblogs-toc-button") || node.classList.contains("xm-anchor"))) return;
        if (node.tagName === "IMG") {
          parts.push(node.getAttribute("alt") || "");
          return;
        }
        for (var i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i]);
      }
      for (var j = 0; j < h.childNodes.length; j++) walk(h.childNodes[j]);
      var t = parts.join("").replace(/\s+/g, " ").trim();
      return t || "（无标题）";
    }

    function slugify(s) {
      return (
        s
          .toLowerCase()
          .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
          .replace(/^-+|-+$/g, "") || "sec"
      );
    }

    /* 已有 id 原样保留、绝不改写；无 id 才生成带 xm-toc- 前缀的 slug 并全文档查重 */
    function ensureId(h) {
      if (h.id) return h.id;
      var base = "xm-toc-" + slugify(headingText(h));
      var id = base, n = 1;
      while (document.getElementById(id)) id = base + "-" + n++;
      h.id = id;
      return id;
    }
    function prepHeading(h) {
      var id = ensureId(h);
      if (!h.hasAttribute("data-xm-toc")) {
        h.setAttribute("data-xm-toc", "1");
        h.setAttribute("tabindex", "-1");
      }
      ensureAnchor(h, id);
      return id;
    }

    /* Section anchor: a "#" button revealed on heading hover/focus. It copies a
       permalink and never navigates, so the reading position stays put. */
    function ensureAnchor(h, id) {
      if (!id || h.querySelector(".xm-anchor")) return;
      var btn = el("button", "xm-anchor", "#");
      btn.type = "button";
      btn.title = "复制本节链接";
      btn.setAttribute("aria-label", "复制本节链接");
      btn.addEventListener("click", function () {
        var url = location.href.split("#")[0] + "#" + encodeURIComponent(id);
        var hash = "#" + encodeURIComponent(id);
        /* 锚点点击先滚到本节（scroll-margin-top 让标题落在吸顶头下方），再复制链接 */
        function go() {
          if (typeof h.scrollIntoView !== "function") return;
          try {
            h.scrollIntoView({ block: "start", behavior: scrollBehavior() });
          } catch (e) {
            h.scrollIntoView();
          }
        }
        function ok() {
          btn.classList.add("is-done");
          btn.textContent = "✓";
          announce("已复制本节链接");
          try { history.replaceState(null, "", hash); } catch (e) {}
          setTimeout(function () {
            btn.classList.remove("is-done");
            btn.textContent = "#";
          }, 1600);
        }
        function bad() {
          announce("已跳到本节，链接复制失败");
          try { history.replaceState(null, "", hash); } catch (e) { location.hash = encodeURIComponent(id); }
        }
        go();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(ok, function () {
            if (fallbackCopy(url)) ok(); else bad();
          });
        } else if (fallbackCopy(url)) ok(); else bad();
      });
      h.appendChild(btn);
    }

    /* ---- TOC 构建 ---- */
    function buildToc() {
      var nav = el("nav", "xm-toc__nav");
      nav.setAttribute("aria-label", "文章目录");
      var topOl = el("ol", "xm-toc__list");
      topOl.setAttribute("role", "list");
      var lastH2Li = null;
      tocItems = [];
      Array.prototype.forEach.call(headings, function (h) {
        var id = prepHeading(h);
        var text = headingText(h);
        var li = el("li", "xm-toc__item" + (h.tagName === "H3" ? " xm-toc__item--l3" : ""));
        var a = el("a");
        a.setAttribute("href", "#" + encodeURIComponent(id));
        a.textContent = text; /* 禁止 innerHTML */
        li.appendChild(a);
        if (h.tagName === "H2") {
          topOl.appendChild(li);
          lastH2Li = li;
          lastH2Li.__xmSub = null;
        } else if (lastH2Li) {
          var sub = lastH2Li.__xmSub;
          if (!sub) {
            sub = el("ol", "xm-toc__list xm-toc__list--sub");
            sub.setAttribute("role", "list");
            lastH2Li.appendChild(sub);
            lastH2Li.__xmSub = sub;
          }
          sub.appendChild(li);
        } else {
          /* 只有 h3、没有前置 h2：渲染为顶层项，不造空 h2 父节点 */
          topOl.appendChild(li);
        }
        tocItems.push({ a: a, heading: h, li: li });
      });
      nav.appendChild(topOl);
      tocBody.appendChild(nav);
      tocBuilt = true;
    }

    /* scroll-spy：先全读 rect.top 再全写；唯一 aria-current="location"。
       宽屏目录轨（rail）与浮层目录共用同一组 headings / 同一个 activeIdx。 */
    function updateSpy() {
      if (!headings.length) return;
      if (!tocOpen && !railItems.length) return;
      var line = headerOffsetPx + 16;
      var tops = headings.map(function (h) {
        return h.getBoundingClientRect().top;
      });
      var doc = document.documentElement;
      var atBottom = doc.scrollHeight - (doc.scrollTop + doc.clientHeight) <= 32;
      var activeIdx = -1;
      if (atBottom) {
        activeIdx = headings.length - 1;
      } else {
        for (var i = 0; i < tops.length; i++) {
          if (tops[i] <= line && (activeIdx === -1 || tops[i] > tops[activeIdx])) activeIdx = i;
        }
        if (doc.scrollTop < 8) activeIdx = -1; /* 文章顶部不高亮任何项 */
      }

      /* Panel list: only while open, index-aligned with headings (1:1). */
      var next = tocOpen && tocBuilt && activeIdx >= 0 && tocItems[activeIdx] ? tocItems[activeIdx].a : null;
      if (next !== currentActive) {
        if (currentActive) {
          currentActive.removeAttribute("aria-current");
          currentActive.classList.remove("is-active");
        }
        currentActive = next;
        if (currentActive) {
          currentActive.setAttribute("aria-current", "location");
          currentActive.classList.add("is-active");
        }
      }

      /* Sticky rail list. */
      if (railItems.length) {
        var rnext = activeIdx >= 0 ? railItems[activeIdx] : null;
        if (rnext !== currentRail) {
          if (currentRail) {
            currentRail.removeAttribute("aria-current");
            currentRail.classList.remove("is-active");
          }
          currentRail = rnext;
          if (currentRail) {
            currentRail.setAttribute("aria-current", "location");
            currentRail.classList.add("is-active");
          }
        }
      }
    }

    function scheduleSpy() {
      if (spyScheduled) return;
      spyScheduled = true;
      window.requestAnimationFrame(function () {
        spyScheduled = false;
        updateSpy();
      });
    }

    function openToc() {
      if (tocOpen || !tocPanel) return;
      tocOpen = true;
      tocBtn.setAttribute("aria-expanded", "true");
      tocPanel.hidden = false;
      if (!tocBuilt) buildToc(); /* 首次展开才懒构建 */
      updateSpy(); /* 展开立即重算 */
    }
    function closeToc(returnFocus) {
      if (!tocOpen) return;
      tocOpen = false;
      tocBtn.setAttribute("aria-expanded", "false");
      tocPanel.hidden = true; /* 真隐藏：移出 Tab 序列与无障碍树 */
      if (currentActive) {
        currentActive.removeAttribute("aria-current");
        currentActive.classList.remove("is-active");
      }
      currentActive = null;
      if (returnFocus) {
        try { tocBtn.focus(); } catch (e) {}
      }
    }
    function toggleToc() {
      if (tocOpen) closeToc(false);
      else openToc();
    }

    /* 滚动结束后把焦点送到目标标题（不二次跳动） */
    function whenScrollSettled(cb) {
      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        cb();
      };
      if ("onscrollend" in window) {
        var h = function () {
          window.removeEventListener("scrollend", h);
          finish();
        };
        window.addEventListener("scrollend", h, { once: true });
        setTimeout(function () {
          window.removeEventListener("scrollend", h);
          finish();
        }, 900);
      } else {
        var last = window.scrollY, stable = 0, t0 = Date.now();
        (function tick() {
          var y = window.scrollY;
          if (y === last) stable++;
          else { stable = 0; last = y; }
          if (stable >= 4 || Date.now() - t0 > 900) {
            finish();
            return;
          }
          window.requestAnimationFrame(tick);
        })();
      }
    }

    function buildTocPanel() {
      tocPanel = el("div", "xm-toc");
      tocPanel.id = TOC_PANEL_ID;
      tocPanel.setAttribute("aria-labelledby", TOC_TITLE_ID);
      tocPanel.hidden = true; /* 三档断点一律默认折叠 */

      var head = el("div", "xm-toc__head");
      var title = el("h2", "xm-toc__title");
      title.id = TOC_TITLE_ID;
      title.textContent = "目录";
      var toggle = el("button", "xm-toc__toggle");
      toggle.type = "button";
      toggle.setAttribute("aria-label", "关闭目录");
      toggle.innerHTML = ICON_CHEVRON;
      toggle.addEventListener("click", function () { closeToc(true); });
      /* Pin back to the sticky rail: only rendered visibly on >=1440 while collapsed. */
      var pin = el("button", "xm-toc__pin");
      pin.type = "button";
      pin.title = "固定目录到侧边";
      pin.setAttribute("aria-label", "固定目录到侧边");
      pin.innerHTML = ICON_RAIL_PIN;
      pin.addEventListener("click", function () {
        if (!rail) return;
        setRail(true, true);
      });
      var tools = el("div", "xm-toc__tools");
      tools.appendChild(pin);
      tools.appendChild(toggle);
      head.appendChild(title);
      head.appendChild(tools);

      tocBody = el("div", "xm-toc__body");
      tocBody.setAttribute("tabindex", "0");
      tocBody.setAttribute("role", "region");
      tocBody.setAttribute("aria-label", "目录列表");

      tocPanel.appendChild(head);
      tocPanel.appendChild(tocBody);
      document.body.appendChild(tocPanel);

      /* 点击目录项：捕获阶段同步再测一次偏移；不 preventDefault，靠 scroll-margin-top 补偿 */
      tocPanel.addEventListener(
        "click",
        function (e) {
          measureHeader();
          var a = e.target && e.target.closest ? e.target.closest("a[href^='#']") : null;
          if (!a) return;
          var hash = a.getAttribute("href").slice(1);
          var target = null;
          try { target = document.getElementById(decodeURIComponent(hash)); }
          catch (err) { target = document.getElementById(hash); }
          if (!target) return;
          if (window.innerWidth > 900) {
            pendingFocus = target;
            whenScrollSettled(function () {
              if (!pendingFocus) return;
              try { pendingFocus.focus({ preventScroll: true }); }
              catch (err) {
                try { pendingFocus.focus(); } catch (e2) {}
              }
              pendingFocus = null;
            });
          } else {
            /* ≤900px 自动收起 + 焦点回触发按钮 */
            closeToc(true);
          }
        },
        true
      );

      /* Modal lightbox owns the backdrop: never let its clicks collapse the TOC
         (A14). Escape is handled by the single dispatcher in initEscape(). */
      document.addEventListener("click", function (e) {
        if (!tocOpen) return;
        if (lbMask && lbMask.open) return;
        if (tocPanel.contains(e.target) || (tocBtn && tocBtn.contains(e.target))) return;
        closeToc(false);
      });

      /* 老浏览器降级：hashchange 后二次微调（scroll-margin-top 未生效时） */
      window.addEventListener("hashchange", function () {
        var hash = location.hash.slice(1);
        if (!hash) return;
        var t = null;
        try { t = document.getElementById(decodeURIComponent(hash)); }
        catch (err) { t = document.getElementById(hash); }
        if (!t) return;
        window.requestAnimationFrame(function () {
          var r = t.getBoundingClientRect();
          if (r.top < headerOffsetPx - 4) window.scrollBy(0, r.top - headerOffsetPx);
        });
      });
    }

    /* New headings added by the highlighter/lazy content: rebuild the list but
       keep existing ids (prepHeading never overwrites them), so hrefs stay put. */
    function refreshToc() {
      headings = collectHeadings(postBody);
      if (railBody) buildRail();
      if (!tocBuilt || !tocPanel || !tocBody) return;
      tocBody.innerHTML = "";
      tocItems = [];
      buildToc();
      currentActive = null;
      updateSpy();
    }

    /* ---- 代码块辅助 ---- */
    function nativeLnTable(pre) {
      return pre.querySelector("table.hljs-ln");
    }
    function codeTextOf(pre) {
      var table = nativeLnTable(pre);
      if (table) {
        var cells = table.querySelectorAll("td.hljs-ln-code");
        if (cells.length) {
          var parts = [];
          Array.prototype.forEach.call(cells, function (td) {
            parts.push((td.textContent || "").replace(/\r?\n$/, ""));
          });
          return parts.join("\n");
        }
      }
      var code = pre.querySelector("code") || pre;
      return code.innerText || code.textContent || "";
    }
    function dropGutter(pre) {
      var g = pre.querySelector(".xm-code-ln");
      if (g) pre.removeChild(g);
      pre.classList.remove("has-ln");
    }
    function buildGutter(pre) {
      if (nativeLnTable(pre)) { dropGutter(pre); return; }
      if (pre.querySelector(".xm-code-ln")) return;
      var code = pre.querySelector("code") || pre;
      var text = code.textContent || "";
      var lines = text.replace(/\r?\n$/, "").split("\n").length;
      if (lines < 1) lines = 1;
      var gutter = document.createElement("div");
      gutter.className = "xm-code-ln";
      gutter.setAttribute("aria-hidden", "true");
      var buf = "";
      for (var i = 1; i <= lines; i++) buf += i + (i < lines ? "\n" : "");
      gutter.textContent = buf;
      /* Match the real code line-height, otherwise rows drift apart. */
      try { gutter.style.lineHeight = getComputedStyle(code).lineHeight; } catch (e) {}
      pre.insertBefore(gutter, code);
      pre.classList.add("has-ln");
    }
    function settleLn() {
      Array.prototype.forEach.call(blocks, function (pre) {
        if (nativeLnTable(pre)) dropGutter(pre);
        else buildGutter(pre);
      });
    }

    /* Return boolean so the caller can distinguish success from failure and
       never show "copied" when the legacy path actually failed. */
    function fallbackCopy(text) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = !!document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    /* One polite live region shared by copy / anchor / link feedback. */
    function statusNode() {
      if (!copyStatus) {
        copyStatus = el("div", "xm-sr-only");
        copyStatus.id = "xm-copy-status";
        copyStatus.setAttribute("role", "status");
        copyStatus.setAttribute("aria-live", "polite");
        copyStatus.setAttribute("aria-atomic", "true");
        document.body.appendChild(copyStatus);
      }
      return copyStatus;
    }

    /* Synchronous clear + rAF rewrite: two rapid clicks produce two separate
       "" -> text transitions, so the live region announces each one. */
    function announce(msg) {
      var node = statusNode();
      node.textContent = "";
      window.requestAnimationFrame(function () {
        node.textContent = msg;
      });
    }

    /* ---- 灯箱（原生 dialog + showModal） ---- */
    function markZoomable() {
      if (!cfg.features.lightbox || !postBody) return;
      Array.prototype.forEach.call(postBody.querySelectorAll("img"), function (img) {
        if (img.getAttribute("data-xm-zoom") === "1") return; /* 幂等 */
        /* Only bare images: never hijack a link-wrapped image (A03). */
        if (img.closest && img.closest("a")) return;
        /* No inline style.cursor: the cursor stays in CSS (keep.css). */
        img.setAttribute("data-xm-zoom", "1");
        img.setAttribute("tabindex", "0");
        img.setAttribute("role", "button");
        var alt = img.getAttribute("alt");
        img.setAttribute("aria-label", "放大查看图片" + (alt ? "：" + alt : ""));
      });
    }

    function cleanupLightbox() {
      document.body.classList.remove("xm-lb-open");
      if (lbMask) {
        var old = lbMask.querySelector("img");
        if (old) lbMask.removeChild(old);
      }
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        try { lastTrigger.focus(); } catch (e) {}
      }
      lastTrigger = null;
    }

    function openLightbox(src, alt) {
      if (!lbMask) {
        lbMask = document.createElement("dialog");
        lbMask.className = "xm-lightbox";
        lbMask.setAttribute("aria-label", "图片查看");
        lbMask.addEventListener("click", function (e) {
          if (e.target === lbMask) closeLightbox(); /* A12: blank backdrop only */
        });
        lbMask.addEventListener("close", cleanupLightbox);
        var closeBtn = el("button", "xm-lightbox__close");
        closeBtn.type = "button";
        closeBtn.setAttribute("aria-label", "关闭图片查看");
        closeBtn.textContent = "×";
        closeBtn.addEventListener("click", function () { closeLightbox(); });
        lbMask.appendChild(closeBtn);
        document.body.appendChild(lbMask);
      } else {
        var prev = lbMask.querySelector("img");
        if (prev) lbMask.removeChild(prev);
      }
      var limg = document.createElement("img");
      limg.src = src;
      limg.alt = alt || "";
      lbMask.appendChild(limg);

      document.body.classList.add("xm-lb-open");
      if (HAS_SHOWMODAL) {
        lbMask.setAttribute("aria-modal", "true"); /* A07 */
        try { lbMask.showModal(); }
        catch (e) {
          lbMask.setAttribute("aria-modal", "false");
          lbMask.setAttribute("open", "");
        }
      } else {
        /* Degraded: no native modality, so state it explicitly. */
        lbMask.setAttribute("aria-modal", "false");
        lbMask.setAttribute("open", "");
      }
      var cb = lbMask.querySelector(".xm-lightbox__close");
      if (cb) { try { cb.focus(); } catch (e) {} } /* A08 */
    }

    function closeLightbox() {
      if (!lbMask || !lbMask.open) return;
      if (HAS_SHOWMODAL && typeof lbMask.close === "function") {
        lbMask.close(); /* fires "close" -> cleanupLightbox() */
      } else {
        lbMask.removeAttribute("open");
        cleanupLightbox();
      }
    }

    function openZoom(img) {
      var src = img.currentSrc || img.getAttribute("src") || "";
      if (!src) return; /* 全局不变量：绝不造 src="" 的 img */
      lastTrigger = img;
      openLightbox(src, img.getAttribute("alt") || "");
    }

    /* ---- 组件初始化（逐个独立 try/catch） ---- */
    function initLoadingGuard() {
      var loading = pick("loading");
      function killLoading() {
        if (loading && loading.style.display !== "none") {
          loading.style.transition = "opacity .3s ease";
          loading.style.opacity = "0";
          setTimeout(function () { loading.style.display = "none"; }, 300);
        }
      }
      window.addEventListener("load", function () { setTimeout(killLoading, 400); });
      setTimeout(killLoading, 4000);
    }

    function initReducedMotion() {
      try {
        rmq = window.matchMedia("(prefers-reduced-motion: reduce)");
        reduceMotion = !!rmq.matches;
      } catch (e) {}
      if (rmq) {
        if (rmq.addEventListener) rmq.addEventListener("change", onReduceChange);
        else if (rmq.addListener) rmq.addListener(onReduceChange);
      }
    }

    function measureHeader() {
      /* header 缺失 → 直接 return，保留 CSS 兜底 var(--xm-s14)，不写 0 */
      if (!header) return;
      var bottom = header.getBoundingClientRect().bottom + 16; /* 呼吸余量 16px = --xm-s4 */
      headerOffsetPx = Math.round(bottom);
      try { root.style.setProperty("--xm-header-offset", headerOffsetPx + "px"); } catch (e) {}
    }

    function initHeader() {
      header = pick("header");
      measureHeader();
      window.addEventListener("resize", function () {
        measureHeader();
        scheduleSpy();
      });
      window.addEventListener("load", function () {
        measureHeader();
        scheduleSpy();
      });
      if (header) {
        var stuck = false;
        var onHeaderScroll = function () {
          var s = window.scrollY > 24;
          if (s !== stuck) {
            stuck = s;
            header.classList.toggle("is-stuck", s);
            measureHeader();
            scheduleSpy();
          }
        };
        window.addEventListener("scroll", onHeaderScroll, { passive: true });
        onHeaderScroll();
      }
    }

    /* --- 导航当前项 --- */
    function initNav() {
      var here = location.pathname.replace(/\/$/, "") + location.search;
      var navLinks = pickAll("navMenuLinks");
      Array.prototype.forEach.call(navLinks, function (a) {
        var href = a.getAttribute("href") || "";
        if (!href || href.charAt(0) === "#" || href.indexOf("javascript") === 0) return;
        var abs = a.href ? a.href.replace(location.origin, "") : "";
        var key = abs.replace(/\/$/, "").split("?")[0];
        var mine = location.pathname.replace(/\/$/, "");
        if (key && key === mine) a.classList.add("is-current");
        else if (href.indexOf("javascript") === 0 && a.getAttribute("data-rss") === here) {
          a.classList.add("is-current");
        }
      });
      /* 窄屏导航横向溢出时由 CSS 给右缘渐隐提示；滚到最右取消渐隐 */
      var nav = document.getElementById("navigator");
      if (!nav) return;
      function syncNavOverflow() {
        var max = nav.scrollWidth - nav.clientWidth;
        var over = max > 1;
        nav.classList.toggle("is-overflowing", over);
        nav.classList.toggle("is-scroll-end", over && nav.scrollLeft >= max - 1);
      }
      syncNavOverflow();
      /* The action island is injected after this guard, which narrows #navigator;
         observe the element itself so the overflow hint catches that relayout. */
      if (window.ResizeObserver) {
        try { new ResizeObserver(syncNavOverflow).observe(nav); } catch (e) {}
      }
      window.addEventListener("resize", syncNavOverflow, { passive: true });
      window.addEventListener("load", syncNavOverflow);
      nav.addEventListener("scroll", syncNavOverflow, { passive: true });
    }

    /* --- 阅读进度条（features.progress） --- */
    function initProgress() {
      if (!cfg.features.progress) return;
      bar = el("div", "xm-progress");
      bar.setAttribute("aria-hidden", "true");
      document.body.appendChild(bar);
    }

    /* --- 悬浮按钮组：顺序固定 目录 / 主题 / 返回顶部 --- */
    function initFab() {
      fab = el("div", "xm-fab");
      if (cfg.features.toc && headings.length) {
        tocBtn = el("button", "xm-fab__btn xm-fab__btn--toc is-visible");
        tocBtn.type = "button";
        tocBtn.title = "目录";
        tocBtn.setAttribute("aria-label", "目录");
        tocBtn.setAttribute("aria-expanded", "false");
        tocBtn.setAttribute("aria-controls", TOC_PANEL_ID);
        tocBtn.innerHTML = ICON_TOC;
        tocBtn.addEventListener("click", toggleToc);
        fab.appendChild(tocBtn);
      }
      themeBtn = el("button", "xm-fab__btn xm-fab__btn--theme is-visible");
      themeBtn.type = "button";
      /* title / aria-label / 图标 / dataset.mode 统一由 paintThemeIcon() 按 mode 设置 */
      fab.appendChild(themeBtn);

      topBtn = el("button", "xm-fab__btn xm-fab__btn--top");
      topBtn.type = "button";
      topBtn.title = "返回顶部";
      topBtn.setAttribute("aria-label", "返回顶部");
      topBtn.innerHTML = ICON_TOP + ICON_RING;
      topBtn.hidden = true; /* 隐藏态真隐藏，移出 Tab 序列 */
      fab.appendChild(topBtn);

      document.body.appendChild(fab);
    }

    /* --- 顶栏右侧动作岛：RSS 胶囊 + 主题圆钮（从右下角 FAB 迁进顶栏） --- */
    function initHeaderActions() {
      header = header || pick("header");
      if (!header || header.querySelector(".xm-head-actions")) return;
      var box = el("div", "xm-head-actions");
      var rss = document.getElementById("blog_nav_rss");
      var rssHref = rss ? rss.getAttribute("data-rss") : "";
      if (rssHref) {
        var a = el("a", "xm-head-rss");
        a.href = rssHref;
        a.textContent = "RSS";
        a.setAttribute("aria-label", "RSS 订阅");
        box.appendChild(a);
      }
      /* 文章页：阅读设置入口由目录轨自身的收起按钮承担，顶栏不再放 Aa */
      if (themeBtn) box.appendChild(themeBtn);
      if (box.childNodes.length) header.appendChild(box);
    }

    /* --- 目录轨收起 / 固定：收起后 ≥1440 网格回到单栏并自动加宽一档，右下角 FAB 目录按钮恢复 --- */
    function setRail(on, returnFocus) {
      if (on === railOn) return;
      railOn = on;
      if (on) root.removeAttribute("data-xm-rail");
      else root.setAttribute("data-xm-rail", "off");
      savePref(RAIL_KEY, on ? "on" : "off");
      if (on) {
        if (tocOpen) closeToc(false);
        announce("已恢复宽屏固定目录");
      } else {
        announce("已收起目录，正文自动加宽");
      }
      if (!returnFocus) return;
      window.requestAnimationFrame(function () {
        var target = on
          ? (rail && rail.querySelector(".xm-tocrail__close"))
          : tocBtn;
        if (!target) return;
        try { target.focus({ preventScroll: true }); } catch (e) {}
      });
    }

    /* --- 首页 Hero 舱：用站点自身数据搭出 demo 的主视觉（仅列表首页） --- */
    function initHero() {
      var mc = pick("mainContent");
      if (!mc) return;
      var host = mc.parentElement;
      if (!host || host.querySelector(".xm-hero")) return;
      var flow = mc.querySelector(".forFlow");
      if (!flow) return;
      var first = flow.querySelector(".day");
      if (!first) return;

      function flat(node) {
        return node ? (node.textContent || "").replace(/\s+/g, " ").trim() : "";
      }
      function num(sel) {
        var m = /(\d+)/.exec(flat(first.querySelector(sel)));
        return m ? m[1] : "";
      }

      var siteName = flat(document.querySelector("#blogTitle h1 a") || document.querySelector("#blogTitle h1"));
      var subText = flat(document.querySelector("#blogTitle h2"));
      var latestTitle = flat(first.querySelector(".postTitle"));
      var titleLink = first.querySelector(".postTitle a");
      var latestHref = titleLink ? titleLink.getAttribute("href") || "" : "";
      var dateLink = first.querySelector(".dayTitle a");
      /* cnblogs archive exists only at /p/archive/YYYY/MM or /YYYY/MM/DD; /p/archive is 404 */
      var archiveMatch = dateLink && dateLink.href ? /\/p\/archive\/\d{4}\/\d{1,2}/.exec(dateLink.href) : null;
      var archiveHref = archiveMatch ? dateLink.href.slice(0, archiveMatch.index + archiveMatch[0].length) : "";
      var views = num(".post-view-count");
      var comments = num(".post-comment-count");
      var diggs = num(".post-digg-count");

      var descEl = document.querySelector('meta[name="description"]');
      var ledeText = descEl ? (descEl.getAttribute("content") || "").replace(/\s+/g, " ").trim() : "";
      if (!ledeText) ledeText = (siteName || "这里") + " 的个人博客" + (subText ? "：" + subText : "，记录代码、界面与思考。");
      if (ledeText.length > 96) ledeText = ledeText.slice(0, 94) + "…";

      var hero = el("section", "xm-hero");
      hero.setAttribute("aria-label", "站点简介");
      var copy = el("div", "xm-hero__copy");

      var badge = el("span", "xm-hero__badge");
      badge.innerHTML = "<i></i>SPATIAL EDITION · 空间光舱";
      copy.appendChild(badge);

      var title = el("div", "xm-hero__title");
      title.appendChild(document.createTextNode(siteName || "星轨 Stellaris"));
      var sub = el("span", "xm-hero__sub");
      sub.textContent = subText || "空间光舱 · SPATIAL OS";
      title.appendChild(sub);
      copy.appendChild(title);

      var lede = el("p", "xm-hero__lede");
      lede.textContent = ledeText;
      copy.appendChild(lede);

      var actions = el("div", "xm-hero__actions");
      var cta = el("a", "xm-hero__cta");
      cta.href = latestHref || "#mainContent";
      cta.textContent = "阅读最新文章 ";
      var arrow = el("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "→";
      cta.appendChild(arrow);
      actions.appendChild(cta);
      if (archiveHref) {
        var ghost = el("a", "xm-hero__ghost");
        ghost.href = archiveHref;
        ghost.textContent = "浏览归档";
        actions.appendChild(ghost);
      }
      copy.appendChild(actions);

      var scene = el("div", "xm-hero__scene");
      scene.setAttribute("aria-hidden", "true");
      var stage = el("div", "xm-hero__stage");
      stage.appendChild(el("i", "xm-hero__orb"));

      var win = el("div", "xm-hero__win");
      var barEl = el("div", "xm-hero__bar");
      barEl.innerHTML = '<span class="xm-hero__dots"><i></i><i></i><i></i></span><b>stellaris.css</b>';
      win.appendChild(barEl);
      var wbody = el("div", "xm-hero__body");
      var k = el("p", "xm-hero__k");
      k.textContent = "LATEST POST";
      wbody.appendChild(k);
      var h3 = el("h3");
      h3.textContent = latestTitle || siteName || "最新文章";
      wbody.appendChild(h3);
      wbody.appendChild(el("div", "xm-hero__ln xm-hero__ln--m"));
      wbody.appendChild(el("div", "xm-hero__ln"));
      wbody.appendChild(el("div", "xm-hero__ln xm-hero__ln--s"));
      var code = el("div", "xm-hero__code");
      var accentVal = "";
      try { accentVal = getComputedStyle(root).getPropertyValue("--xm-accent").trim(); } catch (e) {}
      code.appendChild(document.createTextNode("@layer "));
      var cb = el("b");
      cb.textContent = "tokens";
      code.appendChild(cb);
      code.appendChild(document.createTextNode(", base, layout;\n"));
      var ce = el("em");
      ce.textContent = ":root";
      code.appendChild(ce);
      code.appendChild(document.createTextNode(" {\n  --xm-accent: "));
      var cu = el("u");
      cu.textContent = accentVal || "#93a8ff";
      code.appendChild(cu);
      code.appendChild(document.createTextNode(";\n  --xm-pane: "));
      var cu2 = el("u");
      cu2.textContent = "blur(28px)";
      code.appendChild(cu2);
      code.appendChild(document.createTextNode(";\n}"));
      wbody.appendChild(code);
      win.appendChild(wbody);
      stage.appendChild(win);

      var widget = el("div", "xm-hero__widget");
      var who = el("div", "xm-hero__who");
      who.appendChild(el("span", "xm-hero__ava"));
      var whoText = el("div");
      var h4 = el("h4");
      h4.textContent = siteName || "星轨 Stellaris";
      var wp = el("p");
      wp.textContent = subText || "SPATIAL OS";
      whoText.appendChild(h4);
      whoText.appendChild(wp);
      who.appendChild(whoText);
      widget.appendChild(who);
      var nums = el("div", "xm-hero__nums");
      [[views, "阅读"], [comments, "评论"], [diggs, "推荐"]].forEach(function (pair) {
        if (!pair[0]) return;
        var d = el("div");
        var n = el("b");
        n.textContent = pair[0];
        d.appendChild(n);
        d.appendChild(document.createTextNode(pair[1]));
        nums.appendChild(d);
      });
      if (nums.childNodes.length) widget.appendChild(nums);
      stage.appendChild(widget);
      scene.appendChild(stage);

      hero.appendChild(copy);
      hero.appendChild(scene);
      if (host.id === "main") host.insertBefore(hero, host.firstChild);
      else mc.parentNode.insertBefore(hero, mc);

      /* Pointer parallax for the floating window (fine pointers only; the CSS
         :hover tilt remains the no-JS fallback). */
      var fine = false;
      try { fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches; } catch (e) {}
      if (fine) {
        var tiltRaf = 0, tx = 0, ty = 0;
        var paintTilt = function () {
          tiltRaf = 0;
          if (reduceMotion) { stage.style.transform = ""; return; }
          stage.style.transform = "rotateY(" + tx.toFixed(2) + "deg) rotateX(" + ty.toFixed(2) + "deg)";
        };
        scene.addEventListener("pointermove", function (e) {
          if (reduceMotion) return;
          var r = scene.getBoundingClientRect();
          if (!r.width || !r.height) return;
          tx = ((e.clientX - r.left) / r.width - 0.5) * 16;
          ty = -((e.clientY - r.top) / r.height - 0.5) * 10;
          if (!tiltRaf) tiltRaf = window.requestAnimationFrame(paintTilt);
        });
        scene.addEventListener("pointerleave", function () {
          tx = 0;
          ty = 0;
          if (!tiltRaf) tiltRaf = window.requestAnimationFrame(paintTilt);
        });
      }
    }

    /* Platform tocManager duplicates theme TOC; hiding only its trigger buttons
       leaves popups anchored to display:none rects (0,0). Disable it cleanly. */
    function disablePlatformToc() {
      var tm = window.tocManager;
      function clean() {
        try {
          if (tm) {
            tm.enabled = false;
            if (tm.popup) {
              tm.popup.hide();
              tm.popup.destroy();
              tm.popup = null;
            }
            if (tm.pinnedNavigator) {
              tm.pinnedNavigator.close(true);
              tm.pinnedNavigator = null;
            }
            tm.tocButtons = [];
          }
        } catch (e) {}
        var tippies = document.querySelectorAll(".tippy-box");
        Array.prototype.forEach.call(tippies, function (box) {
          if (box.querySelector(".cnblogs-toc") && box.parentNode) box.parentNode.removeChild(box);
        });
        var nodes = document.querySelectorAll(".cnblogs-toc, .cnblogs-toc-button, .winbox.cnblogs-toc-pinned-navigator");
        Array.prototype.forEach.call(nodes, function (n) {
          if (n.parentNode) n.parentNode.removeChild(n);
        });
      }
      clean();
      window.addEventListener("tocready", clean);
      window.addEventListener("load", clean, { once: true });
      setTimeout(clean, 800);
    }

    function initTocPanel() {
      if (!cfg.features.toc || !headings.length) return;
      buildTocPanel();
    }

    /* --- 宽屏常驻目录轨（>=1440 三栏布局）；与浮层目录共享 headings / spy --- */
    function buildRail() {
      if (!railBody) return;
      railBody.innerHTML = "";
      railItems = [];
      currentRail = null;
      Array.prototype.forEach.call(headings, function (h) {
        var id = prepHeading(h);
        var li = el("li", "xm-tocrail__item" + (h.tagName === "H3" ? " xm-tocrail__item--l3" : ""));
        var a = el("a", "xm-tocrail__link");
        a.setAttribute("href", "#" + encodeURIComponent(id));
        a.textContent = headingText(h);
        /* Single-line ellipsis in the rail: full title stays available on hover. */
        a.title = a.textContent;
        li.appendChild(a);
        railBody.appendChild(li);
        railItems.push(a);
      });
    }

    function initTocRail() {
      if (!cfg.features.toc || !headings.length) return;
      var main = document.getElementById("main");
      if (!main || main.querySelector(".xm-tocrail")) return;
      rail = el("aside", "xm-tocrail");
      rail.setAttribute("aria-label", "文章目录");
      var head = el("div", "xm-tocrail__head");
      var title = el("span", "xm-tocrail__title");
      title.textContent = "目录";
      var close = el("button", "xm-tocrail__close");
      close.type = "button";
      close.title = "收起目录（正文自动加宽）";
      close.setAttribute("aria-label", "收起目录");
      close.innerHTML = ICON_RAIL_HIDE;
      close.addEventListener("click", function () { setRail(false, true); });
      head.appendChild(title);
      head.appendChild(close);
      railBody = el("ol", "xm-tocrail__list");
      railBody.setAttribute("role", "list");
      rail.appendChild(head);
      rail.appendChild(railBody);
      main.appendChild(rail);
      buildRail();
      /* Resizing from narrow (panel open) to wide swaps to the rail; close the
         floating panel so the two TOCs never overlap. */
      window.addEventListener("resize", function () {
        if (tocOpen && window.innerWidth >= 1440) closeToc(false);
      });
    }

    function initHeadingAnchors() {
      if (!cfg.features.toc || !postBody) return;
      if (!headings.length) headings = collectHeadings(postBody);
      Array.prototype.forEach.call(headings, function (h) { prepHeading(h); });
    }

    /* --- 主题三态：单个循环按钮，动态 accessible name + aria-describedby + live 播报 --- */
    function initTheme() {
      if (!themeBtn) return;
      var liveNode = el("div", "xm-sr-only");
      liveNode.setAttribute("role", "status");
      liveNode.setAttribute("aria-live", "polite");
      liveNode.setAttribute("aria-atomic", "true");
      document.body.appendChild(liveNode);

      var descNode = el("div", "xm-sr-only");
      descNode.id = "xm-theme-desc";
      document.body.appendChild(descNode);
      themeBtn.setAttribute("aria-describedby", "xm-theme-desc");

      function appearanceText() {
        var eff = effectiveMode();
        var look = eff === "light" ? "浅色" : "深色";
        if (mode === "auto") return "当前外观：" + look + "（由系统决定）";
        return "当前外观：" + look;
      }
      function storageHint() {
        return storageOK ? "" : "；浏览器未允许保存，刷新后恢复默认";
      }
      function paintThemeIcon() {
        /* 只换按钮内部 svg 子节点与属性，绝不重建按钮元素（保焦点） */
        themeBtn.innerHTML = ICON_BY_MODE[mode];
        themeBtn.title = LABEL_BY_MODE[mode];
        themeBtn.setAttribute("aria-label", LABEL_BY_MODE[mode]);
        themeBtn.dataset.mode = mode;
        descNode.textContent = appearanceText() + storageHint();
      }
      paintThemeIcon();

      themeBtn.addEventListener("click", function () {
        var next = STATE[(STATE.indexOf(mode) + 1) % 3];
        mode = next;
        root.setAttribute("data-theme", next); /* auto 也显式写，不移除属性 */
        try {
          localStorage.setItem(STORE_KEY, next); /* 每次都写，含 auto；绝不 removeItem */
        } catch (e) {
          storageOK = false;
        }
        paintThemeIcon();
        var msg =
          next === "dark"
            ? "已切换为固定深色"
            : next === "light"
              ? "已切换为固定浅色"
              : "已切换为跟随系统，当前外观为" + (effectiveMode() === "light" ? "浅色" : "深色");
        liveNode.textContent = msg; /* 三态循环天然保证连续两次不同 */
      });

      /* OS 主题变化：仅 auto 态更新 desc 的「当前外观」，不换图标、不播报；手动态直接 return */
      var osMq = null;
      try { osMq = window.matchMedia("(prefers-color-scheme: dark)"); } catch (e) {}
      function onOsChange() {
        if (mode !== "auto") return;
        descNode.textContent = appearanceText() + storageHint();
      }
      if (osMq) {
        if (osMq.addEventListener) osMq.addEventListener("change", onOsChange);
        else if (osMq.addListener) osMq.addListener(onOsChange);
      }
    }

    /* --- 滚动：进度条 + 返回顶部显隐 + 复用同一 rAF 节流做 TOC scroll-spy --- */
    function initScroll() {
      function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          var h = document.documentElement;
          var max = h.scrollHeight - h.clientHeight;
          var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
          if (bar) bar.style.width = pct.toFixed(2) + "%";
          if (topBtn) {
            var vis = h.scrollTop > 400;
            topBtn.classList.toggle("is-visible", vis);
            topBtn.hidden = !vis; /* CSS 与 JS 一致：隐藏即 display:none */
            topBtn.style.setProperty("--xm-scroll-pct", pct.toFixed(1));
          }
          updateSpy(); /* 不新增 scroll 监听，复用现有 rAF 节流 */
          ticking = false;
        });
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      if (topBtn) {
        topBtn.addEventListener("click", function () {
          window.scrollTo({ top: 0, behavior: scrollBehavior() });
        });
      }
    }

    /* --- Code block copy --- */
    function initCopy() {
      if (!cfg.features.copy || !blocks.length) return;
      statusNode();

      Array.prototype.forEach.call(blocks, function (pre) {
        if (pre.querySelector(".xm-copy")) return;
        var btn = el("button", "xm-copy", "复制");
        btn.type = "button";
        /* Fixed accessible name: never mutate it, or the live region and the
           button would both announce (double-speak). Feedback goes to
           #xm-copy-status instead. */
        btn.setAttribute("aria-label", "复制代码");
        var doneTimer = null;
        btn.addEventListener("click", function () {
          var text = codeTextOf(pre);
          function succeed() {
            btn.textContent = "已复制";
            btn.classList.add("is-done");
            announce("已复制代码");
            if (doneTimer) clearTimeout(doneTimer); /* 再次点击先清旧定时器 */
            doneTimer = setTimeout(function () {
              btn.textContent = "复制";
              btn.classList.remove("is-done");
              doneTimer = null;
            }, 1600);
          }
          function fail() {
            announce("复制失败，请手动选择代码");
            /* 失败：按钮保持「复制」、无 is-done、不显示「已复制」 */
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(
              succeed,
              function () { if (fallbackCopy(text)) succeed(); else fail(); }
            );
          } else {
            if (fallbackCopy(text)) succeed(); else fail();
          }
        });
        pre.appendChild(btn);
      });
    }

    /* --- Line numbers: prefer native hljs, fall back to our own gutter ---
       Native rows already align perfectly (one <tr> per line), so an injected
       gutter would duplicate them and flex would break the table. The highlighter
       may run before OR after this script, so settle via MutationObserver. */
    function initLineNumbers() {
      if (!cfg.features.lineNumbers || !blocks.length) return;
      settleLn();
      if (window.MutationObserver && blocks.length) {
        lnObs = new MutationObserver(function () {
          if (lnTimer) return;
          lnTimer = setTimeout(function () { lnTimer = null; settleLn(); }, 80);
        });
        Array.prototype.forEach.call(blocks, function (pre) {
          lnObs.observe(pre, { childList: true, subtree: true });
        });
        setTimeout(function () { if (lnObs) { lnObs.disconnect(); lnObs = null; } }, 6000);
      }
    }

    /* --- 图片灯箱：事件委托替代全量绑定 --- */
    function initLightbox() {
      if (!cfg.features.lightbox || !postBody) return;
      HAS_SHOWMODAL = (function () {
        try { return typeof document.createElement("dialog").showModal === "function"; }
        catch (e) { return false; }
      })();

      markZoomable();

      postBody.addEventListener("click", function (e) {
        var img = e.target && e.target.closest ? e.target.closest("img[data-xm-zoom]") : null;
        if (!img || !postBody.contains(img)) return;
        /* No preventDefault: this is a bare img, never a link (A03). */
        openZoom(img);
      });
      postBody.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
        var t = e.target;
        if (!t || !t.getAttribute || t.getAttribute("data-xm-zoom") !== "1") return;
        e.preventDefault(); /* A06: space must not scroll the page */
        openZoom(t);
      });
    }

    /* --- 列表元信息：把平台的 "posted @ / 阅读(12)" 收成排版语言 ---
       只改文本节点与链接位置，不动平台注入的任何 id/class，失败也不影响渲染。 */
    function initMetaText() {
      if (!cfg.features.metaText) return;
      var pad = function (n) { return (n < 10 ? "0" : "") + n; };

      /* 1) "posted @ 2026-11-09 17:16 作者 阅读(30) 评论(0) 推荐(0)"
            -> "2026-11-09 17:16 作者 阅读 30 评论 0 推荐 0" */
      /* 计数在 <span class="post-view-count"> 里，是后代文本节点，
         必须用 TreeWalker 遍历，不能只看直接子节点。 */
      Array.prototype.forEach.call(pickAll("postMeta"), function (node) {
        if (!node || !document.createTreeWalker) return;
        var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null, false);
        var texts = [], t;
        while ((t = walker.nextNode())) texts.push(t);
        Array.prototype.forEach.call(texts, function (tn) {
          var before = tn.nodeValue;
          var after = before
            .replace(/posted\s*@\s*/gi, "")
            .replace(/(阅读|评论|推荐)\s*[（(]\s*(\d+)\s*[)）]/g, "$1 $2")
            .replace(/\s{2,}/g, " ")
            .replace(/\s+(阅读\s+\d+)/, " · $1")
            .replace(/(\d+)\s+(评论|推荐)/g, "$1 · $2");
          if (after !== before) tn.nodeValue = after;
        });
      });

      /* 1b) 文章底部是 "阅读(" + <span>55</span> + ")"，括号被拆到文本节点里 */
      Array.prototype.forEach.call(
        document.querySelectorAll("#post_view_count, #post_comment_count"),
        function (count) {
          var prev = count.previousSibling;
          var next = count.nextSibling;
          if (prev && prev.nodeType === 3) {
            var label = prev.nodeValue.replace(/[（(]\s*$/, "").replace(/\u00a0/g, " ").trim();
            prev.nodeValue = " · " + label + " ";
          }
          if (next && next.nodeType === 3) next.nodeValue = next.nodeValue.replace(/^\s*[)）]/, " ");
        }
      );

      /* 2) 2026年11月9日 -> 2026.11.09（等宽栏位对齐，不再折行） */
      Array.prototype.forEach.call(pickAll("postDateLink"), function (a) {
        var before = a.textContent;
        var after = before.replace(/(\d{4})年(\d{1,2})月(\d{1,2})日/, function (_, y, m, d) {
          return y + "." + pad(+m) + "." + pad(+d);
        });
        if (after !== before) a.textContent = after;
      });

      /* 3) 摘要前的 "摘要：" 是平台标签，主题里用排版区分即可 */
      Array.prototype.forEach.call(pickAll("excerptDesc"), function (desc) {
        var first = desc.firstChild;
        if (!first || first.nodeType !== 3) return;
        first.nodeValue = first.nodeValue.replace(/^\s*摘要：\s*/, "");
      });

      /* 4) 「阅读全文」原本粘在被 -webkit-line-clamp 截断的摘要里，会被裁掉；
            移到摘要块之后单独成行，点击区域也更大。 */
      Array.prototype.forEach.call(pickAll("readMoreLink"), function (a) {
        var holder = a.parentNode;
        if (!holder || !holder.parentNode) return;
        var link = a.cloneNode(false);
        link.className = "xm-more";
        link.textContent = "阅读全文";
        var arrow = document.createElement("span");
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = " →";
        link.appendChild(arrow);
        holder.parentNode.insertBefore(link, holder.nextSibling);
        holder.removeChild(a);
      });
    }

    /* --- 表格横向滚动：窄屏不把三列挤成豆腐块 --- */
    function initTableScroll() {
      if (!postBody) return;
      var tables = postBody.querySelectorAll("table");
      Array.prototype.forEach.call(tables, function (table) {
        if (table.closest("pre")) return; /* 代码行号表格不参与 */
        var host = table.parentNode;
        if (!host || (host.classList && host.classList.contains("xm-table-wrap"))) return;
        var wrap = el("div", "xm-table-wrap");
        host.insertBefore(wrap, table);
        wrap.appendChild(table);
      });
    }

    /* --- 侧栏结构整理：平台会渲染出没有内容的模块，留着就是一整段空白 ---
       只加 class 隐藏，不删节点；若平台稍后再填充内容，1.8s 后自动放行。
       积分/排名与各列表计数由平台 AJAX 注入，晚于本脚本运行，
       所以清理逻辑必须可重入（全部幂等），并在侧栏 DOM 变化时补跑。 */
    function initSidebarClean() {
      var blocks = pickAll("sidebarBlocks");
      var q = document.getElementById("q");
      if (q && !q.getAttribute("placeholder")) q.setAttribute("placeholder", "搜索文章…");

      function tidy() {
        /* "积分 -  5233" 这种平台文案收成 "积分 5233" */
        Array.prototype.forEach.call(document.querySelectorAll(".liScore, .liRank"), function (li) {
          var t = (li.textContent || "").replace(/\s+/g, " ").replace(/\s*-\s*/g, " ").trim();
          if (t && t !== li.textContent) li.textContent = t;
        });

        /* 侧栏列表的计数沿用平台半角括号（"标题(56)"、"2026年11月(2)"），
           与首页 postDesc 的中点分隔不一致。只在这几个列表容器内改，避免碰正文。 */
        Array.prototype.forEach.call(
          document.querySelectorAll(
            "#TopViewPostsBlock, #sidebar_postarchive, #sidebar_recentposts, #sidebar_newposts"
          ),
          function (box) {
            var walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null, false);
            var node;
            while ((node = walker.nextNode())) {
              var t = node.nodeValue;
              if (!t || !/\(\s*\d+\s*\)/.test(t)) continue;
              node.nodeValue = t.replace(/\s*\(\s*(\d+)\s*\)/g, " · $1");
            }
          }
        );

        function mark(block) {
          var hasText = (block.textContent || "").replace(/\s+/g, "") !== "";
          var hasMedia = !!block.querySelector("input, img, canvas, iframe, svg");
          if (!hasText && !hasMedia) block.classList.add("xm-empty");
          else block.classList.remove("xm-empty");
        }
        Array.prototype.forEach.call(blocks, mark);
      }

      tidy();
      if (blocks.length) {
        setTimeout(tidy, 1800);
      }

      /* 平台 AJAX 注入（积分、排行、档案计数）晚于初始化；观察侧栏，变化后补跑。
         做了防抖，且补跑也是幂等的，重复触发无副作用。 */
      var sidebar = document.getElementById("sideBarMain") || document.getElementById("sideBar");
      if (sidebar && "MutationObserver" in window) {
        var pending = null;
        var mo = new MutationObserver(function () {
          if (pending) return;
          pending = setTimeout(function () {
            pending = null;
            tidy();
          }, 200);
        });
        mo.observe(sidebar, { childList: true, subtree: true, characterData: true });
      }
    }

    /* --- 阅读时长：中文按字数、英文按词数估算 ---
       列表页跟在元信息行末尾，文章页放在正文开头。 */
    function readingMinutes(raw) {
      var cn = (raw.match(/[一-龥]/g) || []).length;
      var en = (raw.replace(/[一-龥]/g, " ").match(/[A-Za-z0-9]+/g) || []).length;
      return Math.max(1, Math.round((cn + en * 6) / 320));
    }

    function initReadingTime() {
      if (!cfg.features.readingTime) return;

      var days = pickAll("postDays");
      if (days.length) {
        Array.prototype.forEach.call(days, function (day) {
          if (!day || day.querySelector(".xm-readmeta--inline")) return;
          var stage = day.querySelector(".c_b_p_desc") || day;
          var minutes = readingMinutes(stage.innerText || stage.textContent || "");
          var host = day.querySelector(".postDesc") || day;
          var tag = el("span", "xm-readmeta xm-readmeta--inline");
          tag.setAttribute("aria-hidden", "true");
          tag.textContent = " · " + minutes + " 分钟";
          host.appendChild(tag);
        });
        return;
      }

      if (!postBody) return;
      var meta = el("div", "xm-readmeta");
      meta.setAttribute("aria-hidden", "true");
      var pd = document.getElementById("post-date");
      var pdm = pd ? /(\d{4}-\d{1,2}-\d{1,2})/.exec(pd.textContent || "") : null;
      meta.textContent = (pdm ? pdm[1] + " · " : "") + "约 " + readingMinutes(postBody.innerText || postBody.textContent || "") + " 分钟阅读";
      /* 文章页：放在标题与分隔线之后、正文之前，别让正文第一行变成元信息 */
      var host = postBody.parentNode;
      if (host && host.classList && host.classList.contains("postBody")) {
        host.parentNode.insertBefore(meta, host);
      } else {
        postBody.insertBefore(meta, postBody.firstChild);
      }
    }

    /* --- window.XM.logo：内存预加载，成功才改 DOM；失败完全不干预、静默回退 --- */
    function initLogo() {
      var v = cfg.logo;
      if (typeof v !== "string" || !v) return; /* 缺失 / 空串 / 非字符串 → 零干预 */
      var url;
      try { url = new URL(v, location.href); } catch (e) { return; }
      if (url.protocol !== "http:" && url.protocol !== "https:" && url.protocol !== "data:") return;
      var img = pick("blogLogo");
      /* blogLogo 缺失 → 直接 return，不新建 img、不留空心圈 */
      if (!img) return;

      var reported = false;
      function fail(reason) {
        if (reported) return;
        reported = true;
        warn("logo failed to load: " + reason);
        measureHeader(); /* load|error 都重测一次（失败时值不变） */
      }

      var pre = new Image();
      var timer = setTimeout(function () {
        pre.onload = pre.onerror = null;
        fail("timeout");
      }, 8000);
      pre.onload = function () {
        clearTimeout(timer);
        if (!(pre.naturalWidth > 1)) { fail("naturalWidth<=1"); return; }
        try {
          /* 先写全固定尺寸属性与空 alt（防 CLS），最后提交 src 让条件隐藏失配 */
          img.setAttribute("width", "64");
          img.setAttribute("height", "64");
          img.setAttribute("alt", "");
          img.setAttribute("src", v); /* 不加 loading="lazy" */
          var lnk = pick("blogLogoLink");
          if (lnk && lnk.tagName === "A") lnk.setAttribute("aria-label", "返回主页");
          measureHeader();
        } catch (e) { fail(String(e)); }
      };
      pre.onerror = function () {
        clearTimeout(timer);
        fail("onerror");
      };
      pre.src = v;
    }

    /* --- 最小版 skip link / landmark：解析不到正文容器时不插 --- */
    function initSkipLink() {
      var mainHost = pick("postBody") || pick("mainContent");
      if (!mainHost) return;
      var landmark = el("span", "xm-sr-only");
      landmark.id = "xm-main";
      landmark.setAttribute("role", "main");
      landmark.setAttribute("tabindex", "-1");
      mainHost.insertBefore(landmark, mainHost.firstChild);

      var skip = el("a", "xm-skip");
      skip.setAttribute("href", "#xm-main");
      skip.setAttribute("tabindex", "0");
      skip.textContent = "跳到正文";
      document.body.insertBefore(skip, document.body.firstChild);
      skip.addEventListener("click", function () {
        try { landmark.focus(); } catch (e) {}
      });
    }

    /* --- 鼠标聚焦光斑：只在精细指针设备上跟随光标写 --xm-mx/--xm-my --- */
    function initSpotlight() {
      var fine = false;
      try { fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches; } catch (e) {}
      if (!fine || reduceMotion) return;
      var SEL = ".day, .xm-hero__win, .xm-hero__cta, .xm-hero__ghost";
      var lastEvt = null, current = null, raf = 0;
      function apply() {
        raf = 0;
        var e = lastEvt;
        if (!e || !e.target || !e.target.closest) return;
        var target = e.target.closest(SEL);
        if (target !== current) {
          if (current) {
            current.style.removeProperty("--xm-mx");
            current.style.removeProperty("--xm-my");
          }
          current = target;
        }
        if (!current) return;
        var r = current.getBoundingClientRect();
        current.style.setProperty("--xm-mx", (e.clientX - r.left).toFixed(0) + "px");
        current.style.setProperty("--xm-my", (e.clientY - r.top).toFixed(0) + "px");
      }
      document.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        lastEvt = e;
        if (!raf) raf = window.requestAnimationFrame(apply);
      }, { passive: true });
    }

    /* --- 代码块增强：语言签 + 超长代码折叠 --- */
    var LANG_NAMES = {
      css: "CSS", scss: "SCSS", less: "Less", html: "HTML", xml: "XML", svg: "SVG",
      js: "JavaScript", javascript: "JavaScript", ts: "TypeScript", typescript: "TypeScript",
      jsx: "JSX", tsx: "TSX", py: "Python", python: "Python", sh: "Shell", bash: "Shell",
      shell: "Shell", zsh: "Shell", powershell: "PowerShell", ps1: "PowerShell",
      json: "JSON", yaml: "YAML", yml: "YAML", toml: "TOML", ini: "INI", sql: "SQL",
      java: "Java", kotlin: "Kotlin", kt: "Kotlin", go: "Go", golang: "Go",
      rust: "Rust", rs: "Rust", c: "C", h: "C", cpp: "C++", "c++": "C++", cc: "C++",
      cs: "C#", csharp: "C#", "c#": "C#", php: "PHP", ruby: "Ruby", rb: "Ruby",
      swift: "Swift", dart: "Dart", lua: "Lua", r: "R", md: "Markdown", markdown: "Markdown",
      diff: "Diff", patch: "Diff", dockerfile: "Dockerfile", docker: "Dockerfile",
      makefile: "Makefile", nginx: "Nginx", graphql: "GraphQL", vue: "Vue", svelte: "Svelte"
    };
    function langOf(pre) {
      var cand = [pre].concat(Array.prototype.slice.call(pre.querySelectorAll("code")));
      for (var i = 0; i < cand.length; i++) {
        var m = /(?:^|\s)(?:language|lang)-([a-z0-9+#._-]+)/i.exec(cand[i].className || "");
        if (m) return m[1].toLowerCase();
      }
      return "";
    }
    function initCodeExtras() {
      if (!blocks.length) return;
      Array.prototype.forEach.call(blocks, function (pre) {
        /* Language label: hidden on mac-style strips and for unknown languages. */
        if (!pre.querySelector(".xm-lang")) {
          var lang = langOf(pre);
          if (lang) {
            pre.classList.add("xm-has-lang");
            var tag = el("span", "xm-lang");
            tag.setAttribute("aria-hidden", "true");
            tag.textContent = LANG_NAMES[lang] || lang.charAt(0).toUpperCase() + lang.slice(1);
            pre.appendChild(tag);
          }
        }
        /* Long code folding (line-count based, so fonts/layout cannot shift it). */
        if (pre.querySelector(".xm-fold")) return;
        var lines = codeTextOf(pre).replace(/\r?\n$/, "").split("\n").length;
        if (lines <= 22) return;
        pre.classList.add("xm-foldable", "is-folded");
        var btn = el("button", "xm-fold", "展开全部");
        btn.type = "button";
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "展开全部代码");
        btn.addEventListener("click", function () {
          var folded = pre.classList.toggle("is-folded");
          btn.textContent = folded ? "展开全部" : "收起";
          btn.setAttribute("aria-expanded", folded ? "false" : "true");
          btn.setAttribute("aria-label", folded ? "展开全部代码" : "收起代码");
          if (folded) {
            try { pre.scrollIntoView({ block: "nearest", behavior: scrollBehavior() }); } catch (e) {}
          }
        });
        pre.insertAdjacentElement("afterend", btn);
      });
    }

    /* --- 图片图注：只处理“整段只有一张图”的段落，alt/title 去空白后做图注 --- */
    function initFigureCaptions() {
      if (!postBody) return;
      Array.prototype.forEach.call(postBody.querySelectorAll("p"), function (p) {
        if (p.classList.contains("xm-figure")) return;
        var only = null;
        for (var n = p.firstChild; n; n = n.nextSibling) {
          if (n.nodeType === 3) {
            if (n.nodeValue.trim()) return;
            continue;
          }
          if (n.nodeType === 1) {
            if (n.tagName === "BR") continue;
            if (only) return;
            only = n;
          }
        }
        if (!only) return;
        var img = null;
        if (only.tagName === "IMG") img = only;
        else if (only.tagName === "A" && only.children.length === 1 && only.firstElementChild.tagName === "IMG") {
          img = only.firstElementChild;
        }
        if (!img) return;
        p.classList.add("xm-figure");
        var capText = (img.getAttribute("alt") || img.getAttribute("title") || "").replace(/\s+/g, " ").trim();
        if (capText) {
          var cap = el("span", "xm-figcap");
          cap.textContent = capText;
          p.appendChild(cap);
        }
        if (img.getAttribute("data-xm-zoom") === "1" && !p.querySelector(".xm-figzoom")) {
          var zoom = el("span", "xm-figzoom");
          zoom.setAttribute("aria-hidden", "true");
          zoom.textContent = "+";
          p.appendChild(zoom);
        }
      });
    }

    /* --- 文章页面包屑：首页 / 月归档 / 当前标题（全部取平台已有链接与日期） --- */
    function initArticleCrumb() {
      if (!postBody) return;
      var post = postBody.closest ? postBody.closest(".post") : null;
      var titleH = document.getElementById("cb_post_title_url");
      if (!post || !titleH || post.querySelector(".xm-crumb")) return;
      var titleWrap = titleH.closest(".postTitle") || titleH;
      var crumb = el("nav", "xm-crumb");
      crumb.setAttribute("aria-label", "面包屑");
      var list = el("ol", "xm-crumb__list");
      function addItem(node, cls) {
        var li = el("li", "xm-crumb__item" + (cls ? " " + cls : ""));
        li.appendChild(node);
        list.appendChild(li);
      }
      var home = document.querySelector("#blogTitle h1 a");
      var homeA = el("a", "xm-crumb__link");
      homeA.href = (home && home.getAttribute("href")) || "/";
      homeA.textContent = "首页";
      addItem(homeA);

      var dateEl = document.getElementById("post-date");
      var dm = /(\d{4})-(\d{1,2})/.exec(dateEl ? dateEl.textContent || "" : "");
      var app = (/^\/([^/]+)\/p\//.exec(location.pathname) || [])[1];
      if (dm && app) {
        var arch = el("a", "xm-crumb__link");
        arch.href = location.origin + "/" + app + "/p/archive/" + dm[1] + "/" + (+dm[2]);
        arch.textContent = dm[1] + " 年 " + (+dm[2]) + " 月";
        addItem(arch);
      }
      var cur = el("span", "xm-crumb__current");
      cur.setAttribute("aria-current", "page");
      cur.textContent = (titleH.textContent || "").replace(/\s+/g, " ").trim();
      addItem(cur, "xm-crumb__item--current");
      crumb.appendChild(list);
      titleWrap.parentNode.insertBefore(crumb, titleWrap);
    }

    /* --- 文章底部「复制链接」小胶囊 --- */
    function initCopyLink() {
      if (!postBody) return;
      var desc = document.querySelector("#topics .post > .postDesc");
      if (!desc || desc.querySelector(".xm-copylink")) return;
      var btn = el("button", "xm-copylink", "复制链接");
      btn.type = "button";
      btn.setAttribute("aria-label", "复制文章链接");
      var timer = null;
      btn.addEventListener("click", function () {
        var url = location.href.split("#")[0];
        function ok() {
          btn.textContent = "已复制";
          btn.classList.add("is-done");
          announce("已复制文章链接");
          if (timer) clearTimeout(timer);
          timer = setTimeout(function () {
            btn.textContent = "复制链接";
            btn.classList.remove("is-done");
            timer = null;
          }, 1600);
        }
        function bad() { announce("复制失败，请手动复制地址栏链接"); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(ok, function () {
            if (fallbackCopy(url)) ok(); else bad();
          });
        } else if (fallbackCopy(url)) ok(); else bad();
      });
      desc.appendChild(btn);
    }

    /* --- 上下篇玻璃卡：平台 #post_next_prev 为空时，读同月归档页取相邻两篇 --- */
    function initPostNav() {
      if (!postBody || !window.fetch || !window.DOMParser) return;
      var post = postBody.closest ? postBody.closest(".post") : null;
      var desc = post ? post.querySelector(".postDesc") : null;
      if (!post || !desc || post.querySelector(".xm-postnav")) return;
      var dateEl = document.getElementById("post-date");
      var dm = /(\d{4})-(\d{1,2})/.exec(dateEl ? dateEl.textContent || "" : "");
      var app = (/^\/([^/]+)\/p\//.exec(location.pathname) || [])[1];
      if (!dm || !app) return;
      var year = +dm[1], month = +dm[2];

      function norm(u) {
        return String(u).replace(/[?#].*$/, "").replace(/\/+$/, "").replace(/\.html?$/i, "");
      }
      var me = norm(location.origin + location.pathname);
      var cacheKey = "xm-postnav:v2:" + app + ":" + year + "-" + month + ":" + me;
      var nowD = new Date();
      var nowMonthIdx = nowD.getFullYear() * 12 + nowD.getMonth();
      try {
        var cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          var c = JSON.parse(cached);
          /* empty:true means the scan found neither neighbour; cache it too so the month walk does not repeat */
          if (c && Date.now() - c.t < 1800000 && (c.p || c.n || c.empty)) {
            if (c.p || c.n) render(c.p || null, c.n || null);
            return;
          }
        }
      } catch (e) {}

      function monthUrl(y, mo) {
        y += Math.floor((mo - 1) / 12);
        mo = ((mo - 1) % 12 + 12) % 12 + 1;
        return location.origin + "/" + app + "/p/archive/" + y + "/" + mo;
      }
      function fetchMonth(y, mo) {
        return fetch(monthUrl(y, mo), { credentials: "same-origin" }).then(function (r) {
          if (r.status === 404) return ""; /* empty month: archive page 404s on cnblogs */
          if (!r.ok) throw new Error("http " + r.status);
          return r.text();
        }).then(function (html) {
          if (!html) return [];
          var doc = new DOMParser().parseFromString(html, "text/html");
          var nodes = doc.querySelectorAll(".entrylistItemTitle, .entrylistPosttitle > a");
          var out = [], seen = {};
          Array.prototype.forEach.call(nodes, function (a) {
            var href = a.getAttribute("href") || "";
            var title = (a.textContent || "").replace(/\s+/g, " ").trim();
            if (!/\/p\/\d+/.test(href) || !title || seen[href]) return;
            seen[href] = 1;
            out.push({ href: href, title: title });
          });
          return out;
        });
      }
      /* Sparse blogs leave empty months between posts: walk up to 6 months in each
         direction until a non-empty archive is found; stop quietly on errors. */
      var MONTH_SCAN = 6;
      function scanMonths(y, mo, step) {
        var n = 1;
        function next() {
          if (n > MONTH_SCAN) return Promise.resolve(null);
          var m = mo + step * n;
          n++;
          /* Never walk into future months (they always 404) */
          var targetY = y, targetM = m;
          targetY += Math.floor((targetM - 1) / 12);
          targetM = ((targetM - 1) % 12 + 12) % 12 + 1;
          if (targetY * 12 + (targetM - 1) > nowMonthIdx) return Promise.resolve(null);
          return fetchMonth(y, m).then(function (list) {
            if (!list.length) return next();
            return step < 0 ? list[list.length - 1] : list[0];
          }, function () { return next(); });
        }
        return next();
      }
      function render(older, newer) {
        if ((!older && !newer) || !desc.parentNode) return;
        var nav = el("nav", "xm-postnav" + (!older && newer ? " xm-postnav--next-only" : ""));
        nav.setAttribute("aria-label", "相邻文章");
        function card(item, dir, isPrev) {
          var a = el("a", "xm-postnav__card xm-postnav__card--" + dir);
          a.href = item.href;
          var label = el("span", "xm-postnav__dir");
          label.textContent = isPrev ? "← 上一篇" : "下一篇 →";
          var t = el("span", "xm-postnav__title");
          t.textContent = item.title;
          a.appendChild(label);
          a.appendChild(t);
          return a;
        }
        if (older) nav.appendChild(card(older, "prev", true));
        if (newer) nav.appendChild(card(newer, "next", false));
        if (desc.parentNode) {
          var footEl = post.querySelector(".xm-postfoot");
          desc.parentNode.insertBefore(nav, footEl && footEl.parentNode === desc.parentNode ? footEl : desc.nextSibling);
        }
      }

      fetchMonth(year, month).then(function (items) {
        var idx = -1, i;
        for (i = 0; i < items.length; i++) {
          if (norm(items[i].href) === me) { idx = i; break; }
        }
        if (idx === -1) return;
        var older = idx < items.length - 1 ? items[idx + 1] : null;
        var newer = idx > 0 ? items[idx - 1] : null;
        return Promise.all([
          older ? Promise.resolve(older) : scanMonths(year, month, -1),
          newer ? Promise.resolve(newer) : scanMonths(year, month, 1)
        ]).then(function (found) {
          older = found[0];
          newer = found[1];
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify({ p: older, n: newer, empty: !older && !newer, t: Date.now() }));
          } catch (e) {}
          render(older, newer);
        });
      }).catch(function () {});
    }

    /* --- 文末主题署名胶囊：放在 .postDesc 之后，收束整篇文章 --- */
    function initPostFoot() {
      if (!postBody) return;
      var post = postBody.closest ? postBody.closest(".post") : null;
      if (!post || post.querySelector(".xm-postfoot")) return;
      var foot = el("div", "xm-postfoot");
      var dot = el("span", "xm-postfoot__dot");
      dot.setAttribute("aria-hidden", "true");
      foot.appendChild(dot);
      var t1 = el("span");
      t1.textContent = "全文完";
      foot.appendChild(t1);
      var sep = el("span", "xm-postfoot__sep");
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "·";
      foot.appendChild(sep);
      var t2 = el("span", "xm-postfoot__brand");
      t2.textContent = "SPATIAL OS";
      foot.appendChild(t2);
      post.appendChild(foot);
    }

    /* --- "/" 聚焦搜索框；Esc 失焦（在统一 Esc 分发器里处理） --- */
    function findSearchInput() {
      var sels = [".div_my_zzk .input_my_zzk", ".input_my_zzk", "#q", "#zzk_search_input",
        "#sidebar_search_box input[type='text']", "input[name='q']", "input[type='search']"];
      for (var i = 0; i < sels.length; i++) {
        var nodes = document.querySelectorAll(sels[i]);
        for (var j = 0; j < nodes.length; j++) {
          var n = nodes[j];
          if (n.disabled || n.getAttribute("aria-hidden") === "true") continue;
          if (n.getClientRects().length === 0) continue;
          return n;
        }
      }
      return null;
    }
    function initSearchShortcut() {
      document.addEventListener("keydown", function (e) {
        if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
        var t = e.target;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
        var input = findSearchInput();
        if (!input) return;
        e.preventDefault();
        searchShortcutInput = input;
        try { input.scrollIntoView({ block: "center", behavior: scrollBehavior() }); } catch (err) {}
        try { input.focus(); if (input.select) input.select(); } catch (err2) {}
      });
    }

    /* --- 统一 Esc 分发器：替代 TOC / 灯箱各自的旧监听 --- */
    function initEscape() {
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (lbMask && lbMask.open) {
          /* Native modal handles Esc itself; only the degraded dialog needs us. */
          if (!HAS_SHOWMODAL) closeLightbox();
          return;
        }
        if (tocOpen) closeToc(true);
        if (searchShortcutInput && document.activeElement === searchShortcutInput) {
          try { searchShortcutInput.blur(); } catch (e) {}
          searchShortcutInput = null;
        }
      });
    }

    /* --- contentObs：只观察 childList/subtree，独立 100ms 防抖 ---
       绝不观察 attributes（否则 markZoomable/prepHeading 写属性会自触发），
       绝不触碰 lnObs/lnTimer/settleLn() 及其 6s 断连策略。 */
    function initContentObserver() {
      if (!postBody || !window.MutationObserver) return;
      if (!cfg.features.toc && !cfg.features.lightbox) return;
      var t = null;
      contentObs = new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () {
          t = null;
          if (cfg.features.toc) refreshToc();
          if (cfg.features.lightbox) markZoomable();
          initFigureCaptions();
        }, 100);
      });
      contentObs.observe(postBody, { childList: true, subtree: true });
    }

    /* Runtime cursor override: a valid XM.cursorUrl wins over the CSS default
       in tokens.css; an invalid/null value leaves the stylesheet in charge. */
    function initCursorOverride() {
      if (!cfg.cursorUrl) return;
      root.style.setProperty("--xm-cursor", 'url("' + cfg.cursorUrl + '"), auto');
    }

    /* ---- 逐个独立初始化 ---- */
    guard("resolve-nodes", function () {
      postBody = pick("postBody");
      blocks = pickAll("codeBlocks");
    });
    guard("cursor", initCursorOverride);
    guard("loading", initLoadingGuard);
    guard("reduced-motion", initReducedMotion);
    guard("header", initHeader);
    guard("nav", initNav);
    guard("progress", initProgress);
    guard("platform-toc", disablePlatformToc);
    guard("headings", function () {
      if (cfg.features.toc && postBody) headings = collectHeadings(postBody);
    });
    guard("fab", initFab);
    guard("header-actions", initHeaderActions);
    guard("hero", initHero);
    guard("toc-rail", initTocRail);
    guard("toc-panel", initTocPanel);
    guard("heading-anchors", initHeadingAnchors);
    guard("theme", initTheme);
    guard("scroll", initScroll);
    guard("copy", initCopy);
    guard("line-numbers", initLineNumbers);
    guard("code-extras", initCodeExtras);
    guard("lightbox", initLightbox);
    guard("figure-captions", initFigureCaptions);
    guard("article-crumb", initArticleCrumb);
    guard("copy-link", initCopyLink);
    guard("post-nav", initPostNav);
    guard("post-foot", initPostFoot);
    guard("spotlight", initSpotlight);
    guard("search-shortcut", initSearchShortcut);
    guard("reading-time", initReadingTime);
    guard("meta-text", initMetaText);
    guard("table-scroll", initTableScroll);
    guard("sidebar-clean", initSidebarClean);
    guard("logo", initLogo);
    guard("skip-link", initSkipLink);
    guard("escape", initEscape);
    guard("content-observer", initContentObserver);
  });
})();
