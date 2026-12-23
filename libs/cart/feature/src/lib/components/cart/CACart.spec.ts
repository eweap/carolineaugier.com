import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Cart } from "@carolineaugier/cart-types";

import CACart from "./CACart.vue";

const cartStoreMock = vi.hoisted(() => ({
  startCheckout: vi.fn(),
  isCheckoutPending: false,
}));

vi.mock("../../store/cart.store", () => ({
  useCartStore: () => cartStoreMock,
}));

vi.mock("@carolineaugier/cart-data-access", () => ({
  cartMutations: {
    updateCartLines: () => ({}),
    removeCartLines: () => ({}),
    updateCartDiscountCodes: () => ({}),
  },
}));

function createCart(totalQuantity: number) {
  return {
    id: "gid://shopify/Cart/1",
    totalQuantity,
    lines: { nodes: [] },
    discountCodes: [],
    cost: { totalAmount: { amount: "0.0", currencyCode: "EUR" } },
  } as unknown as Cart;
}

function mountCart(cart: Cart) {
  return mount(CACart, {
    props: { cart },
    global: {
      plugins: [[VueQueryPlugin, { queryClient: new QueryClient() }]],
    },
  });
}

describe("CACart", () => {
  beforeEach(() => {
    cartStoreMock.startCheckout.mockClear();
    cartStoreMock.isCheckoutPending = false;
  });

  it("désactive le paiement et affiche un message si le panier est vide", () => {
    const wrapper = mountCart(createCart(0));

    expect(wrapper.text()).toContain("Votre panier est vide.");
    expect(
      wrapper.get("form > div.justify-end button").attributes("disabled"),
    ).toBeDefined();
  });

  it("désactive le bouton pendant la préparation du paiement", () => {
    cartStoreMock.isCheckoutPending = true;
    const wrapper = mountCart(createCart(2));

    const button = wrapper.get("form > div.justify-end button");
    expect(button.text()).toBe("Préparation du paiement…");
    expect(button.attributes("disabled")).toBeDefined();
  });

  it("lance le passage en caisse sans soumettre le formulaire", () => {
    const wrapper = mountCart(createCart(2));
    const submitEvent = new Event("submit", { cancelable: true });

    wrapper.get("form").element.dispatchEvent(submitEvent);

    expect(submitEvent.defaultPrevented).toBe(true);
    expect(cartStoreMock.startCheckout).toHaveBeenCalledOnce();
  });
});
