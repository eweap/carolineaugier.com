import type { CartItem } from "@carolineaugier/cart-types";

import { getCartItemColor, getCartItemImage } from "./cart-item.js";

function createItem(options: { name: string; value: string }[]) {
  return { merchandise: { selectedOptions: options } } as CartItem;
}

describe("getCartItemColor", () => {
  it("returns the value of the Couleur option", () => {
    const item = createItem([
      { name: "Taille", value: "M" },
      { name: "Couleur", value: "Rouge" },
    ]);

    expect(getCartItemColor(item)).toBe("Rouge");
  });

  it("returns undefined without a Couleur option", () => {
    const item = createItem([{ name: "Title", value: "Default Title" }]);

    expect(getCartItemColor(item)).toBeUndefined();
  });
});

describe("getCartItemImage", () => {
  const variantImage = { url: "variant.jpg", altText: null };
  const productImage = { url: "product.jpg", altText: null };

  it("returns the variant image", () => {
    const item = {
      merchandise: {
        image: variantImage,
        product: { featuredImage: productImage },
      },
    } as CartItem;

    expect(getCartItemImage(item)).toBe(variantImage);
  });

  it("falls back to the product featured image", () => {
    const item = {
      merchandise: { image: null, product: { featuredImage: productImage } },
    } as CartItem;

    expect(getCartItemImage(item)).toBe(productImage);
  });
});
