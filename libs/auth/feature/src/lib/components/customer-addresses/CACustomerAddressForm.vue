<script setup lang="ts">
import { toTypedSchema } from "@vee-validate/zod";
import countriesLib from "i18n-iso-countries";
import frLocale from "i18n-iso-countries/langs/fr.json";
import { useForm } from "vee-validate";
import * as zod from "zod";
import CloseIcon from "~icons/material-symbols/close";
import SaveIcon from "~icons/material-symbols/save-outline";

import type {
  CountryCode,
  CustomerAddress,
  CustomerAddressInput,
} from "@carolineaugier/auth-types";
import {
  CAButton,
  CAInput,
  CASelect,
  CASelectContent,
  CASelectItem,
  CASelectTrigger,
  CASelectValue,
} from "@carolineaugier/ui";

countriesLib.registerLocale(frLocale);

const countries = Object.entries(countriesLib.getNames("fr"))
  .map(([code, name]) => ({ code, name }))
  .sort((a, b) => a.name.localeCompare(b.name, "fr"));

const props = defineProps<{
  address?: CustomerAddress;
  isPending?: boolean;
}>();

const emit = defineEmits<{
  submit: [address: CustomerAddressInput];
  cancel: [];
}>();

const validationSchema = toTypedSchema(
  zod.object({
    firstName: zod.string().optional(),
    lastName: zod.string().optional(),
    company: zod.string().optional(),
    address1: zod.string().min(1, { message: "L'adresse est requise" }),
    address2: zod.string().optional(),
    zip: zod.string().min(1, { message: "Le code postal est requis" }),
    city: zod.string().min(1, { message: "La ville est requise" }),
    territoryCode: zod.string().min(1, { message: "Le pays est requis" }),
    phoneNumber: zod.string().optional(),
  }),
);

const { defineField, errors, handleSubmit } = useForm({
  validationSchema,
  initialValues: {
    firstName: props.address?.firstName ?? "",
    lastName: props.address?.lastName ?? "",
    company: props.address?.company ?? "",
    address1: props.address?.address1 ?? "",
    address2: props.address?.address2 ?? "",
    zip: props.address?.zip ?? "",
    city: props.address?.city ?? "",
    territoryCode: props.address?.territoryCode ?? "FR",
    phoneNumber: props.address?.phoneNumber ?? "",
  },
});

const [firstName, firstNameAttrs] = defineField("firstName");
const [lastName, lastNameAttrs] = defineField("lastName");
const [company, companyAttrs] = defineField("company");
const [address1, address1Attrs] = defineField("address1");
const [address2, address2Attrs] = defineField("address2");
const [zip, zipAttrs] = defineField("zip");
const [city, cityAttrs] = defineField("city");
const [territoryCode, territoryCodeAttrs] = defineField("territoryCode");
const [phoneNumber, phoneNumberAttrs] = defineField("phoneNumber");

// Optional fields left empty are omitted so Shopify does not store blank strings.
const onSubmit = handleSubmit((values) => {
  emit("submit", {
    firstName: values.firstName || undefined,
    lastName: values.lastName || undefined,
    company: values.company || undefined,
    address1: values.address1,
    address2: values.address2 || undefined,
    zip: values.zip,
    city: values.city,
    countryCode: values.territoryCode as CountryCode,
    phoneNumber: values.phoneNumber || undefined,
  });
});
</script>

<template>
  <form
    novalidate
    class="grid grid-cols-2 gap-4"
    @submit="onSubmit"
  >
    <CAInput
      v-model="firstName"
      v-bind="firstNameAttrs"
      name="firstName"
      placeholder="Prénom"
      aria-label="Prénom"
      autocomplete="given-name"
    />

    <CAInput
      v-model="lastName"
      v-bind="lastNameAttrs"
      name="lastName"
      placeholder="Nom"
      aria-label="Nom"
      autocomplete="family-name"
    />

    <CAInput
      v-model="company"
      v-bind="companyAttrs"
      class="col-span-2"
      name="company"
      placeholder="Société"
      aria-label="Société"
      autocomplete="organization"
    />

    <div class="col-span-2 space-y-1">
      <CAInput
        v-model="address1"
        v-bind="address1Attrs"
        name="address1"
        placeholder="Adresse"
        aria-label="Adresse"
        autocomplete="address-line1"
        :aria-invalid="!!errors.address1"
      />

      <p
        v-if="errors.address1"
        class="text-sm text-destructive"
        role="alert"
      >
        {{ errors.address1 }}
      </p>
    </div>

    <CAInput
      v-model="address2"
      v-bind="address2Attrs"
      class="col-span-2"
      name="address2"
      placeholder="Complément d'adresse"
      aria-label="Complément d'adresse"
      autocomplete="address-line2"
    />

    <div class="space-y-1">
      <CAInput
        v-model="zip"
        v-bind="zipAttrs"
        name="zip"
        placeholder="Code postal"
        aria-label="Code postal"
        autocomplete="postal-code"
        :aria-invalid="!!errors.zip"
      />

      <p
        v-if="errors.zip"
        class="text-sm text-destructive"
        role="alert"
      >
        {{ errors.zip }}
      </p>
    </div>

    <div class="space-y-1">
      <CAInput
        v-model="city"
        v-bind="cityAttrs"
        name="city"
        placeholder="Ville"
        aria-label="Ville"
        autocomplete="address-level2"
        :aria-invalid="!!errors.city"
      />

      <p
        v-if="errors.city"
        class="text-sm text-destructive"
        role="alert"
      >
        {{ errors.city }}
      </p>
    </div>

    <div class="space-y-1">
      <CASelect
        v-model="territoryCode"
        v-bind="territoryCodeAttrs"
        name="territoryCode"
        autocomplete="country"
      >
        <CASelectTrigger
          class="w-full"
          aria-label="Pays"
          :aria-invalid="!!errors.territoryCode"
        >
          <CASelectValue placeholder="Pays" />
        </CASelectTrigger>

        <CASelectContent>
          <CASelectItem
            v-for="country in countries"
            :key="country.code"
            :value="country.code"
          >
            {{ country.name }}
          </CASelectItem>
        </CASelectContent>
      </CASelect>

      <p
        v-if="errors.territoryCode"
        class="text-sm text-destructive"
        role="alert"
      >
        {{ errors.territoryCode }}
      </p>
    </div>

    <CAInput
      v-model="phoneNumber"
      v-bind="phoneNumberAttrs"
      type="tel"
      name="phoneNumber"
      placeholder="Téléphone"
      aria-label="Téléphone"
      autocomplete="tel"
    />

    <div class="col-span-2 flex gap-2">
      <CAButton
        type="submit"
        :icon-start="SaveIcon"
        :disabled="isPending"
      >
        Enregistrer
      </CAButton>

      <CAButton
        type="button"
        variant="outline"
        :icon-start="CloseIcon"
        :disabled="isPending"
        @click="emit('cancel')"
      >
        Annuler
      </CAButton>
    </div>
  </form>
</template>
