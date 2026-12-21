<script setup lang="ts">
import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { toTypedSchema } from "@vee-validate/zod";
import { useForm } from "vee-validate";
import * as zod from "zod";
import SendIcon from "~icons/material-symbols/send-outline";

import { pagesQueries, useContact } from "@carolineaugier/api";
import { SHOPIFY_HANDLES, getMediaImage } from "@carolineaugier/common";
import {
  CAButton,
  CAHtml,
  CAInput,
  CASkeleton,
  CATextarea,
  CATitle,
  useToast,
} from "@carolineaugier/ui";

const { data: page, isLoading } = useQuery(
  pagesQueries.getPageByHandle(SHOPIFY_HANDLES.pages.contact),
);
const { mutateAsync: sendMail, isPending, isSuccess, isError } = useContact();
const toast = useToast();

const pageImage = computed(
  () => getMediaImage(page.value?.image?.reference)?.image,
);

const validationSchema = toTypedSchema(
  zod.object({
    name: zod.string().min(1, { message: "Le nom est requis" }),
    email: zod.email({ message: "Adresse e-mail invalide" }),
    phone: zod.string().optional(),
    body: zod.string().min(1, { message: "Le message est requis" }),
  }),
);

const { defineField, errors, handleSubmit, resetForm } = useForm({
  validationSchema,
  initialValues: { name: "", email: "", phone: "", body: "" },
});

const [name, nameAttrs] = defineField("name");
const [email, emailAttrs] = defineField("email");
const [phone, phoneAttrs] = defineField("phone");
const [body, bodyAttrs] = defineField("body");

const onSubmit = handleSubmit(async (values) => {
  try {
    await sendMail(values);
    resetForm();
    toast.success("Message envoyé", {
      description: "Nous vous répondrons dans les plus brefs délais.",
    });
  } catch (error) {
    console.error(error);
    toast.error("Impossible d'envoyer le message", {
      description: "Veuillez réessayer dans quelques instants.",
    });
  }
});
</script>

<template>
  <div>
    <section
      v-if="isLoading"
      class="max-w-7xl mx-auto"
    >
      <CASkeleton class="w-full h-64" />
    </section>

    <template v-else>
      <div
        v-if="page"
        class="space-y-4"
      >
        <header class="space-y-4">
          <section class="max-w-7xl mx-auto">
            <CATitle>{{ page.title }}</CATitle>
          </section>

          <!-- Image -->
          <div
            v-if="pageImage?.url"
            class="group flex items-center h-96 overflow-hidden"
          >
            <img
              class="transition-transform duration-700 group-hover:scale-105"
              :src="pageImage.url"
              :alt="pageImage.altText ?? page.title"
              loading="lazy"
            />
          </div>
        </header>

        <section class="max-w-7xl mx-auto">
          <div class="space-y-8">
            <CAHtml
              class="text-justify"
              :content="page.body"
            />

            <form
              novalidate
              class="max-w-xl mx-auto grid grid-cols-2 gap-4"
              @submit="onSubmit"
            >
              <!-- Name -->
              <div class="space-y-1">
                <CAInput
                  v-model="name"
                  v-bind="nameAttrs"
                  type="text"
                  name="name"
                  placeholder="Nom"
                  aria-label="Nom"
                  autocomplete="name"
                  :aria-invalid="!!errors.name"
                />

                <p
                  v-if="errors.name"
                  class="text-sm text-destructive"
                  role="alert"
                >
                  {{ errors.name }}
                </p>
              </div>

              <!-- Phone -->
              <div class="space-y-1">
                <CAInput
                  v-model="phone"
                  v-bind="phoneAttrs"
                  type="tel"
                  name="phone"
                  placeholder="Téléphone"
                  aria-label="Téléphone"
                  autocomplete="tel"
                />
              </div>

              <!-- Email -->
              <div class="col-span-2 space-y-1">
                <CAInput
                  v-model="email"
                  v-bind="emailAttrs"
                  type="email"
                  name="email"
                  placeholder="E-mail"
                  aria-label="E-mail"
                  autocomplete="email"
                  :aria-invalid="!!errors.email"
                />

                <p
                  v-if="errors.email"
                  class="text-sm text-destructive"
                  role="alert"
                >
                  {{ errors.email }}
                </p>
              </div>

              <!-- Message -->
              <div class="col-span-2 space-y-1">
                <CATextarea
                  v-model="body"
                  v-bind="bodyAttrs"
                  name="body"
                  placeholder="Message"
                  aria-label="Message"
                  :aria-invalid="!!errors.body"
                />

                <p
                  v-if="errors.body"
                  class="text-sm text-destructive"
                  role="alert"
                >
                  {{ errors.body }}
                </p>
              </div>

              <CAButton
                type="submit"
                size="lg"
                :icon-start="SendIcon"
                :disabled="isPending"
                class="col-span-2"
              >
                Envoyer
              </CAButton>

              <p
                v-if="isSuccess"
                class="col-span-2 text-center"
                role="status"
              >
                Merci pour votre message, nous vous répondrons dès que possible.
              </p>

              <p
                v-if="isError"
                class="col-span-2 text-center text-destructive"
                role="alert"
              >
                Une erreur est survenue lors de l'envoi. Veuillez réessayer.
              </p>
            </form>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>
