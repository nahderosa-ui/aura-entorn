# Seguretat

Si trobes un problema de seguretat, no l'obris com a incidència pública.
Fes servir **Security → Report a vulnerability** en aquest repositori (notificació privada).

Com està protegida la web:

- És una pàgina estàtica: no té servidor propi, base de dades, comptes ni galetes.
- Tot el text que ve de fora (dades, titulars i reports) s'escapa abans de mostrar-lo.
- La biblioteca del mapa (Leaflet) es carrega amb verificació d'integritat (SRI).
- Els paquets de dades de cada província es baixen del mateix lloc que la web (cap altre servidor).
- La web publicada porta una política de seguretat de continguts (CSP) que només permet els scripts propis
  (per hash) i les connexions a les fonts de dades.
- Les accions de GitHub estan fixades al seu commit exacte i Dependabot avisa quan n'hi ha de noves.
