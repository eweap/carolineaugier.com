import type { CodegenConfig } from "@graphql-codegen/cli";
import { resolve } from "node:path";

// The Customer Account schema ships with @shopify/hydrogen (same version as the Storefront API),
// so no authenticated introspection of the live endpoint is needed.
const config: CodegenConfig = {
  schema: resolve(
    process.cwd(),
    "../../../node_modules/@shopify/hydrogen/dist/customer-account.schema.json",
  ),
  documents: resolve(process.cwd(), "../graphql/**/*.graphql"),
  generates: {
    "./src/lib/__generated__/generated.ts": {
      plugins: [
        {
          add: {
            content:
              'import { type Operations } from "@carolineaugier/auth-types";',
          },
        },
        "typescript-generic-sdk",
      ],
      config: {
        importOperationTypesFrom: "Operations",
        preResolveTypes: true,
        scalars: {
          URL: "string",
          HTML: "string",
          Decimal: "string",
          DateTime: "string",
        },
      },
    },
  },
};

export default config;
