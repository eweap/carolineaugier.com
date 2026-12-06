import { type Cart, CurrencyCode } from "@carolineaugier/api-types";

import { createProductMock } from "./product";

type CartItem = Cart["lines"]["nodes"][number];

export function createCartItemMock(name = "cart-item") {
  return {
    id: `gid://shopify/CartLine/${name}`,
    quantity: 2,
    cost: {
      totalAmount: {
        amount: "20.0",
        currencyCode: CurrencyCode.Eur,
      },
    },
    merchandise: {
      product: createProductMock(name),
    },
  } satisfies CartItem;
}

export const CART_ITEM = createCartItemMock();
