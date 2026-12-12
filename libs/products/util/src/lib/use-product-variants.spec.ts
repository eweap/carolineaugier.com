import { nextTick, ref } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useRoute, useRouter } from "vue-router";

import type { Product } from "@carolineaugier/api-types";

import { useProductVariants } from "./use-product-variants";

vi.mock("vue-router", () => ({
  useRoute: vi.fn(),
  useRouter: vi.fn(),
}));

const VARIANT_1 = "gid://shopify/ProductVariant/49302602023171";
const VARIANT_2 = "gid://shopify/ProductVariant/49302602055939";
const VARIANT_3 = "gid://shopify/ProductVariant/49302602088707";

function createProduct(...variantIds: string[]): Product {
  return {
    id: "gid://shopify/Product/1",
    variants: {
      edges: variantIds.map((id) => ({ node: { id } })),
    },
  } as unknown as Product;
}

describe("useProductVariants", () => {
  let route: { query: Record<string, unknown> };
  let router: { replace: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    route = { query: {} };
    router = { replace: vi.fn() };
    vi.mocked(useRoute).mockReturnValue(route as never);
    vi.mocked(useRouter).mockReturnValue(router as never);
  });

  it("selects the first variant when the URL has no variant", () => {
    const product = ref<Product | null>(createProduct(VARIANT_1, VARIANT_2));

    const { selectedVariantId } = useProductVariants(product);

    expect(selectedVariantId.value).toBe(VARIANT_1);
  });

  it("selects the variant matching the numeric id in the URL", () => {
    route.query = { variant: "49302602055939" };
    const product = ref<Product | null>(createProduct(VARIANT_1, VARIANT_2));

    const { selectedVariantId } = useProductVariants(product);

    expect(selectedVariantId.value).toBe(VARIANT_2);
  });

  it("falls back to the first variant when the URL variant is unknown", () => {
    route.query = { variant: "1" };
    const product = ref<Product | null>(createProduct(VARIANT_1, VARIANT_2));

    const { selectedVariantId } = useProductVariants(product);

    expect(selectedVariantId.value).toBe(VARIANT_1);
  });

  it("reports multiple variants only when there is more than one", () => {
    const single = ref<Product | null>(createProduct(VARIANT_1));
    const multiple = ref<Product | null>(createProduct(VARIANT_1, VARIANT_2));

    expect(useProductVariants(single).hasMultipleVariants.value).toBe(false);
    expect(useProductVariants(multiple).hasMultipleVariants.value).toBe(true);
  });

  it("has no selection and no multiple variants without a product", () => {
    const product = ref<Product | null>(null);

    const { selectedVariantId, hasMultipleVariants } =
      useProductVariants(product);

    expect(selectedVariantId.value).toBeUndefined();
    expect(hasMultipleVariants.value).toBe(false);
  });

  it("writes the numeric id of the selected variant to the URL", async () => {
    const product = ref<Product | null>(createProduct(VARIANT_1, VARIANT_2));
    const { selectedVariantId } = useProductVariants(product);
    await nextTick();
    router.replace.mockClear();

    selectedVariantId.value = VARIANT_2;
    await nextTick();

    expect(router.replace).toHaveBeenCalledTimes(1);
    expect(router.replace).toHaveBeenCalledWith({
      query: { variant: "49302602055939" },
    });
  });

  it("keeps other query parameters when updating the variant", async () => {
    route.query = { utm: "newsletter" };
    const product = ref<Product | null>(createProduct(VARIANT_1, VARIANT_2));
    const { selectedVariantId } = useProductVariants(product);
    await nextTick();
    router.replace.mockClear();

    selectedVariantId.value = VARIANT_2;
    await nextTick();

    expect(router.replace).toHaveBeenCalledWith({
      query: { utm: "newsletter", variant: "49302602055939" },
    });
  });

  it("does not update the URL when the variant is already in it", async () => {
    route.query = { variant: "49302602055939" };
    const product = ref<Product | null>(createProduct(VARIANT_1, VARIANT_2));
    const { selectedVariantId } = useProductVariants(product);
    await nextTick();

    expect(selectedVariantId.value).toBe(VARIANT_2);
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("keeps the selection when the product changes and the variant still exists", async () => {
    const product = ref<Product | null>(createProduct(VARIANT_1, VARIANT_2));
    const { selectedVariantId } = useProductVariants(product);
    selectedVariantId.value = VARIANT_2;

    product.value = createProduct(VARIANT_3, VARIANT_2);
    await nextTick();

    expect(selectedVariantId.value).toBe(VARIANT_2);
  });

  it("selects the first variant of the new product when the selected one disappears", async () => {
    const product = ref<Product | null>(createProduct(VARIANT_1, VARIANT_2));
    const { selectedVariantId } = useProductVariants(product);
    selectedVariantId.value = VARIANT_2;

    product.value = createProduct(VARIANT_3);
    await nextTick();

    expect(selectedVariantId.value).toBe(VARIANT_3);
  });

  it("clears the selection when the new product has no variants", async () => {
    const product = ref<Product | null>(createProduct(VARIANT_1));
    const { selectedVariantId } = useProductVariants(product);

    product.value = createProduct();
    await nextTick();

    expect(selectedVariantId.value).toBeUndefined();
  });
});
