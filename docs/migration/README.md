# Migration WooCommerce → Shopify : index

Point d'entrée de la documentation de migration de l'ancien site WordPress/WooCommerce (`carolineaugier.com`) vers Shopify. À lire avant toute reprise du travail.

| Fichier                      | Contenu                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------- |
| [produits.md](./produits.md) | Outil, décisions de mapping et procédure d'import des produits                            |
| [clients.md](./clients.md)   | Migration des clients : analyse des exports, décisions validées et plan (script à écrire) |

## Conventions de travail avec l'utilisateur

- Réponses en français.
- Avancer étape par étape, avec validation avant et après chaque étape.
- Poser peu de questions à la fois, avec du contexte et des exemples concrets tirés des données.
- La boutique Shopify est encore en test : on peut tout supprimer et réimporter.

## Sujets non traités

- Redirections 301 des anciennes URLs vers les nouvelles (import CSV de redirections dans Shopify).
- Commandes : pas d'import CSV natif dans Shopify (application type Matrixify, ou API).
- Avis clients.
- Reprise des quantités de stock (voir [produits.md](./produits.md)).

## Règles de maintenance

- Une décision qui change se corrige dans `produits.md` ou `clients.md`. Il n'y a volontairement pas de fichier de suivi d'avancement : la migration est trop récente pour qu'il reste à jour.
- Les exports contenant des données personnelles (clients, commandes) ne sont jamais versionnés. Les garder hors du dépôt ou dans `tmp/` (ignoré par git).
- Un nouveau sujet (commandes, redirections, avis…) reçoit son propre fichier, référencé dans le tableau ci-dessus.
