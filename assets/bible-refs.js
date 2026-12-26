/* ============================================================
   Biblické odkazy na celém webu:
   – názvy knih ve verších se zkracují podle klíče Překladu nového světa
     („2. Paralipomenon 25:11–14“ → „2Pa 25:11–14“),
   – každý odkaz na verš je klikací a vede přímo do wol.jw.org.
   Funguje automaticky na celé stránce (i na obsahu, který se dokreslí později).
   Část stránky, kde to nechceš, označ atributem data-norefs.
   ============================================================ */
(function(){
  // [zkratka, plné názvy (regex), počet kapitol]
  const B = [
    ["1Mo","1\\.?\\s?Mojžíšov[ay]",50],["2Mo","2\\.?\\s?Mojžíšov[ay]",40],["3Mo","3\\.?\\s?Mojžíšov[ay]",27],
    ["4Mo","4\\.?\\s?Mojžíšov[ay]",36],["5Mo","5\\.?\\s?Mojžíšov[ay]",34],["Joz","Jozue",24],["Sd","Soudci",21],
    ["Rut","Rut",4],["1Sa","1\\.?\\s?Samuelov[ay]",31],["2Sa","2\\.?\\s?Samuelov[ay]",24],
    ["1Kr","1\\.?\\s?Královsk[áé]",22],["2Kr","2\\.?\\s?Královsk[áé]",25],
    ["1Pa","1\\.?\\s?Paralipomenon",29],["2Pa","2\\.?\\s?Paralipomenon",36],
    ["Ezr","Ezra",10],["Ne","Nehemjáš|Nehemiáš",13],["Es","Ester",10],["Job","Job",42],["Ža","Žalmy|Žalmu|Žalm",150],
    ["Př","Přísloví",31],["Ka","Kazatel",12],["Pís","Píseň písní|Šalomounova píseň",8],["Iz","Izajáš",66],
    ["Jer","Jeremjáš|Jeremiáš",52],["Ná","Nářky",5],["Eze","Ezekiel",48],["Da","Daniel",12],["Oz","Ozeáš",14],
    ["Joe","Joel",3],["Am","Ámos|Amos",9],["Ob","Obadjáš",1],["Jon","Jonáš",4],["Mi","Micheáš",7],
    ["Na","Nahum",3],["Hab","Habakuk",3],["Sef","Sefanjáš",3],["Ag","Ageus|Aggeus",2],["Ze","Zecharjáš",14],
    ["Mal","Malachiáš",4],
    ["Mt","Matouš",28],["Mr","Marek",16],["Lk","Lukáš",24],["Jan","Jan",21],["Sk","Skutky",28],
    ["Ří","Římanům",16],["1Ko","1\\.?\\s?Korinťanům",16],["2Ko","2\\.?\\s?Korinťanům",13],["Ga","Galaťanům",6],
    ["Ef","Efezanům|Efesanům",6],["Flp","Filipanům",4],["Kol","Kolosanům",4],
    ["1Te","1\\.?\\s?Tesaloničanům",5],["2Te","2\\.?\\s?Tesaloničanům",3],
    ["1Ti","1\\.?\\s?Timoteovi",6],["2Ti","2\\.?\\s?Timoteovi",4],["Tit","Titovi",3],["Flm","Filemonovi",1],
    ["Heb","Hebrejcům",13],["Jk","Jakub",5],["1Pe","1\\.?\\s?Petra",5],["2Pe","2\\.?\\s?Petra",3],
    ["1Ja","1\\.?\\s?Jana",5],["2Ja","2\\.?\\s?Jana",1],["3Ja","3\\.?\\s?Jana",1],["Juda","Juda",1],
    ["Zj","Zjevení",22]
  ];
  const BOOKS = B.map((b,i)=>({ab:b[0], no:i+1, ch:b[2]}));
  // seznam názvů → kniha (plné názvy i zkratky, delší dřív)
  const alts = [];
  B.forEach((b,i)=>{
    b[1].split("|").forEach(n=>alts.push({src:n, i, full:true}));
    alts.push({src:b[0].replace(/^(\d)/,"$1\\s?"), i, full:false});
  });
  alts.sort((a,b)=>b.src.length-a.src.length);
  const NAME = "(" + alts.map(a=>"(" + a.src + ")").join("|") + ")";
  const D = "[-–—]";
  const PART = "\\d{1,3}(?::\\d{1,3}(?:\\s?" + D + "\\s?\\d{1,3}(?::\\d{1,3})?)?(?:,\\s?\\d{1,3}(?:\\s?" + D + "\\s?\\d{1,3})?)*|(?:,\\s?\\d{1,3}(?![:\\d]))*)";
  const REF = new RegExp("(?<![\\p{L}\\d])" + NAME + "\\s+(" + PART + "(?:;\\s?" + PART + ")*)", "gu");
  const QUICK = new RegExp("\\d");

  function bookOf(m){ // m = výsledek REF.exec; zjistí, která alternativa sedla
    for(let k=0;k<alts.length;k++) if(m[2+k] !== undefined) return {b:BOOKS[alts[k].i], full:alts[k].full};
    return null;
  }
  function url(no, c, v1, c2, v2){
    let u = "https://wol.jw.org/cs/wol/b/r29/lp-b/nwt/" + no + "/" + c;
    if(v1) u += "#study=discover&v=" + no + ":" + c + ":" + v1 + (v2 ? "-" + no + ":" + (c2||c) + ":" + v2 : "");
    return u;
  }
  // rozdělí text odkazů („25:11–14; 26:3, 4“) na jednotlivé části s adresou
  function parts(b, refs){
    const out = [];
    refs.split(/(;\s?)/).forEach(seg=>{
      if(/^;\s?$/.test(seg)){ out.push({t:seg}); return; }
      let m = seg.match(/^(\d+):(\d+)(?:\s?[-–—]\s?(\d+)(?::(\d+))?)?((?:,\s?\d+(?:\s?[-–—]\s?\d+)?)*)$/);
      if(m){
        const c=+m[1], v1=+m[2]; let c2=c, v2=0;
        if(m[4]){ c2=+m[3]; v2=+m[4]; } else if(m[3]) v2=+m[3];
        if(m[5]){ const nums=m[5].match(/\d+/g).map(Number); const last=nums[nums.length-1]; if(c2===c && last>Math.max(v1,v2)) v2=last; }
        out.push({t:seg, u: (c>=1 && c<=b.ch) ? url(b.no, c, v1, c2, v2 && v2!==v1 ? v2 : 0) : null});
        return;
      }
      // jen kapitoly („9, 10“) – u jednokapitolových knih jsou to verše („Juda 14“)
      const nums = seg.match(/^\d+(?:,\s?\d+)*$/) ? seg.match(/\d+/g).map(Number) : null;
      if(nums){
        if(b.ch===1){ const v1=nums[0], v2=nums[nums.length-1]; out.push({t:seg, u:url(b.no,1,v1,1,v2!==v1?v2:0)}); }
        else if(nums.every(n=>n>=1 && n<=b.ch)){ const segs=seg.split(/(,\s?)/); segs.forEach(s=>out.push(/^\d+$/.test(s)?{t:s,u:url(b.no,+s)}:{t:s})); }
        else out.push({t:seg});
        return;
      }
      out.push({t:seg});
    });
    return out;
  }
  // Najde odkazy v textu. Vrací pole {start,end,ab,parts}.
  function find(text){
    const res = [];
    if(!QUICK.test(text)) return res;
    REF.lastIndex = 0; let m;
    while((m = REF.exec(text))){
      const info = bookOf(m); if(!info) continue;
      let refs = m[m.length-1];
      const end = m.index + m[0].length;
      const after = text.slice(end);
      const chapterOnly = !/:/.test(refs);
      if(chapterOnly){
        // „Žalm 51)“ ano, ale „Jan 5 let“ ne
        if(!/^\s*($|[),.;:!?\]“"]|\s[–-]\s)/.test(after) || /^\s*[.,]\d/.test(after)) continue;
        if(!info.full) continue;
      }
      res.push({start:m.index, end, ab:info.b.ab, name:m[1], refs, parts:parts(info.b, refs)});
    }
    return res;
  }
  // jen zkrátí názvy (pro text uvnitř existujících odkazů a tlačítek)
  function abbreviate(text){
    const f = find(text); if(!f.length) return text;
    let out = "", pos = 0;
    f.forEach(r=>{ out += text.slice(pos, r.start) + r.ab + " " + r.refs; pos = r.end; });
    return out + text.slice(pos);
  }

  const SKIP = new Set(["SCRIPT","STYLE","TEXTAREA","INPUT","SELECT","OPTION","NOSCRIPT","CODE","PRE","TITLE","TEMPLATE"]);
  const NOLINK = new Set(["A","BUTTON","LABEL","SUMMARY"]);
  function mode(node){ // 0 = nic, 1 = jen zkrátit, 2 = zkrátit + odkaz
    let el = node.nodeType === 1 ? node : node.parentElement, m = 2;
    for(; el && el !== document.documentElement; el = el.parentElement){
      if(SKIP.has(el.tagName) || el.namespaceURI === "http://www.w3.org/2000/svg" || el.isContentEditable || el.hasAttribute("data-norefs")) return 0;
      if(NOLINK.has(el.tagName)) m = 1;
    }
    return m;
  }
  function doText(tn){
    const text = tn.nodeValue; if(!text || !QUICK.test(text)) return;
    const md = mode(tn); if(!md) return;
    if(md === 1){ const a = abbreviate(text); if(a !== text) tn.nodeValue = a; return; }
    const f = find(text); if(!f.length) return;
    const frag = document.createDocumentFragment(); let pos = 0;
    f.forEach(r=>{
      frag.appendChild(document.createTextNode(text.slice(pos, r.start)));
      let first = true;
      r.parts.forEach(p=>{
        const label = (first ? r.ab + " " : "") + p.t;
        if(p.u){
          const a = document.createElement("a");
          a.href = p.u; a.target = "_blank"; a.rel = "noopener"; a.className = "bref";
          a.title = "Otevřít na wol.jw.org"; a.textContent = label;
          a.addEventListener("click", e=>e.stopPropagation());
          frag.appendChild(a);
        }else frag.appendChild(document.createTextNode(label));
        first = false;
      });
      pos = r.end;
    });
    frag.appendChild(document.createTextNode(text.slice(pos)));
    tn.parentNode.replaceChild(frag, tn);
  }
  function scan(root){
    if(!root) return;
    if(root.nodeType === 3){ doText(root); return; }
    if(root.nodeType !== 1 && root.nodeType !== 11) return;
    if(root.nodeType === 1 && mode(root) === 0) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => QUICK.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const list = []; while(w.nextNode()) list.push(w.currentNode);
    list.forEach(doText);
  }

  let pending = new Set(), scheduled = false;
  function flush(){
    scheduled = false; const nodes = pending; pending = new Set();
    nodes.forEach(n=>{ if(n.isConnected) scan(n); });
  }
  function queue(n){ pending.add(n); if(!scheduled){ scheduled = true; requestAnimationFrame(flush); } }

  function start(){
    scan(document.body);
    new MutationObserver(recs=>{
      recs.forEach(r=>{
        if(r.type === "characterData") queue(r.target);
        else r.addedNodes.forEach(n=>{ if(n.nodeType === 1 || n.nodeType === 3) queue(n); });
      });
    }).observe(document.body, {childList:true, subtree:true, characterData:true});
  }

  if(!document.getElementById("brefCss")){
    const st = document.createElement("style"); st.id = "brefCss";
    st.textContent = "a.bref{color:inherit;text-decoration:underline;text-decoration-color:color-mix(in srgb,currentColor 45%,transparent);text-underline-offset:2px;white-space:nowrap}a.bref:hover{text-decoration-color:currentColor}";
    document.head.appendChild(st);
  }

  // ---------- odkazy na jw.org / wol.jw.org v samostatném okně vedle stránky ----------
  // Obsah jw.org nejde vložit přímo do stránky (weby to zakazují), proto se otevře
  // jedno boční okno prohlížeče, které se pro další odkazy znovu použije.
  const JW = /^(?:www\.|wol\.)?jw\.org$/i;
  let jwWin = null;
  function bigScreen(){ return window.matchMedia && matchMedia("(pointer:fine)").matches && (screen.availWidth||0) >= 1000; }
  function openJw(url){
    const sw = screen.availWidth, sh = screen.availHeight, sl = screen.availLeft||0, st = screen.availTop||0;
    const w = Math.round(Math.min(960, Math.max(560, sw*0.42))), h = Math.round(sh*0.92);
    const feat = `popup=yes,width=${w},height=${h},left=${sl+sw-w-8},top=${st+Math.round((sh-h)/2)}`;
    try{
      if(jwWin && !jwWin.closed){ jwWin.location.href = url; jwWin.focus(); return true; }
    }catch(e){}
    jwWin = window.open(url, "jwOkno", feat);
    if(jwWin){ try{ jwWin.focus(); }catch(e){} return true; }
    return false;
  }
  // ---------- přepínač „Otevírat v JW Library“ ----------
  const JWL_KEY = "bibleOpenInJWL";
  let jwlOn = false; try{ jwlOn = localStorage.getItem(JWL_KEY) === "1"; }catch(e){}
  const code = (b,c,v) => String(b).padStart(2,"0") + String(c).padStart(3,"0") + String(v).padStart(3,"0");
  // Články na jw.org nemají v adrese číslo dokumentu, proto je tu seznam: konec adresy → číslo.
  // Nový článek jde přidat i bez něj: v JW Library dej Sdílet a do tabulky vlož zkopírovaný odkaz.
  const JW_DOCS = {
    "abel-v-bibli":"1102013271",
    "noe-bible":"1102013272",
    "prorok-elijas-prave-uctivani":"1102013256",
    "prorok-elijas-se-modli":"1102013257",
    "prorok-elijas-prijal-utechu":"1102013258",
    "prorok-jonas-chyby":"1102013259",
    "jonas-se-naucil-byt-milosrdny":"1102013260",
    "abraham-vzor-viry":"1102013273",
    "rut-a-noemi":"1102013250",
    "rut-a-boaz":"1102013251",
    "modlitba-hany":"1102013252",
    "maly-samuel-ve-svatostanku":"1102013253",
    "prorok-samuel-vytrval":"1102013254",
    "biblicka-zprava-o-abigail":"1102013255",
    "kralovna-ester-vira":"1102013261",
    "kralovna-ester-jednala-moudre":"1102013262",
    "andel-gabriel-navstevuje-marii":"1102013263",
    "marie-josef-betlem-jezisovo-narozeni":"1102013264",
    "josef-chranil-svou-rodinu":"1102013265",
    "petr-bojoval-se-strachem-pochybnostmi":"1102013267",
    "apostol-petr-verny-jezisovi":"1102013268",
    "petr-se-od-jezise-naucil-odpoustet":"1102013269",
    "marta-vira-odmenit":"1102013266",
    "enoch-chodil-s-bohem":"2017010",
    "noe-a-jeho-rodina-v-bezpeci":"2013566",
    "prorok-elijas-vytrvaval-kral-achab":"2014086",
    "david-a-goliat-bitva":"2016327",
    "sara-bible":"2017089",
    "sara-knezna":"2017172",
    "rebeka-z-bible":"2016091",
    "josef-a-jeho-bratri":"2014568",
    "josef-bible":"2014807",
    "josef-sen":"2015086",
    "josef-prvni-mojzisova":"2015327",
    "biblicka-postava-raab":"2013809",
    "debora-matka-v-izraeli":"2015566",
    "jezisova-matka-marie":"2014326",
    "timoteus-bible-priklad":"2015809",
    "elijas-a-elisa":"502018120",
    "david-jonatan-pratelstvi":"502018361",
    "miriam-prorokyne-pisen":"501500100",
    "jonatan-bible":"502018360",
    "videla-jsem-pana":"502019377",
    "pribeh-joba-oddany":"502019375",
    "jobovi-buh-vsechno-vynahradil":"502019376"
  };
  // převede odkaz na wol.jw.org / jw.org na parametry pro JW Library (verš nebo dokument)
  function jwlParams(u){
    let m;
    if(/wol\.jw\.org$/i.test(u.hostname)){
      if((m = u.pathname.match(/\/wol\/b\/[^/]+\/[^/]+\/[^/]+\/(\d+)\/(\d+)/))){
        const b = +m[1], c = +m[2];
        const v = (u.hash.match(/v=(\d+):(\d+):(\d+)(?:-(\d+):(\d+):(\d+))?/) || []);
        if(v[3]) return "pub=nwt&bible=" + code(b,c,+v[3]) + (v[6] ? "-" + code(+v[4],+v[5],+v[6]) : "");
        return "pub=nwt&bible=" + code(b,c,1);
      }
      if(/\/wol\/l\//.test(u.pathname) && u.searchParams.get("q")){
        const f = find(u.searchParams.get("q").replace(/-/g,"–")), p = f[0] && f[0].parts.find(x=>x.u);
        if(p) return jwlParams(new URL(p.u));
      }
      if((m = u.pathname.match(/\/wol\/d\/[^/]+\/[^/]+\/(\d{6,})/))) return "docid=" + m[1];
      // denní text: …/wol/dt/r29/lp-b/2026/12/26
      if((m = u.pathname.match(/\/wol\/dt\/[^/]+\/[^/]+\/(\d{4})\/(\d{1,2})\/(\d{1,2})/)))
        return "alias=daily-text&date=" + m[1] + m[2].padStart(2,"0") + m[3].padStart(2,"0");
      return null;
    }
    if(/\/finder/.test(u.pathname)){
      const q = new URLSearchParams(); ["pub","bible","docid","par","lank","alias","date"].forEach(k=>{ const v = u.searchParams.get(k); if(v) q.set(k, v); });
      const l = u.searchParams.get("wtlocale"); if(l && l !== "B") q.set("wtlocale", l);
      return (q.has("bible") || q.has("docid") || q.has("lank") || q.has("alias")) ? q.toString() : null;
    }
    if((m = (u.hash + u.search).match(/((?:pub|docid)-[A-Za-z0-9_-]+_VIDEO)/))) return "lank=" + m[1];
    const slug = u.pathname.replace(/\/+$/, "").split("/").pop();
    if(Object.prototype.hasOwnProperty.call(JW_DOCS, slug)) return "docid=" + JW_DOCS[slug];
    return null;
  }
  // Odkaz přímo do aplikace. Windows a iPhone: jwlibrary:///finder?…
  // Android: „intent“ se stejnou adresou; když aplikace chybí, otevře se jw.org.
  const isAndroid = /Android/i.test(navigator.userAgent), isWindows = /Windows/i.test(navigator.userAgent);
  function jwlUrl(params){
    const q = "srcid=jwlshare" + (/(^|&)wtlocale=/.test(params) ? "" : "&wtlocale=B") + "&prefer=lang&" + params.replace(/(^|&)pub=nwt(?=&|$)/, "").replace(/^&/, "");
    if(isAndroid) return "intent:///finder?" + q + "#Intent;scheme=jwlibrary;package=org.jw.jwlibrary.mobile;S.browser_fallback_url="
      + encodeURIComponent("https://www.jw.org/finder?" + q) + ";end";
    return "jwlibrary:///finder?" + q;
  }
  // Odkazu se jen na okamžik kliknutí vymění adresa, takže aplikaci otevírá sám prohlížeč
  // (otevření ze skriptu prohlížeče někdy tiše zablokují).
  function sendToJwl(a, params, webUrl){
    const href = a.getAttribute("href"), target = a.getAttribute("target");
    a.setAttribute("href", jwlUrl(params)); a.removeAttribute("target");
    setTimeout(()=>{ a.setAttribute("href", href); if(target !== null) a.setAttribute("target", target); }, 300);
    watchJwl(webUrl);
  }
  // Windows: když se aplikace neozve, nabídne otevření v prohlížeči
  function watchJwl(webUrl){
    if(!isWindows) return;
    let left = false; const mark = ()=>{ left = true; };
    window.addEventListener("blur", mark, {once:true});
    setTimeout(()=>{ window.removeEventListener("blur", mark);
      if(!left && document.hasFocus()) toast("JW Library se neozvala.", "Otevřít v prohlížeči", ()=>openJw(webUrl)); }, 3000);
  }

  // pro tlačítka, která otevírají jw.org skriptem (denní text); vrací true, když odkaz převzala JW Library
  function openInApp(url){
    if(!jwlOn) return false;
    const p = jwlParams(new URL(url, location.href)); if(!p) return false;
    location.href = jwlUrl(p); watchJwl(url);
    return true;
  }

  document.addEventListener("click", e=>{
    if(e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]"); if(!a || a.hasAttribute("download") || a.hasAttribute("data-samestab")) return;
    let u; try{ u = new URL(a.href, location.href); }catch(err){ return; }
    if(!JW.test(u.hostname)) return;
    if(jwlOn){ const p = jwlParams(u); if(p){ sendToJwl(a, p, u.href); return; } }
    if(!bigScreen()) return;
    if(openJw(u.href)) e.preventDefault();
  }, true);

  // tlačítko v záhlaví (vedle 📅 a 🌙); drží se vždy před tlačítkem vzhledu
  let jwlBtn = null;
  function syncBtn(){
    if(!jwlBtn) return;
    jwlBtn.classList.toggle("on", jwlOn); jwlBtn.setAttribute("aria-pressed", jwlOn ? "true" : "false");
    const t = jwlOn ? "Verše a publikace se otevírají v aplikaci JW Library (klepnutím vypneš)" : "Otevírat verše a publikace v aplikaci JW Library";
    jwlBtn.title = t; jwlBtn.setAttribute("aria-label", t);
  }
  function fixPadding(){
    const theme = jwlBtn && jwlBtn.parentElement, header = theme && theme.closest("header");
    const h1 = header && header.querySelector("h1"); if(!h1) return;
    const slots = [...header.children].filter(el => el.querySelector && el !== h1 && getComputedStyle(el).position === "absolute" && el.querySelector(".home-btn,.theme-toggle-btn,.daily-text-btn"));
    if(!slots.length){ h1.style.paddingLeft = h1.style.paddingRight = ""; return; }
    const left = slots.find(el => el.querySelector(".home-btn")), right = slots.find(el => el.contains(jwlBtn));
    const lw = left ? left.offsetWidth : 0, rw = right ? right.offsetWidth : 0;
    if(window.innerWidth <= 480){ h1.style.paddingLeft = (lw + 6) + "px"; h1.style.paddingRight = (rw + 6) + "px"; }
    else { const w = Math.max(lw, rw) + 10; h1.style.paddingLeft = h1.style.paddingRight = w + "px"; }
  }
  function glue(){
    const theme = document.getElementById("themeToggle"); if(!theme || !jwlBtn) return;
    if(jwlBtn.nextElementSibling !== theme) theme.parentNode.insertBefore(jwlBtn, theme);
    fixPadding();
  }
  function makeBtn(){
    const theme = document.getElementById("themeToggle"); if(!theme) return;
    jwlBtn = document.createElement("button"); jwlBtn.type = "button"; jwlBtn.id = "jwlToggle";
    jwlBtn.className = "daily-text-btn jwl-btn"; jwlBtn.innerHTML = '<span aria-hidden="true">JWL</span>';
    jwlBtn.addEventListener("click", ()=>{
      jwlOn = !jwlOn; try{ localStorage.setItem(JWL_KEY, jwlOn ? "1" : "0"); }catch(e){}
      syncBtn(); toast(jwlOn ? "Verše a publikace se teď otevírají v JW Library" : "Verše a publikace se teď otevírají v okně prohlížeče");
    });
    syncBtn(); glue();
    new MutationObserver(()=>{ if(jwlBtn.nextElementSibling !== theme) glue(); }).observe(document.body, {childList:true, subtree:true});
    window.addEventListener("resize", fixPadding);
    window.addEventListener("scroll", ()=>requestAnimationFrame(fixPadding), {passive:true});
  }
  let toastEl = null, toastT = 0;
  function toast(msg, label, fn){
    if(!toastEl){ toastEl = document.createElement("div"); toastEl.className = "jwl-toast"; toastEl.setAttribute("role","status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.toggle("act", !!fn);
    if(fn){ const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.onclick = ()=>{ toastEl.classList.remove("show"); fn(); }; toastEl.append(" ", b); }
    toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(()=>toastEl.classList.remove("show"), fn ? 8000 : 2600);
  }
  if(!document.getElementById("jwlCss")){
    const st = document.createElement("style"); st.id = "jwlCss";
    st.textContent = ".jwl-btn{right:112px}.jwl-btn span{font:700 11.5px/1 \"Segoe UI\",Roboto,Arial,sans-serif;letter-spacing:.2px;color:var(--ink-soft,#6b5d4a)}"
      + ".jwl-btn.on{background:#5b3a8e !important;border-color:#7d5bb3 !important}.jwl-btn.on span{color:#fff}"
      + "@media (max-width:480px){.jwl-btn{right:98px}}"
      + ".jwl-toast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,20px);background:var(--bg-panel,#fff);color:var(--ink,#222);border:1.5px solid var(--gold,#c9a227);border-radius:12px;padding:9px 14px;box-shadow:0 6px 20px rgba(0,0,0,.25);font-size:.92em;z-index:9000;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;max-width:90vw;text-align:center}"
      + ".jwl-toast.show{opacity:1;transform:translate(-50%,0)}.jwl-toast.show.act{pointer-events:auto}.jwl-toast button{font:inherit;color:inherit;background:none;border:0;padding:6px;text-decoration:underline;cursor:pointer}";
    document.head.appendChild(st);
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", makeBtn); else makeBtn();

  window.BibleRefs = { openInApp, openJw, jwlUrl, jwlParams, find, abbreviate, url, scan, books: BOOKS };
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
