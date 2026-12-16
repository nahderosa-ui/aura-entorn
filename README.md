# Aura · Com està l'entorn on vius?

*L'aura és el que t'envolta: l'aire, l'aigua, la calor i el foc del lloc on vius.*

Aura reuneix dades oficials obertes dels 8.131 municipis d'Espanya i les explica comparades amb el que és normal per a l'època:

- **Quatre anells**: aire, aigua, calor i foc.
- **El vent**: d'on bufa ara, previsió de 72 hores i, a prop de Tarragona, quan porta aire dels polígons petroquímics.
- **La lluna i el sol**, i **al mar**: onades, estat de la mar i temperatura de l'aigua per a qui navega.
- **Al camp**: avisos de glaçada, ratxes i pluja; quan es pot tractar; plagues i malalties de l'època amb el risc segons la previsió; pluja i evapotranspiració; hores de fred; calendari lunar pagès.
- **El temps**: previsió de 7 dies comparada amb el normal, 48 hores hora a hora i índex UV.
- **Mapa** de tot l'Estat (províncies i, en apropar-s'hi, municipis), **Qui hi actua** i **Reporta**.
- Mode fosc per defecte, amb botó per passar al clar.

### Què hi ha a tot arreu i què només a Catalunya

| | Tot Espanya | Catalunya, a més |
|---|---|---|
| Aire | Índex de qualitat de l'aire del Ministeri (≈560 estacions) | Xarxa de la Generalitat, contaminant per contaminant |
| Temps i calor | Model d'Open-Meteo i normals WorldClim 1970–2000 | Estacions del Meteocat i Atles Climàtic 1991–2020 |
| Aigua | Pluja dels últims 30 dies | Sequera, embassaments, rius i aqüífers de l'ACA |
| Foc | Focus de calor dels satèl·lits de la NASA | Historial d'incendis i sortides dels Bombers |
| Fons | — | Nitrats (zones vulnerables) i pressions ambientals |
| Notícies i contractes | — | Premsa local i contractació pública |

## Com funciona

És una web estàtica, sense servidor ni claus:

- `index.html` porta dins un resum lleuger de tot l'Estat (colors del mapa i llista de municipis).
- Quan tries un municipi, el navegador baixa el paquet de la seva província (`dades/p/<província>.json`) i els contorns dels municipis (`dades/geo/<província>.json`).

## Com s'actualitza

El flux de treball `.github/workflows/aura.yml` s'executa cada hora a GitHub Actions:

1. `scripts/atualizar.py` baixa les dades (Generalitat, Meteocat, ACA, Ministeri, NASA FIRMS, Open-Meteo, Copernicus i els RSS de la premsa local). La graella meteorològica de tot l'Estat (944 punts) es renova per torns: cada punt, un cop al dia.
2. `scripts/paquets.py` reparteix les dades per províncies i `scripts/build_aura.py` munta `index.html`.
3. La pàgina i la carpeta `dades/` es publiquen a GitHub Pages.

Si una font falla, es manté l'última còpia bona d'aquella font. Entre una hora i la següent les dades es guarden a la memòria cau de GitHub Actions, i un cop per setmana es desen al repositori.

`scripts/es_base.py` és la base fixa (municipis, contorns, graella i normals) i només s'ha d'executar si canvien els municipis; necessita `rasterio`, `mapshaper` i `es-atlas`, que no fan falta per a l'actualització horària.

Proves: `python3 scripts/teste_aura.py .` i `python3 scripts/teste_munis.py .` (necessiten Playwright).

## Posar-la en marxa (un sol cop)

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. **Actions → Aura · actualitza i publica → Run workflow.**
3. Al cap d'uns minuts la web és a `https://<usuari>.github.io/<repositori>/`.

## Seguretat

Vegeu [SECURITY.md](SECURITY.md).

## Fonts i llicències

Cada dada mostra la seva font a la pàgina. Mapa base: [IGN](https://www.ign.es/) (CC BY 4.0). Població: [INE](https://www.ine.es/). Clima normal: [WorldClim](https://www.worldclim.org/). Contorns: es-atlas (IGN). Previsió: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Pol·len: Copernicus CAMS. Meteorologia de Catalunya: [Meteocat](https://www.meteo.cat/). Dades obertes de la [Generalitat de Catalunya](https://analisi.transparenciacatalunya.cat/).

Aura és un prototip i una lectura orientativa, no un servei oficial d'avisos.

Codi: llicència MIT (vegeu [LICENSE](LICENSE)). Textos propis: CC BY 4.0. Condicions completes, privacitat i fonts: pàgina «Qui som i avís legal» de la web.

---

*Resum em português:* página estática que se atualiza sozinha a cada hora com GitHub Actions e GitHub Pages, sem servidor nem custos, para todos os municípios de Espanha (com dados mais ricos na Catalunha). Para ativar: Settings → Pages → Source: «GitHub Actions», e depois Actions → «Run workflow».
