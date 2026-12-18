# Site vitrine de Lago

Site publié sur https://lago-caisse.fr/ (GitHub Pages).
Les pages sont des fichiers HTML statiques, modifiés directement dans ce dépôt (il n'y a pas d'autre source).
Deux scripts de `_outils/` en produisent une partie : les langues supplémentaires des pages de base (`_outils/xl/xl.py`) et la page Nouveautés (`_outils/mknew.py`).

Après tout changement d'une page de base ou d'une langue :
1. `python3 _outils/xl/xl.py links` (réécrit les balises hreflang, le sélecteur de langue et le sitemap ; sans danger si on le relance) ;
2. `python3 _outils/verifier-seo.py` (vérifie canoniques, hreflang et sitemap ; doit afficher « OK »).
L'application Lago reste sur https://lago-software.github.io/.
