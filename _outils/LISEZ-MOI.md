# Mise à jour « Nouveautés » (à faire à chaque ajout de l'appli)

1. Lire les ajouts récents de l'appli : `git log` du dépôt Lago-Software/lago-software.github.io (messages « vNNN : … »), depuis la date de la dernière entrée de `nouveautes.json`.
2. Ajouter une entrée **en tête** de la liste `E` de chacune des 5 langues (fr, en, es, de, it) dans `_outils/nouveautes.json` : `{date, title, points[]}`. Regrouper les versions d'un même jour. Décrire uniquement ce que disent les commits, dans un français simple ; ne rien inventer.
3. Mettre à jour `upd` (date du jour) dans les 5 langues.
4. Lancer `python3 _outils/mknew.py` : régénère nouveautes.html (fr, en/, es/, de/, it/).
4b. Lancer `python3 _outils/xl/xl.py links` puis `python3 _outils/verifier-seo.py` (hreflang et sitemap de la page Nouveautés).
5. Mettre à jour `lastmod` de nouveautes.html dans sitemap.xml, et la mention dans llms.txt si besoin.
6. Si l'ajout change un prix, un nom d'option, ou une page de fonctionnalité, mettre aussi ces pages à jour (tarifs.html et ses traductions, fonctionnalites/*.html, lago-en-bref.html, llms-full.txt) d'après /tarifs.html.
7. Règles : jamais de NF 525 certifié (attestation de l'éditeur, art. 286 CGI) ; pas de nom ni lien de concurrent ; prix = ceux de /tarifs.html.
