# Alè · Com està l'entorn on vius?

*«Alè» vol dir respiració: l'aire que t'envolta i que també és dins teu.*

Alè reuneix dades oficials obertes dels 50 municipis del Baix Camp i el Tarragonès i les explica comparades amb el que és normal:

- **Quatre anells**: aire, aigua, calor i foc.
- **El vent**: d'on bufa ara (dins l'anell de l'aire), rosa dels vents de 24 hores, previsió de 72 hores i quan el vent porta aire dels polígons petroquímics cap al teu municipi.
- **La lluna i el sol**, i **al mar**: onades, estat de la mar i temperatura de l'aigua per a qui navega.
- **Al camp**: avisos de glaçada, ratxes i pluja; quan es pot tractar; plagues i malalties de l'època amb el risc segons la previsió; pluja i evapotranspiració; hores de fred; calendari lunar pagès; nitrats i cremes.
- **El temps**: previsió de 7 dies comparada amb el normal, 48 hores hora a hora i índex UV.
- **Notícies**: titulars ambientals de la premsa local (Diari de Tarragona, Tarragona Digital, La Vanguardia, Canal Reus, Ara i NacióDigital), recollits cada hora; només titular i enllaç.
- **Mapa**, **Qui hi actua** (contractes públics i responsables) i **Reporta** (reports guardats al navegador).
- Mode fosc per defecte, amb botó per passar al clar.

És una pàgina estàtica (`index.html`), sense servidor ni claus.

## Com s'actualitza

El flux de treball `.github/workflows/aura.yml` s'executa cada hora a GitHub Actions:

1. `scripts/atualizar.py` baixa les dades (Generalitat, Meteocat, ACA, Ministeri, NASA FIRMS, Open-Meteo, Copernicus i els RSS de la premsa local).
2. `scripts/build_aura.py` munta `index.html` amb les dades a dins.
3. La pàgina es publica a GitHub Pages.

Si una font falla, es manté l'última còpia bona d'aquella font. Un cop per setmana les dades es desen al repositori: fan de còpia de seguretat i mantenen actiu el calendari.

A més, quan s'obre la pàgina publicada, el navegador consulta en directe el temps, el vent, la previsió, l'aigua i els contractes.

## Posar-la en marxa (un sol cop)

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. **Actions → Alè · actualitza i publica → Run workflow.**
3. Al cap d'uns minuts la web és a `https://<usuari>.github.io/<repositori>/`.

## Seguretat

Vegeu [SECURITY.md](SECURITY.md).

## Fonts i llicències

Cada dada mostra la seva font a la pàgina. Previsió: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Pol·len: Copernicus CAMS. Meteorologia: [Meteocat](https://www.meteo.cat/). Dades obertes de la [Generalitat de Catalunya](https://analisi.transparenciacatalunya.cat/).

Alè és un prototip i una lectura orientativa, no un servei oficial d'avisos.

Codi: llicència MIT (vegeu [LICENSE](LICENSE)). Textos propis: CC BY 4.0. Condicions completes, privacitat i fonts: pàgina «Qui som i avís legal» de la web.

---

*Resum em português:* página estática que se atualiza sozinha a cada hora com GitHub Actions e GitHub Pages, sem servidor nem custos. Para ativar: Settings → Pages → Source: «GitHub Actions», e depois Actions → «Run workflow».
