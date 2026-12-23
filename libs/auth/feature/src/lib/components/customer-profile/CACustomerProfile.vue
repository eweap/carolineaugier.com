<script setup lang="ts">
import { ref } from "vue";
import { useMutation, useQuery } from "@tanstack/vue-query";
import { toTypedSchema } from "@vee-validate/zod";
import { useForm } from "vee-validate";
import * as zod from "zod";
import CloseIcon from "~icons/material-symbols/close";
import EditIcon from "~icons/material-symbols/edit-outline";
import SaveIcon from "~icons/material-symbols/save-outline";

import {
  customerMutations,
  customerQueries,
} from "@carolineaugier/auth-data-access";
import {
  CAButton,
  CACard,
  CAInput,
  CASkeleton,
  useToast,
} from "@carolineaugier/ui";

import { useAuthStore } from "../../store/auth.store";

const toast = useToast();
const authStore = useAuthStore();
const {
  data: profile,
  isPending,
  isError,
} = useQuery(customerQueries.getProfile(authStore.request));
const { mutateAsync: updateProfile, isPending: isSaving } = useMutation(
  customerMutations.updateProfile(authStore.request),
);

const isEditing = ref(false);

const validationSchema = toTypedSchema(
  zod.object({
    firstName: zod.string().min(1, { message: "Le prénom est requis" }),
    lastName: zod.string().min(1, { message: "Le nom est requis" }),
  }),
);

const { defineField, errors, handleSubmit, resetForm } = useForm({
  validationSchema,
});

const [firstName, firstNameAttrs] = defineField("firstName");
const [lastName, lastNameAttrs] = defineField("lastName");

function startEditing() {
  resetForm({
    values: {
      firstName: profile.value?.firstName ?? "",
      lastName: profile.value?.lastName ?? "",
    },
  });
  isEditing.value = true;
}

const onSubmit = handleSubmit(async (values) => {
  try {
    await updateProfile(values);
    isEditing.value = false;
    toast.success("Profil mis à jour");
  } catch (error) {
    console.error(error);
    toast.error("Impossible de mettre à jour le profil", {
      description:
        error instanceof Error
          ? error.message
          : "Veuillez réessayer dans quelques instants.",
    });
  }
});
</script>

<template>
  <CACard title="Profil">
    <CASkeleton
      v-if="isPending"
      class="w-full h-20"
    />

    <p
      v-else-if="isError"
      class="text-red-600"
      role="alert"
    >
      Impossible de charger le profil.
    </p>

    <form
      v-else-if="profile && isEditing"
      novalidate
      class="grid grid-cols-2 gap-4"
      @submit="onSubmit"
    >
      <div class="space-y-1">
        <CAInput
          v-model="firstName"
          v-bind="firstNameAttrs"
          name="firstName"
          placeholder="Prénom"
          aria-label="Prénom"
          autocomplete="given-name"
          :aria-invalid="!!errors.firstName"
        />

        <p
          v-if="errors.firstName"
          class="text-sm text-destructive"
          role="alert"
        >
          {{ errors.firstName }}
        </p>
      </div>

      <div class="space-y-1">
        <CAInput
          v-model="lastName"
          v-bind="lastNameAttrs"
          name="lastName"
          placeholder="Nom"
          aria-label="Nom"
          autocomplete="family-name"
          :aria-invalid="!!errors.lastName"
        />

        <p
          v-if="errors.lastName"
          class="text-sm text-destructive"
          role="alert"
        >
          {{ errors.lastName }}
        </p>
      </div>

      <div class="col-span-2 flex gap-2">
        <CAButton
          type="submit"
          :icon-start="SaveIcon"
          :disabled="isSaving"
        >
          Enregistrer
        </CAButton>

        <CAButton
          type="button"
          variant="outline"
          :icon-start="CloseIcon"
          :disabled="isSaving"
          @click="isEditing = false"
        >
          Annuler
        </CAButton>
      </div>
    </form>

    <div
      v-else-if="profile"
      class="space-y-4"
    >
      <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
        <dt class="font-medium">Nom</dt>

        <dd>{{ profile.displayName }}</dd>

        <dt class="font-medium">E-mail</dt>

        <dd>{{ profile.emailAddress?.emailAddress }}</dd>
      </dl>

      <CAButton
        variant="outline"
        size="sm"
        :icon-start="EditIcon"
        @click="startEditing"
      >
        Modifier
      </CAButton>
    </div>
  </CACard>
</template>
