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
      compareAtAmountPerQuantity: null,
    },
    merchandise: {
      id: `gid://shopify/ProductVariant/${name}`,
      title: "Default Title",
      image: null,
      selectedOptions: [],
      product: createProductMock(name),
    },
  } satisfies CartItem;
}

export const CART_ITEM = createCartItemMock();

export function createCartMock(overrides: Partial<Cart> = {}): Cart {
  const lines = [
    createCartItemMock("cart-item-1"),
    createCartItemMock("cart-item-2"),
  ];

  return {
    id: "gid://shopify/Cart/storybook",
    checkoutUrl: "https://example.com/checkout",
    totalQuantity: lines.reduce((total, line) => total + line.quantity, 0),
    cost: {
      subtotalAmount: { amount: "40.0", currencyCode: CurrencyCode.Eur },
      totalAmount: { amount: "40.0", currencyCode: CurrencyCode.Eur },
    },
    discountCodes: [],
    lines: { nodes: lines },
    ...overrides,
  } as unknown as Cart;
}

export const CART = createCartMock();
