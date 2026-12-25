# Biblické hry

Jednoduchý statický web bez závislostí — samostatné HTML hry, mapa a rozcestník mezi nimi.

## Struktura

```
index.html          — rozcestník (výběr hry)
casova-osa.html      — hra Časová osa (řazení postav a událostí chronologicky)
biblicke-knihy.html  — hra Biblické knihy (pořadí knih, pisatelé, doba vzniku...)
mapa-evangelii.html  — interaktivní mapa míst z evangelií (klik na číslo = události)
zivot-jezise.html    — Ježíšův život (mapa s časovou osou + ikona Ježíše, 126 událostí chronologicky)
rodokmen-jezise.html — Ježíšův rodokmen (linie slíbeného potomstva od Adama k Ježíši)
osa-dejin.html       — Osa dějin (svislá časová osa, data z Google tabulky BILO)
celosvetova-zprava.html — Celosvětová zpráva (přehled podle zemí + grafy)
titulky-videi.html   — Titulky videí (titulky a přepis videí z JW.ORG, výběr úseku, přehrávač)
moje-poznamky-jwl.html — Moje poznámky JWL (záloha JW Library: poznámky, zvýraznění, úpravy, nová záloha)
kousky-z-bible.html   — Kousky z Bible (verše z vlastního PDF po částech ke zkopírování, odkazy na videa, kalendář historie)
assets/kousky/        — PDF.js (Apache 2.0), čtení PDF a tabulka videí k veršům
assets/jwl/          — sql.js, JSZip (MIT) a data jazyků/publikací z JWLManageru (MIT)
```

Žádné buildy, žádné závislosti — stačí otevřít `index.html` v prohlížeči.

## Import do gitu

```bash
cd bible-games-site
git init
git add .
git commit -m "Initial commit: biblické hry"
git branch -M main
git remote add origin <URL_TVÉHO_REPOZITÁŘE>
git push -u origin main
```

## Nasazení přes GitHub Pages

1. V nastavení repozitáře na GitHubu otevři **Settings → Pages**.
2. Jako zdroj vyber větev `main` a složku `/ (root)`.
3. Po uložení bude web dostupný na `https://<uzivatel>.github.io/<nazev-repozitare>/`.
