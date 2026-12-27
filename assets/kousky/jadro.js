/* Čtení evangelií z vlastního PDF (Překlad nového světa, tištěná úprava).
   Text se čte jen v prohlížeči a nikam se neodesílá. */
(function(root){
"use strict";
const KNIHY = ["Matouš","Marek","Lukáš","Jan"];
const AKC = {"ˇ":"\u030C","´":"\u0301","˚":"\u030A","\u02C7":"\u030C","\u00B4":"\u0301","\u02DA":"\u030A","¨":"\u0308"};
const mul = (a,b) => [a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1], a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3], a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5]];

/* jednotlivé znaky strany s přesnou polohou */
function znaky(ops, OPS, jmenoPisma, vyrez){
  // celá Bible má strany s okraji navíc, polohu proto počítám od rohu viditelné části
  const x0 = vyrez ? vyrez[0] : 0, y0 = vyrez ? vyrez[1] : 0;
  const out = []; const zas = [];
  let ctm=[1,0,0,1,0,0], tm=[1,0,0,1,0,0], lm=tm, f=null, size=1, cs=0, ws=0, hs=1, lead=0, rise=0;
  const posun = (x,y) => { lm = mul(lm,[1,0,0,1,x,y]); tm = lm; };
  const pis = gl => { for(const g of gl){
    if(typeof g === "number"){ tm = mul(tm,[1,0,0,1,-g/1000*size*hs,0]); continue; }
    const m = mul(ctm, tm), sir = g.width/1000*size*hs, w = sir + (cs + (g.isSpace ? ws : 0))*hs;
    out.push({ c:g.unicode, x:m[4]+m[2]*rise-x0, y:m[5]+m[3]*rise-y0, s:Math.hypot(m[2],m[3])*size, w:sir*Math.hypot(m[0],m[1]) /* bez prokladu, jinak by zmizely mezery mezi slovy */, f });
    tm = mul(tm,[1,0,0,1,w,0]);
  } };
  ops.fnArray.forEach((fn,i) => { const a = ops.argsArray[i];
    switch(fn){
      case OPS.save: zas.push([ctm,f,size,cs,ws,hs,lead,rise]); break;
      case OPS.restore: if(zas.length) [ctm,f,size,cs,ws,hs,lead,rise] = zas.pop(); break;
      case OPS.transform: ctm = mul(ctm,a); break;
      case OPS.beginText: tm = lm = [1,0,0,1,0,0]; break;
      case OPS.setFont: f = jmenoPisma(a[0]); size = a[1]; break;
      case OPS.setCharSpacing: cs = a[0]; break;
      case OPS.setWordSpacing: ws = a[0]; break;
      case OPS.setHScale: hs = a[0]/100; break;
      case OPS.setLeading: lead = -a[0]; break;
      case OPS.setTextRise: rise = a[0]; break;
      case OPS.setTextMatrix: tm = lm = a.length === 1 ? Array.from(a[0]) : a.slice(); break;
      case OPS.moveText: posun(a[0],a[1]); break;
      case OPS.setLeadingMoveText: lead = a[1]; posun(a[0],a[1]); break;
      case OPS.nextLine: posun(0,lead); break;
      case OPS.showText: case OPS.showSpacedText: pis(a[0]); break;
      case OPS.nextLineShowText: posun(0,lead); pis(a[0]); break;
    }
  });
  return out;
}

/* řádky hlavního textu jedné strany: levý sloupec, pak pravý */
function radky(z){
  const telo = c => /ClearText/.test(c.f), cislo = c => /BoldFixedNum/.test(c.f);
  const vysl = [];
  for(const [od,doo] of [[0,165],[165,400]]){
    // horní indexy (odkazy a, b… a hvězdičky) nechávám jen kvůli mezerám
    const sl0 = z.filter(c => c.x >= od && c.x < doo && c.y < 434 && (((telo(c)||cislo(c)) && c.s > 6.9) || (c.s < 5.4 && c.s > 4.1 && /Italic/.test(c.f)) || /FoSerif/.test(c.f)));
    // písmenka odkazů z prostředního sloupce sem nepatří
    const kraj = Math.max(...sl0.filter(c => telo(c)).map(c => c.x + c.w));
    const sl = sl0.filter(c => c.x < kraj + 4);
    const hl = sl.filter(c => (telo(c)||cislo(c)) && c.s < 9);
    if(!hl.length) continue;
    const kap = sl.filter(c => cislo(c) && c.s > 12);
    const rad = [];
    hl.filter(c => !AKC[c.c]).sort((a,b) => b.y-a.y).forEach(c => { const r = rad[rad.length-1]; if(r && Math.abs(r.y-c.y) < 2.5) r.zn.push(c); else rad.push({y:c.y, zn:[c]}); });
    const akc = hl.filter(c => AKC[c.c]);
    const levy = Math.min(...hl.map(c => c.x));
    rad.forEach(r => {
      const spod = r.y;
      // háčky a čárky patří písmenu, které začíná těsně před nimi
      akc.filter(a => a.y > spod+1 && a.y < spod+7).forEach(a => {
        let nej=null, vzd=99;
        r.zn.forEach(c => { const v = Math.abs(a.x + a.w/2 - (c.x + c.w/2)); if(/\p{L}/u.test(c.c) && v < vzd){ vzd = v; nej = c; } });
        if(nej && vzd < 3) nej.a = AKC[a.c];
      });
      sl.filter(c => !telo(c) && !cislo(c) && c.y > spod-1.5 && c.y < spod+5).forEach(c => r.zn.push({x:c.x, w:c.w, index:true}));
      r.zn.sort((a,b) => a.x-b.x);
      const k = kap.filter(c => Math.abs(c.y - spod + 6) < 2.5).sort((a,b) => a.x-b.x);
      const vedle = kap.some(c => spod > c.y-4.5 && spod < c.y+8.5);
      const kusy = []; let konec = null;
      r.zn.forEach(c => {
        const mez = konec !== null && c.x - konec > 1.1;
        konec = Math.max(konec||0, c.x + c.w);
        if(c.index){ if(mez) kusy.push({m:1}); return; }
        if(mez) kusy.push({m:1});
        // ď a ť mají v PDF vlastní znaky bez významu, rozliší je šířka
        if(c.c < " ") c.c = c.w/c.s > 0.6 ? "ď" : "ť";
        if(/[\uFB00-\uFB06]/.test(c.c)) c.c = c.c.normalize("NFKC");
        const t = (c.a ? (c.c === "\u0131" ? "i" : c.c) + c.a : c.c).normalize("NFC");
        kusy.push(cislo(c) && /\d/.test(t) ? {v:t} : {t});
      });
      vysl.push({ kap: k.length ? +k.map(c => c.c).join("") : 0, odst: !vedle && r.zn[0].x - levy > 5, kusy });
    });
  }
  return vysl;
}

/* poskládá evangelia: data[kniha][kapitola] = [{v, t, o}]  (o = verš začíná odstavec, znak \n uvnitř = odstavec) */
function sestav(strany){
  const data = {}; let kn=-1, kp=0, vs=null, spoj="", delene=false;
  const pridej = t => { if(vs) vs.t += t; };
  const novy = (c,o) => { const p = data[KNIHY[kn]]?.[kp]; if(p && p.length && vs === p[p.length-1] && !vs.t.trim()){ o = o || vs.o; p.pop(); } vs = {v:c, t:"", o}; ((data[KNIHY[kn]] ||= {})[kp] ||= []).push(vs); };
  function hotovo(){
  for(const k in data) for(const c in data[k]) data[k][c].forEach(v => { v.t = v.t.replace(/[ \t]+/g," ").replace(/([„‚]) /g,"$1").replace(/ ([“!?.,;:)])/g,"$1").replace(/([.?!])(?=\p{Lu})/gu,"$1 ").replace(/ ?\n ?/g,"\n").trim(); });
  // verše, které v překladu nejsou (v PDF je místo nich pomlčka)
  for(const k in data) for(const c in data[k]) data[k][c] = data[k][c].filter(v => /\p{L}/u.test(v.t));
  return data;
  }
  for(const s of strany){
    if(s.kniha == null) continue;
    if(kn < 0){ kn = s.kniha; kp = s.kap; }
    for(const r of s.radky){
      let odst = r.odst && !delene; // rozdělené slovo pokračuje, i když je řádek odsazený
      if(r.kap){
        if(r.kap === 1 && kp !== 1){ kn++; if(kn > 3) return hotovo(); }
        kp = r.kap; novy(1,true); odst = false; spoj = "";
      }
      if(odst) spoj = "";
      if(spoj && vs) pridej(spoj);
      let zac = true;
      for(let i=0;i<r.kusy.length;i++){
        const k = r.kusy[i];
        if(k.v){ let c = k.v; while(r.kusy[i+1] && r.kusy[i+1].v) c += r.kusy[++i].v;
          if(kn >= 0 && kp) novy(+c, zac && odst); zac = false; while(r.kusy[i+1] && r.kusy[i+1].m) i++; continue; }
        if(zac && odst && vs && k.t){ vs.t = vs.t.trimEnd() + "\n"; }
        if(k.t) zac = false;
        pridej(k.m ? " " : k.t);
      }
      // dělení slov na konci řádku
      spoj = " "; delene = false;
      if(vs) vs.t = vs.t.replace(/ +$/,"");
      if(vs && /[\p{L}]-$/u.test(vs.t)){ vs.t = vs.t.slice(0,-1); spoj = ""; delene = true; }
    }
  }
  return hotovo();
}
/* kniha, kapitola podle záhlaví strany („MATOUŠ 1:20–2:16“) */
function zahlavi(z){
  const t = z.filter(c => c.y > 434 && !AKC[c.c]).sort((a,b) => a.x-b.x).map(c => c.c).join("");
  const m = t.match(/(MATOU|MAREK|LUK|JAN)\D*?(\d+):(\d+)/);
  return m ? { kniha:["MATOU","MAREK","LUK","JAN"].indexOf(m[1]), kap:+m[2] } : null;
}

/* úsek od daného verše: končí na konci odstavce, nejlépe po 8–15 verších (nejvýš 18).
   Když odstavec nejde dodržet, skončí aspoň na konci věty. Zbytek kapitoly se rozvrhne celý, ať na konci nezbyde pár veršů. */
function usek(data, kniha, kap, vers){
  const v = ((data[kniha]||{})[kap]||[]).filter(x => x.v >= vers), N = v.length;
  if(!N) return null;
  const konec = i => i === N || v[i].o ? 0 : /[.?!][“‘)]*$/.test(v[i-1].t) && !/^[„‚(]*\p{Ll}/u.test(v[i].t) ? 60 : 600;
  const cena = Array(N+1).fill(Infinity), kam = []; cena[N] = 0;
  for(let a = N-1; a >= 0; a--) for(let b = a+1; b <= Math.min(N, a+18); b++){
    const n = b-a, c = (n-12)**2 + (n > 15 ? 15 : 0) + (n < 8 ? 25 : 0) + konec(b) + cena[b];
    if(c < cena[a]){ cena[a] = c; kam[a] = b; }
  }
  return v.slice(0, kam[0]);
}
function dalsi(data, kniha, kap, vers){
  const kap2 = data[kniha]?.[kap] || [], n = kap2.find(x => x.v > vers);
  if(n) return { kniha, kap, vers:n.v };
  const ks = Object.keys(data[kniha]||{}).map(Number).sort((a,b) => a-b), nk = ks.find(x => x > kap);
  if(nk) return { kniha, kap:nk, vers:data[kniha][nk][0].v };
  const kn = KNIHY.slice(KNIHY.indexOf(kniha)+1).find(x => data[x]);
  if(!kn) return null;
  const pk = Math.min(...Object.keys(data[kn]).map(Number));
  return { kniha:kn, kap:pk, vers:data[kn][pk][0].v };
}
function nadpis(kniha, kap, u){ const a = u[0].v, b = u[u.length-1].v; return kniha + " " + kap + ":" + a + (a === b ? "" : "–" + b); }
/* odstavce jako v Bibli */
function odstavce(u){
  const o = [[]];
  u.forEach((x,i) => { if(x.o && i) o.push([]);
    // výčet jmen (Lukáš 3) je v PDF po řádcích, ve zprávě ho píšu souvisle
    (x.t.split("\n").length > 2 ? [x.t.replace(/\n/g," ")] : x.t.split("\n")).forEach((t,j) => { if(j) o.push([]); o[o.length-1].push({ v:j ? 0 : x.v, t }); }); });
  return o;
}
function odkazy(videa, kniha, kap, u){
  const cas = t => { const p = t.split(":"); while(p.length < 3) p.unshift("00"); return p.map(x => x.padStart(2,"0")).join(":"); };
  const r = ((videa[kniha]||{})[kap]||[]).filter(x => u.some(y => y.v === x[0]))
    .map(x => "https://www.jw.org/finder?wtlocale=B&lank=pub-gnj_" + x[1] + "_VIDEO&ts=" + cas(x[2]) + ".00-" + cas(x[3]) + ".99");
  return [...new Set(r)];
}
function zprava(kniha, kap, u, odk){
  return nadpis(kniha,kap,u) + "\n\n" + odstavce(u).map(p => p.map(x => (x.v ? x.v + " " : "") + x.t).join(" ")).join("\n\n") + (odk.length ? "\n\n" + odk.join("\n") : "");
}
root.UsekyJadro = { KNIHY, AKC, znaky, radky, sestav, zahlavi, usek, dalsi, nadpis, odstavce, odkazy, zprava };
if(typeof module !== "undefined") module.exports = root.UsekyJadro;
})(typeof window !== "undefined" ? window : globalThis);
