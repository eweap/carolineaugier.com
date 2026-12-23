import type { CartItem } from "@carolineaugier/cart-types";

export function getCartItemColor(item: CartItem): string | undefined {
  return item.merchandise.selectedOptions.find(({ name }) => name === "Couleur")
    ?.value;
}

export function getCartItemImage(item: CartItem) {
  return item.merchandise.image ?? item.merchandise.product.featuredImage;
}
