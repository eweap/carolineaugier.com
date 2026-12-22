<script setup lang="ts">
import { useQueryClient } from "@tanstack/vue-query";
import LogoutIcon from "~icons/material-symbols/logout";

import { customerQueryKeys } from "@carolineaugier/auth-data-access";
import { CAButton, CATitle } from "@carolineaugier/ui";

import { useAuthStore } from "../../store/auth.store";
import CACustomerAddresses from "../customer-addresses/CACustomerAddresses.vue";
import CACustomerOrders from "../customer-orders/CACustomerOrders.vue";
import CACustomerProfile from "../customer-profile/CACustomerProfile.vue";

const queryClient = useQueryClient();
const authStore = useAuthStore();

async function logout() {
  queryClient.removeQueries({ queryKey: customerQueryKeys.all });

  await authStore.logout();
}
</script>

<template>
  <section class="max-w-7xl mx-auto space-y-12">
    <div class="flex items-center justify-between gap-4">
      <CATitle>Mon compte</CATitle>

      <CAButton
        variant="outline"
        size="sm"
        :icon-start="LogoutIcon"
        @click="logout"
        >Se déconnecter</CAButton
      >
    </div>

    <CACustomerProfile />

    <CACustomerOrders />

    <CACustomerAddresses />
  </section>
</template>
