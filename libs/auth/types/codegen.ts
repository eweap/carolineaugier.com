import type { CodegenConfig } from "@graphql-codegen/cli";
import { resolve } from "node:path";

// The Customer Account schema ships with @shopify/hydrogen (same version as the Storefront API),
// so no authenticated introspection of the live endpoint is needed.
const scalars = {
  URL: "string",
  HTML: "string",
  Decimal: "string",
  DateTime: "string",
};

const config: CodegenConfig = {
  schema: resolve(
    process.cwd(),
    "../../../node_modules/@shopify/hydrogen/dist/customer-account.schema.json",
  ),
  documents: resolve(process.cwd(), "../graphql/**/*.graphql"),
  generates: {
    "./src/lib/__generated__/schema.ts": {
      plugins: ["typescript"],
      config: { scalars, enumsAsTypes: true },
    },
    "./src/lib/__generated__/models.ts": {
      plugins: ["typescript-operations"],
      config: {
        importSchemaTypesFrom: "./src/lib/__generated__/schema",
        preResolveTypes: true,
        enumsAsTypes: true,
        scalars,
      },
    },
  },
};

export default config;
