# Migration des produits WooCommerce → Shopify

Contexte, outil et décisions de mapping stables pour les produits de l'ancien site WordPress/WooCommerce (`carolineaugier.com`). Les clients sont dans [clients.md](./clients.md).

## Outil

- Script : [`tools/woocommerce-to-shopify/convert-products.ts`](../../tools/woocommerce-to-shopify/convert-products.ts), en TypeScript, exécuté avec `tsx` (déjà dans les dépendances racine).
- Il lit uniquement un CSV local et écrit un CSV local. Il n'appelle ni WooCommerce ni Shopify.
- Source de vérité pour l'usage : l'en-tête du script (le [README](../../tools/woocommerce-to-shopify/README.md) du dossier y renvoie). Commande à la date de rédaction :

  ```bash
  pnpm exec tsx tools/woocommerce-to-shopify/convert-products.ts <export-woocommerce.csv> [sortie.csv] [--track-stock]
  ```

- Sortie par défaut : `tmp/shopify-products.csv` (`tmp/` est ignoré par git).
- Sans `--track-stock`, aucun stock n'est suivi dans Shopify (voir plus bas).
- Vérifications utilisées : `npx eslint -c apps/frontend/eslint.config.mjs tools/woocommerce-to-shopify/convert-products.ts` (depuis la racine) et `npx tsc --noEmit --ignoreConfig --strict --allowImportingTsExtensions --target es2022 --module nodenext --moduleResolution nodenext --skipLibCheck --types node tools/woocommerce-to-shopify/convert-products.ts`.
- Le dossier `tools/` n'est pas couvert par un projet Nx ni par un `tsconfig`.

## Export WooCommerce

- Export natif : Produits → Exporter, avec tous les types de produits, toutes les colonnes, les catégories et **« Exporter la méta personnalisée » = oui**.
- Les en-têtes sont en français et contiennent des espaces insécables et des espaces finaux (`En stock ?`, `Valeur(s) de l’attribut 1 `). Le script les normalise.
- Contenu de l'export analysé (19/12/2026) : 232 lignes = 37 produits variables, 192 variations, 3 produits simples.
- Chaque produit n'a qu'un seul attribut (jamais plus de 3, limite de Shopify). Les variations sont liées au parent par `Parent = id:XXXX`.
- Les colonnes SKU, GTIN, date de promo et classe d'expédition sont vides. Il n'y a qu'un prix promo, à `0`, ignoré.
- Les images sont des URL `https://carolineaugier.com/wp-content/uploads/...`. Shopify les télécharge lui-même : **l'ancien site doit rester en ligne pendant l'import**.
- Seule la méta `_yoast_wpseo_metadesc` est reprise (description SEO). Les autres (`qodef_*`, Facebook, scores Yoast) sont ignorées.

## Décisions de mapping

| Sujet                                                                 | Décision                                                                                                                                                                                                                            |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catégories                                                            | Converties en **tags** (feuille de la hiérarchie). Les tags `Type de pièce` et `Aucune catégorie` sont supprimés. Les étiquettes WooCommerce sont ajoutées aux tags.                                                                |
| Type de produit                                                       | Première sous-catégorie de `Type de pièce` ou `Décoration`. Pour l'atelier, `Atelier modelage`.                                                                                                                                     |
| Catégorie Shopify (taxonomie)                                         | Laissée vide, volontairement.                                                                                                                                                                                                       |
| Collections                                                           | À créer à la main dans Shopify, en collections **automatiques** basées sur les tags (liste ci-dessous).                                                                                                                             |
| Options                                                               | Une seule option par produit. `Couleurs` et `Coloris` sont normalisés en `Couleur` ; `Taille` et `Format` sont conservés. Produit simple : option `Title` = `Default Title`.                                                        |
| Prix manquants (13 variations)                                        | Prix le plus fréquent des autres variations du même produit (à défaut, le prix du parent).                                                                                                                                          |
| Variations non publiées (5, « Tasse à café - Collection Imparfaite ») | **Ignorées** : Shopify ne permet pas de mettre une seule variante en brouillon.                                                                                                                                                     |
| Produits non publiés                                                  | Importés en `draft`, avec `Published` = `FALSE`. Aucun cas à ce jour hors variations.                                                                                                                                               |
| Stock                                                                 | **Aucun suivi** par défaut (colonne `Variant Inventory Tracker` vide), donc « Stock non suivi » dans Shopify.                                                                                                                       |
| Poids                                                                 | Les valeurs inférieures à 10 sont des kg dans l'export (ex. `0.5`). Elles sont converties en grammes dans `Variant Grams` (500) avec `Variant Weight Unit` = `kg`. Les autres restent en grammes. Le poids du parent sert de repli. |
| Images                                                                | Images du parent d'abord, puis les images de variation absentes de la galerie. L'image de variation est renseignée dans `Variant Image`. Le texte alternatif est le nom du produit.                                                 |
| Description                                                           | La description du produit, sinon la description courte. Les `\n` littéraux sont retirés. Le texte brut est converti en paragraphes `<p>` ; le HTML existant est conservé.                                                           |
| Fournisseur                                                           | `Caroline Augier` (constante `VENDOR`).                                                                                                                                                                                             |
| Expédition                                                            | Variante avec expédition requise, sauf la catégorie `Atelier modelage` (constante `NO_SHIPPING_CATEGORIES`).                                                                                                                        |
| Taxes                                                                 | `Variant Taxable` = `TRUE` partout (la TVA est « none » dans l'export).                                                                                                                                                             |
| Handle                                                                | Slug du nom du produit, sans accents ; suffixe `-2`, `-3`… en cas de doublon.                                                                                                                                                       |

### Pourquoi le stock n'est pas suivi

Un premier import avec `Variant Inventory Qty` a donné **tous les stocks à 0** dans Shopify : l'import CSV n'a pas repris les quantités (il faudrait une colonne par emplacement, par exemple `Inventory Available: <nom de l'emplacement>`). Décision : ne pas suivre le stock pour l'instant. De plus, beaucoup de variations WooCommerce n'avaient qu'un statut « en stock / rupture » sans quantité. L'option `--track-stock` reprend les quantités et les statuts rupture / précommande de WooCommerce, mais il faudra alors ajouter les colonnes d'emplacement pour que les quantités soient prises en compte.

## Collections à créer dans Shopify

Collections automatiques, condition « le tag est égal à » :

`Pour les chefs`, `Collection Brute`, `Collection Imparfaite`, `Bols et saladiers`, `Assiette Creuses`, `Décoration`, `Portes savons - Coupelles`, `Bougies parfumées`, `Assiettes plates`, `Assiettes à dessert`, `Tasses et Mugs`, `Collection Le sud`, `Collection caractère`, `Atelier modelage`.

Tags probablement inutiles : `Vaisselle` (2 produits) et `Plateau de présentation.C` (1 produit, faute de frappe probable).

## Procédure d'import

1. Générer le CSV avec la commande ci-dessus.
2. Shopify admin → Produits → Importer. Laisser « Remplacer les produits existants » décoché.
3. En cas de problème sur la boutique de test : tout supprimer (Produits → tout sélectionner → Supprimer), corriger le script, réimporter.
4. Contrôler un produit de chaque type : variable avec plusieurs images, produit simple, tags, type de produit, poids, description.
