<script setup lang="ts">
import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { storeToRefs } from "pinia";

import { menusQueries, shopDetailsQueries } from "@carolineaugier/api";
import { CAAuthLoginButton } from "@carolineaugier/auth";
import { CACartIcon, cartQueries, useCartStore } from "@carolineaugier/cart";
import { SHOPIFY_ROUTES } from "@carolineaugier/common";
import { CAFooter, CATopbar } from "@carolineaugier/ui";

const { data: mainMenu } = useQuery(menusQueries.getMenu("main-menu"));
const { data: footerMenu } = useQuery(menusQueries.getMenu("footer"));

const { data: shopDetails } = useQuery(shopDetailsQueries.getShopDetails());

const cartStore = useCartStore();
const { cartId } = storeToRefs(cartStore);

const { data: cart } = useQuery(
  computed(() => cartQueries.getCart(cartId.value)),
);
</script>

<template>
  <Suspense>
    <div class="grid grid-rows-[auto_1fr_auto] h-full">
      <CATopbar
        :logo="shopDetails?.brand?.logo?.image"
        :items="mainMenu?.items"
      >
        <template #actions>
          <div class="flex items-center gap-8">
            <CAAuthLoginButton />

            <CACartIcon
              :to="{ name: SHOPIFY_ROUTES.Cart.name }"
              :total-quantity="cart?.totalQuantity"
            />
          </div>
        </template>
      </CATopbar>

      <main class="px-8">
        <router-view />
      </main>

      <CAFooter
        v-if="footerMenu"
        :items="footerMenu.items"
      />
    </div>

    <template #fallback>
      <div>Loading...</div>
    </template>
  </Suspense>
</template>
