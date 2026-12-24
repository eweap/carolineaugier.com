# woocommerce-to-shopify

Convertit des exports CSV WooCommerce en CSV d'import Shopify. Les scripts lisent et écrivent uniquement des fichiers locaux.

| Script                                         | Rôle                                           |
| ---------------------------------------------- | ---------------------------------------------- |
| [convert-products.ts](./convert-products.ts)   | Produits. Usage et options : voir son en-tête. |
| [convert-customers.ts](./convert-customers.ts) | Clients. Usage et options : voir son en-tête.  |
| [shared.ts](./shared.ts)                       | Code commun (CSV, récapitulatif).              |

Contexte, décisions de mapping, procédure d'import et avancement : [docs/migration/README.md](../../docs/migration/README.md). Mettre ces documents à jour quand une décision change.
