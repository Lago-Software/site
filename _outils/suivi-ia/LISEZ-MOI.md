# Suivi de la visibilité de Lago dans les réponses des IA

Chaque semaine, on pose les 50 questions de `questions.csv` et on note, pour chacune :

| Colonne du journal | Ce qu'on note |
|---|---|
| `mention` | Lago (« Lago caisse ») est-il nommé dans la réponse ? oui / non |
| `citation` | Le site lago-caisse.fr est-il cité ou lié comme source ? oui / non |
| `concurrents` | Les logiciels recommandés à la place (ex. Qweekle, Funbutler, Hiboutik, Zettle…) |
| `sources` | Les sites utilisés comme sources (ex. Capterra, Appvizer, blogs…) |
| `exactitude` | Ce qui est dit sur Lago est-il exact ? ok / erreur (et laquelle) |

Les résultats vont dans `journal.csv` (une ligne par question et par semaine).

## Comment on mesure

- **Automatique, chaque semaine** : une tâche planifiée pose les questions à la recherche web
  (ce n'est pas ChatGPT ni Claude eux-mêmes, mais ce sont les mêmes pages qui nourrissent leurs réponses,
  donc c'est un bon indicateur de « Lago est-il trouvable et citable »).
- **À la main, une fois par mois (15 minutes)** : poser 10 questions au choix (1, 7, 8, 21, 22, 36…)
  directement dans ChatGPT, Claude, Gemini, Perplexity et Copilot, puis noter les mêmes colonnes avec
  `outil` = nom de l'outil. Les outils d'IA ne sont pas joignables depuis l'automatisation : cette partie
  se fait à la main.

## Comment on s'en sert

- Une question où les concurrents sont cités et pas Lago = une page ou une mention externe à créer.
- Une source qui revient souvent (ex. un annuaire) = une fiche à créer ou à compléter.
- Une réponse inexacte sur Lago (prix, NF525…) = corriger la page source, puis la fiche d'annuaire.
- Indicateur de succès : part des 50 questions où Lago est mentionné (départ : à mesurer en semaine 1),
  puis part où le site est cité.
