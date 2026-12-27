const { spawn } = require("child_process");
const os = require("os"), path = require("path"), fs = require("fs");
const CHROME = process.env.XM_CHROME || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const target = process.argv[2] || "https://www.cnblogs.com/home";
const port = 9920 + Math.floor(Math.random() * 150);
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), "vrf-"));
const chrome = spawn(CHROME, ["--headless=new","--disable-gpu","--no-first-run","--no-default-browser-check","--window-size=1440,900",`--remote-debugging-port=${port}`,`--user-data-dir=${userDir}`,"about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let ws;
  for (let i = 0; i < 40; i++) { try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const p = l.find(t => t.type === "page"); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch (e) {} await sleep(250); }
  let id = 0; const pen = new Map();
  const send = (method, p = {}) => new Promise((res) => { const i = ++id; pen.set(i, res); ws.send(JSON.stringify({ id: i, method, params: p })); });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pen.has(m.id)) { pen.get(m.id)(m); pen.delete(m.id); } };
  await new Promise((r) => (ws.onopen = r));
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.navigate", { url: target });
  await sleep(5000);
  const probe = `(async function(){
    var h=document.querySelector("#header");
    var cs=getComputedStyle(h);
    var cssurl=null;
    [].slice.call(document.querySelectorAll('link[rel=stylesheet]')).forEach(function(a){ if(/custom\\.css/.test(a.href)) cssurl=a.href; });
    var fileHas=false, fileRules=null;
    if(cssurl){
      try{
        var t=await fetch(cssurl).then(function(r){return r.text();});
        fileHas=/#header\\{position:sticky/.test(t);
        var m=t.match(/#header\\{[^}]*\\}/g); fileRules=m;
      }catch(e){ fileRules='fetchErr:'+e.message; }
    }
    var applied=[];
    for(var i=0;i<document.styleSheets.length;i++){
      try{ var rs=document.styleSheets[i].cssRules; for(var j=0;j<rs.length;j++){ var r=rs[j]; if(r.selectorText && r.selectorText.indexOf("#header")>=0 && r.style && r.style.position){ applied.push(r.selectorText+"="+r.style.position); } } }catch(e){}
    }
    return JSON.stringify({
      computedPosition:cs.position, computedTop:cs.top, computedZ:cs.zIndex,
      cssurl:cssurl, fileHasStickyLine:fileHas, fileHeaderRules:fileRules, appliedHeaderRules:applied
    });
  })()`;
  const r = await send("Runtime.evaluate", { expression: probe, returnByValue: true, awaitPromise: true });
  console.log("VERIFY:", r.result.result.value);

  /* Horizontal overflow guards: desktop first, then narrow mobile viewport. */
  const overflowProbe = "JSON.stringify({scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,overflowX:document.documentElement.scrollWidth-document.documentElement.clientWidth,innerWidth:window.innerWidth})";
  const d = await send("Runtime.evaluate", { expression: overflowProbe, returnByValue: true });
  let desk = {}; try { desk = JSON.parse(d.result.result.value); } catch (e) {}
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(1200);
  const m = await send("Runtime.evaluate", { expression: overflowProbe, returnByValue: true });
  let mob = {}; try { mob = JSON.parse(m.result.result.value); } catch (e) {}
  console.log("OVERFLOW:", JSON.stringify({ desktop: desk, mobile: mob }));

  let parsed = {};
  try { parsed = JSON.parse(r.result.result.value); } catch (e) {}
  const checks = [
    ["header sticky on desktop", parsed.computedPosition === "sticky", parsed.computedPosition],
    ["no horizontal overflow at 1440px", desk.overflowX === 0, desk],
    ["no horizontal overflow at 390px", mob.overflowX === 0, mob]
  ];
  checks.forEach(c => console.log((c[1] ? "  PASS  " : "  FAIL  ") + c[0] + "  ->  " + JSON.stringify(c[2])));
  const failed = checks.filter(c => !c[1]).length;
  console.log("SUMMARY: " + (checks.length - failed) + "/" + checks.length + " passed, " + failed + " failed");
  ws.close(); chrome.kill();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error("FAIL", e.message); chrome.kill(); process.exit(1); });
