# Migration des clients WooCommerce → Shopify

Analyse des exports, décisions validées et plan d'implémentation pour les clients de l'ancien site (`carolineaugier.com`). Les produits sont dans [produits.md](./produits.md).

**Statut** : plan validé (20/12/2026). Le script `convert-customers.ts` est écrit et testé sur les exports réels (aucun import dans Shopify pour l'instant). Les noms de colonnes Shopify viennent du modèle CSV officiel (Shopify admin → Clients → Importer → télécharger l'exemple de fichier, sans rien importer), reçu le 20/12/2026.

## Données personnelles

- Les exports clients et commandes contiennent des données personnelles : ne jamais les copier dans le dépôt ni les versionner (les garder hors du dépôt, ou dans `tmp/`, ignoré par git).
- Aucune ligne réelle dans les documents, issues, messages de commit ou réponses. Pour analyser : statistiques ou exemples anonymisés.
- Le script de conversion n'affiche que des compteurs.

## Exports WooCommerce utilisés

Deux exports sont nécessaires, croisés par email.

1. **Rapport clients** : WooCommerce → Analyses → Clients → Télécharger. Fichier `wc-customers-report-export-*.csv`. UTF-8 avec BOM, 15 colonnes : `Nom` (prénom et nom ensemble), `Identifiant`, `Dernière activité`, `S’inscrire`, `E-mail`, `Commandes`, `Dépense totale`, `AOV`, `Pays/région`, `Ville`, `Région`, `Code postal`, `Téléphone de facturation`, `Téléphone de livraison`, `Rôle`. Il n'a ni rue, ni consentement marketing.
2. **Export des commandes** : plugin gratuit [Advanced Order Export For WooCommerce](https://wordpress.org/plugins/woo-order-export-lite/) (slug `woo-order-export-lite`, algol.plus, plus de 100 000 installations ; utiliser la version 4.1.5 ou plus récente, qui corrige une faille XSS). À désinstaller après l'export, car les commandes contiennent des données personnelles. Fichier `orders-*.csv`.

Réglages du plugin (WooCommerce → Exporter commandes → « Exporter maintenant ») :

- Format **CSV**, nom de fichier en `.csv`, options : titres de colonne en première ligne, sortie BOM UTF-8, supprimer les retours à la ligne, enveloppement `"`, séparateur `,`, UTF-8.
- États de commande conservés : attente de paiement, en cours, en attente, terminée (les annulées, échouées et remboursées sont exclues).
- Champs : numéro de commande, état, date, note du client, **ID du client** (0 = invité), adresse de facturation complète (prénom, nom, société, adresse 1 et 2 en une seule cellule, ville, code de l'état, code postal, code du pays, email, téléphone), adresse de livraison (prénom, nom, adresse 1 et 2, ville, code de l'état, code postal, code du pays). Retirer les champs produits `[P]` et coupons `[C]` : ils créent une ligne par article.
- Limite : pas de société ni de téléphone de livraison dans le dernier export.

## Analyse des exports (20/12/2026)

**Rapport clients** : 59 lignes, 58 emails distincts, aucun email vide ou invalide.

- 25 comptes (« Client » : 23, administrateurs : 2) et 34 invités.
- Commandes : 11 clients à 0, 44 à 1, 3 à 2, 1 à 3.
- Pays : FR 57, BE 1, DE 1 (codes ISO sur 2 lettres). Code postal à 5 chiffres, sauf BE. Région : 1 seul code (région allemande).
- Téléphone : 2 clients sur 59. 9 villes sont en majuscules. 4 noms ont 3 mots ou plus.
- 1 email en double : même personne, une ligne « Client » (1 commande) et une ligne invité (0 commande).

**Export des commandes** : 50 commandes, 46 emails distincts, 19 comptes et 31 commandes d'invités.

- Les 46 emails sont tous dans le rapport clients. Noms et codes postaux concordent.
- 12 clients du rapport n'ont aucune commande exportée : 2 administrateurs, 2 clients dont la commande a un état exclu, 8 clients à 0 commande.
- Adresse de livraison : 46 commandes sur 50. Pour 40, elle est identique à la facturation ; 6 diffèrent. Un client a plusieurs adresses de facturation.
- Facturation : FR 47, DE 2, BE 1. Livraison : FR 44, DE 2. Aucune adresse sans numéro ni de plus de 60 caractères. Société : 7 commandes.
- Téléphones (facturation) : 48 sur 50. 38 au format national `0XXXXXXXXX`, 7 en `+…`, 2 avec espaces, 3 formats isolés. 10 numéros ne sont pas au format national français.

## Décisions validées

| # | Sujet | Décision |
|---|---|---|
| 1 | Adresse | **Une seule adresse par client** : la livraison si elle existe, sinon la facturation. Le modèle Shopify n'a qu'un jeu de colonnes `Default Address …`. |
| 2 | Administrateurs WordPress | **Exclus** (2). |
| 3 | Doublon d'email | **Fusion** par email en minuscules, en gardant la ligne avec compte et commande. |
| 4 | Clients à 0 commande | **Importés** avec ville, code postal et pays du rapport seulement. |
| 5 | Marketing | **Aucun abonné** (`Accepts Email Marketing` = non). Aucun consentement n'est prouvé : RGPD. |
| 6 | Tags | `woocommerce` sur tous, plus `woocommerce-compte` ou `woocommerce-invite`. |
| 7 | Téléphones | Normalisés en `+33…` pour la France. Les cas **ambigus** sont listés dans le récapitulatif et **demandés un par un** à l'utilisateur, qui les convertit. |
| 8 | Villes | Pour la France, la ville est remplacée par le **nom officiel de la commune** du code postal, retrouvé en local dans le référentiel public des communes (`geo.api.gouv.fr`, fichier `tmp/communes-fr.json`, aucune donnée client envoyée). Comparaison sans accents, casse, tirets ni apostrophes, `St` / `Ste` = Saint / Sainte, une ou deux fautes de frappe tolérées. Quand aucune commune du code postal ne correspond : si le code postal n'a qu'une seule commune, c'est elle (`Aix en Provence` avec le code postal de Gardanne devient `Gardanne`) ; s'il en a plusieurs (hameau, lieu-dit), la ville n'est **pas remplacée** : elle est seulement mise en forme (majuscules par mot, particules en minuscules) et signalée dans le récapitulatif. Hors France, mise en forme seulement. |
| 9 | Invitations de compte | **Aucune** pour l'instant. Les mots de passe WordPress ne sont pas migrables : les clients créeront un compte ou se connecteront par code reçu par email. |
| 10 | Colonne du téléphone | **`Phone` seulement** (téléphone du client). `Default Address Phone` reste vide. Le client allemand au numéro ambigu n'a **pas de téléphone** (choix de l'utilisateur). |
| 11 | Casse des noms | Un nom tout en minuscules ou tout en majuscules reçoit une majuscule initiale par mot (`laura` → `Laura`, `CLARA` → `Clara`). Les noms composés du rapport (`delarelle manconi`, `Géricot Gervais`) sont des noms de famille composés : le découpage actuel est correct. Les noms en casse mixte ne sont pas modifiés. |
| 12 | Exclusion de clients | Fichier `tmp/exclude-emails.txt` (un email par ligne, ignoré par git). Utilisé pour l'**invité en double** d'un client (même nom à un accent près, sans commande ni adresse) : supprimé, on garde le compte avec adresse et téléphone. |

## Ce qui n'est pas migré

- Mots de passe, dépense totale, AOV, nombre de commandes, dernière activité, rôle et identifiant WordPress.
- Commandes et historique d'achat (voir le README de migration, sujets non traités).
- Société, note, ligne d'adresse séparée : aucune donnée fiable (adresse 1 et 2 regroupées dans une seule cellule, copiée telle quelle dans `Default Address Address1`).

## Mapping

Colonnes du modèle Shopify, dans l'ordre : `First Name`, `Last Name`, `Email`, `Accepts Email Marketing`, `Default Address Company`, `Default Address Address1`, `Default Address Address2`, `Default Address City`, `Default Address Province Code`, `Default Address Country Code`, `Default Address Zip`, `Default Address Phone`, `Phone`, `Accepts SMS Marketing`, `Accepts WhatsApp Marketing`, `Tags`, `Note`, `Tax Exempt`. Les valeurs booléennes sont `yes` / `no`.

| Colonne Shopify | Source et règle |
|---|---|
| `First Name`, `Last Name` | Avec commande : nom de **facturation** de la dernière commande (il correspond au client ; le nom de livraison peut être celui d'un destinataire). Sans commande : premier mot = prénom, le reste = nom. Les noms à 3 mots ou plus sont listés dans le récapitulatif. |
| `Email` | Minuscules, sans espaces. |
| `Accepts Email Marketing`, `Accepts SMS Marketing`, `Accepts WhatsApp Marketing` | `no` pour tous (décision 5). |
| `Default Address Company` | Vide. |
| `Default Address Address1` | Adresse 1 et 2 de l'adresse retenue, telle quelle. Vide pour les clients sans commande. |
| `Default Address Address2` | Vide. |
| `Default Address City` | Ville mise en forme (décision 8). |
| `Default Address Province Code` | Code de l'état tel quel (un seul client, DE). Format à vérifier à l'import : la source donne `DE-ST`, le modèle donne `ON` (sans préfixe de pays). |
| `Default Address Country Code` | Code ISO sur 2 lettres, tel quel. |
| `Default Address Zip` | Tel quel (conserver les zéros initiaux). |
| `Default Address Phone` | Vide (décision 10). |
| `Phone` | Téléphone de facturation, puis de livraison, normalisé en `+33` (décision 7). |
| `Tags` | Décision 6. |
| `Note` | Vide. |
| `Tax Exempt` | `no`. |

## Outil : `tools/woocommerce-to-shopify/convert-customers.ts`

- En TypeScript, exécuté avec `tsx`, comme [`convert-products.ts`](../../tools/woocommerce-to-shopify/convert-products.ts). Le code commun (lecture et écriture CSV, vérification des colonnes, affichage) est dans [`shared.ts`](../../tools/woocommerce-to-shopify/shared.ts).
- Commande : `pnpm exec tsx tools/woocommerce-to-shopify/convert-customers.ts <rapport-clients.csv> <commandes.csv> [sortie.csv]`. Sortie par défaut : `tmp/shopify-customers.csv`.
- Il lit et écrit uniquement des fichiers locaux, sans appeler WooCommerce ni Shopify. Il s'arrête avec un message si une colonne attendue manque.
- Base : clients du rapport, sans administrateurs, dédoublonnés par email. L'adresse vient de la commande la plus récente du client (numéro de commande le plus élevé ; livraison si elle existe, sinon facturation) ; sans commande exportée, ville, code postal et pays du rapport.
- Code de région : le préfixe du pays est retiré (`DE-ST` devient `ST`), comme `ON` dans le modèle Shopify. À vérifier à l'import de l'échantillon.
- Téléphones : sont normalisés les numéros français nationaux (`0X…`, pays FR), les `+…` et les `00…`. Tout le reste est « ambigu » (par exemple un `0X…` hors France, un `+330…`, un numéro sans `+`) : il n'est pas importé et le client est signalé avec un email masqué. Pour le corriger, créer `tmp/phone-overrides.json` (ignoré par git) au format `{ "email@exemple.fr": "+33612345678" }` et relancer.
- Récapitulatif : compteurs seulement (lus, administrateurs exclus, doublons fusionnés, comptes et invités, origine de l'adresse, villes mises en forme, téléphones) et listes d'emails **masqués** (téléphones ambigus, noms à vérifier, commandes absentes de l'export).
- Résultat du test sur les exports du 20/12/2026 : 59 clients lus, 55 importés (23 comptes, 32 invités), 2 administrateurs et 1 invité en double exclus, 1 doublon d'email fusionné ; 46 avec commande (42 adresses de livraison, 4 de facturation), 9 sans commande ; 45 téléphones normalisés, 1 ambigu (client allemand), 9 absents ; 2 noms à vérifier ; 53 villes françaises ramenées au nom officiel, 1 sans commune correspondante (Pizançon, hameau) ; 1 client dont la commande n'est pas dans l'export.
- Avant de lancer le script : télécharger le référentiel des communes (`curl -o tmp/communes-fr.json "https://geo.api.gouv.fr/communes?fields=nom,codesPostaux&format=json"`). S'il manque, le script le signale et ne vérifie pas les villes.
- Vérifications : `npx eslint -c apps/frontend/eslint.config.mjs tools/woocommerce-to-shopify/*.ts` (depuis la racine) et `npx tsc --noEmit --ignoreConfig --strict --allowImportingTsExtensions --target es2022 --module nodenext --moduleResolution nodenext --skipLibCheck --types node tools/woocommerce-to-shopify/convert-customers.ts tools/woocommerce-to-shopify/convert-products.ts`.

## Procédure d'import

1. Générer le CSV, puis importer un **échantillon de 4 clients** : un invité, un compte, un client dont les adresses de livraison et de facturation diffèrent, et le client allemand. Contrôler dans l'admin : nom, adresse, téléphone, pays, tags, statut marketing.
2. Si c'est correct, tout supprimer (Clients → tout sélectionner → Supprimer), puis importer les ~55 clients. Laisser « Remplacer les clients existants » décoché au premier import.
3. Comparer le nombre de clients dans Shopify au récapitulatif du script.
4. En cas de problème sur la boutique de test : supprimer, corriger le script, réimporter.

## Résultats et points de contrôle

- **Échantillon validé le 20/12/2026** : les 4 clients (client allemand, compte avec livraison différente, invité avec téléphone, compte sans commande) sont importés sans erreur. Adresses, téléphones `+33…`, balises et statut « Non abonné » sont corrects. Shopify accepte une adresse sans rue. Le code de région `ST` est accepté.
- **Import complet de test réussi** (20/12/2026, avec des emails fictifs `client-NNN@example.com` pour éviter tout envoi) : 56 clients importés, 0 échec, 0 doublon ignoré, tous « Non abonné ». Shopify n'envoie qu'un email récapitulatif à l'administrateur de la boutique.
- Les adresses (rue) en casse mixte de la source (par exemple `place du vieux marché`) sont importées telles quelles : le script ne retouche que les noms et les villes.
- Deux clients au même nom à un accent près (avec et sans accent), emails différents : un compte avec adresse et téléphone, et un invité sans commande ni adresse. Ils restent deux clients distincts dans l'import, car la fusion se fait par email.
- Téléphone ambigu (client allemand) : résolu, aucun téléphone (décision 10).
