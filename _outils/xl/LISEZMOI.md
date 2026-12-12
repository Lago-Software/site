# Nouvelles langues du site (pages de base)

Les 5 pages de base (accueil, tarifs, télécharger, pourquoi Lago, aperçu) sont créées dans une nouvelle langue à partir des pages anglaises (`/en/`).
Langues déjà faites : voir les dossiers `/xx/` à la racine du site (fr, en, es, de, it, pt…). Les autres pages renvoient vers la version anglaise.

Méthode, pour une langue `xx` (liste des langues possibles dans `NAMES` de xl.py) :
1. `python3 _outils/xl/xl.py dump` : liste les chaînes anglaises uniques (strings.json, environ 720).
2. `python3 _outils/xl/xl.py chunk 0 120` : affiche les chaînes numérotées ; les traduire par paquets de 120 (même ordre, mêmes balises HTML, mêmes prix au format local, ne pas traduire « Lago »).
3. Enregistrer le dictionnaire `{anglais: traduction}` dans `_outils/xl/dict_xx.json` (le construire à partir de strings.json + la liste traduite dans le même ordre).
4. `python3 _outils/xl/xl.py missing xx` : doit n'afficher que « Português » (nom de langue ajouté au sélecteur).
5. `python3 _outils/xl/xl.py build xx` puis `python3 _outils/xl/xl.py links` (met à jour hreflang, sélecteur de langue et sitemap sur toutes les pages de base).
6. Vérifier : `python3 /home/claude/work/seo/audit.py` si disponible (sinon contrôler hreflang et liens), ouvrir /xx/index.html, puis commit et push.
Règles de contenu : prix et conditions identiques à /tarifs.html ; jamais de nom de concurrent ; aucune fonction « en préparation » présentée comme disponible ; ne jamais parler de certification NF525 (attestation individuelle de l'éditeur, art. 286 CGI).
