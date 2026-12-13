# Sledování JWLManageru pro „Moje poznámky JWL“

Stránka `moje-poznamky-jwl.html` přebírá logiku zápisu zálohy JW Library z programu
[JWLManager](https://github.com/erykjj/jwlmanager) (licence MIT). Tento soubor slouží
týdenní kontrole: porovná nejnovější verzi JWLManageru s verzí níže a ověří, jestli se
nezměnilo něco, co stránka převzala.

## Naposledy ověřená verze

- **Verze:** v12.12.0-beta (předběžná verze)
- **Commit:** cbe6c2491e76102dca2fa93e37027d0d23153b42 (12. 12. 2026)
- **Kontrola:** 13. 12. 2026 – automatická kontrola – beze změn kódu
- **Naposledy ověřeno v JW Library:** 7. 11. 2026 (v12.8.0) – JW Library 15.10 (Android i Windows), databáze verze 16

## Co stránka převzala (sledovat změny v JWLManager.py)

| Funkce v JWLManageru | Kde ve stránce | Co hlídat |
|---|---|---|
| `upgrade_schema` / `downgrade_schema`, kontrola verze | `WRITE_SCHEMAS = [16]` | nová verze schématu (17…), nové tabulky/sloupce |
| `upgrade_schema` + `res/blank` (prázdná DB v16) | `UPGRADE_FROM`, `convertTo16()`, `assets/jwl/schema16.js` | při nové verzi schématu přegenerovat schema16.js z nového `res/blank` |
| `zip_file` / `update_manifest` | `buildBackup()` | pole v `manifest.json`, název DB, hash, formát dat |
| `trim_db` | `TRIM_SQL` | nové úklidové příkazy, nové tabulky |
| `delete_items` (Highlights, Notes…) | `doDelete()`, hromadné mazání | jiný způsob mazání |
| `delete_playlist_items` | `deletePlItems()` | mazání médií a souborů |
| `import_notes` (`update_note`, `add_usermark`, lokace) | import CSV | párování duplicit, zakládání lokací |
| `res/resources.db` (Languages, Publications) | `assets/jwl/jwl-data.js` | nové jazyky / publikace |

Přímé slučování („merge“) v JWLManageru volá uzavřenou knihovnu jwlCore – stránka má vlastní
implementaci `mergeFrom()`; sledovat jen případnou změnu verze schématu.

## Historie kontrol

- 7. 11. 2026 – výchozí stav, v12.8.0.
- 22. 11. 2026 – v12.9.0 (automatická kontrola): změny jen v exportu (jednotné číslo názvů biblických knih, nový sloupec `BibleBooks.Singular` v resources.db) a v katalogu publikací (7 úprav roku/krátkého názvu, jazyky beze změny). Převzaté funkce, schéma ani `jwl-data.js` nedotčeny – beze změn kódu.
- 29. 11. 2026 – v12.10.0 (automatická kontrola): změněna jen uzavřená knihovna jwlCore (v1.1.0, úpravy vláken/paměti – používá ji jen přímé slučování) a číslo verze. `JWLManager.py` (kromě verze), `jwlcore.py`, `res/resources.db` ani `res/requirements.txt` nezměněny – beze změn kódu.
- 6. 12. 2026 – v12.11.0 + v12.11.1 (automatická kontrola): opravy jen v playlistech JWLManageru – import `.jwlplaylist` (oprava překlepu `StarTimeTicks`, znakovače párované podle `StartTimeTicks`, opakované použití existujícího tagu playlistu, žádné duplicitní položky z JOINu), přidávání obrázků (názvy souborů UUID bez přípony, náhledy) a export playlistu už nekopíruje `PlaylistItemAccuracy`; `res/blank_playlist` má nově předvyplněnou tabulku `PlaylistItemAccuracy` (schéma dál v16). jwlCore v1.1.1. Převzaté funkce (`upgrade/downgrade_schema`, `zip_file`, `trim_db`, `delete_items`, `delete_playlist_items`, `import_notes`), `jwlcore.py`, `res/blank`, `res/resources.db` ani `res/requirements.txt` nezměněny; `mergeFrom()` už používá správný sloupec `StartTimeTicks` – beze změn kódu.
- 13. 12. 2026 – v12.12.0-beta (automatická kontrola, předběžná verze): změněna jen uzavřená knihovna jwlCore (v1.2.0 – „nahrazení překrývajících se zvýraznění“ a drobné opravy; používá ji jen přímé slučování v JWLManageru), přidána knihovna pro Linux arm64 a číslo verze (`BETA = True`). `JWLManager.py` (kromě verze), `jwlcore.py`, `res/resources.db`, `res/blank`, `res/blank_playlist` ani `res/requirements.txt` nezměněny – beze změn kódu. Poznámka: `mergeFrom()` je vlastní implementace a překrývající se zvýraznění neslučuje – není to chyba kompatibility, jen případné budoucí vylepšení.
