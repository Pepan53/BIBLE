/* Registrace offline režimu (service worker) – web jde nainstalovat na plochu a funguje bez internetu. */
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
}

/* Samoopravení: když se na stránce s tlačítky (🌙 / 📅) nenačte hlavní skript common.js
   (typicky poškozená nebo neúplná offline kopie v aplikaci), jednou se automaticky
   smaže offline paměť a stránka se načte znovu. Když to nepomůže, ukáže se tlačítko Obnovit. */
window.addEventListener("load", () => {
  setTimeout(() => {
    // jen stránky, které common.js opravdu načítají (např. Pořadí biblických knih má vlastní skript)
    if(!document.getElementById("themeToggle") || !document.querySelector('script[src*="common.js"]') || window.BibleGameCommon) return;
    const KEY = "bibleSelfHeal";
    async function reset(){
      try{
        if("serviceWorker" in navigator){
          const rs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(rs.map(r => r.unregister()));
        }
        if(window.caches){
          const ks = await caches.keys();
          await Promise.all(ks.filter(k => k.startsWith("bible-")).map(k => caches.delete(k)));
        }
      }catch(e){}
      location.reload();
    }
    let tried = false;
    try{ tried = sessionStorage.getItem(KEY) === "1"; }catch(e){}
    if(!tried){
      try{ sessionStorage.setItem(KEY, "1"); }catch(e){}
      reset();
      return;
    }
    const bar = document.createElement("div");
    bar.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:100000;background:#fff4d6;color:#5c2020;border:1.5px solid #a9812f;border-radius:12px;padding:12px 14px;font:14px/1.35 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25);display:flex;gap:12px;align-items:center";
    bar.innerHTML = '<span style="flex:1">Některá tlačítka se nenačetla. Klepni na Obnovit.</span>';
    const btn = document.createElement("button");
    btn.textContent = "Obnovit";
    btn.style.cssText = "min-height:44px;padding:0 16px;border-radius:22px;border:1.5px solid #a9812f;background:#fffdf8;color:#5c2020;font-weight:700;font-size:14px";
    btn.addEventListener("click", reset);
    bar.appendChild(btn);
    document.body.appendChild(bar);
  }, 800);
});
