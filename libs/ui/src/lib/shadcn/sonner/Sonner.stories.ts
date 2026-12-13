import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { Button } from "../button";
import Sonner from "./Sonner.vue";
import { useToast } from "./use-toast";

const meta: Meta<typeof Sonner> = {
  component: Sonner,
  title: "Shadcn/Sonner",
  render: (args) => ({
    components: { ShadcnSonner: Sonner, ShadcnButton: Button },
    setup() {
      const toast = useToast();
      return {
        args,
        triggers: [
          {
            label: "Succès",
            run: () =>
              toast.success("Message envoyé", {
                description: "Nous vous répondrons rapidement.",
              }),
          },
          {
            label: "Erreur",
            run: () =>
              toast.error("Impossible d'envoyer le message", {
                description: "Veuillez réessayer dans quelques instants.",
              }),
          },
          {
            label: "Avertissement",
            run: () =>
              toast.warning("Stock limité", {
                description: "Il ne reste que quelques exemplaires.",
              }),
          },
          {
            label: "Information",
            run: () =>
              toast.info("Nouvelle collection disponible", {
                position: "top-center",
              }),
          },
          {
            label: "Chargement",
            run: () => {
              const id = toast.loading("Envoi en cours…");
              setTimeout(() => toast.success("Terminé", { id }), 2000);
            },
          },
        ],
      };
    },
    template: /* html */ `
      <div class="flex flex-wrap gap-2">
        <ShadcnButton
          v-for="trigger in triggers"
          :key="trigger.label"
          variant="outline"
          @click="trigger.run"
        >
          {{ trigger.label }}
        </ShadcnButton>
        <ShadcnSonner v-bind="args" />
      </div>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
