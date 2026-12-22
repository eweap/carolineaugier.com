import type { Meta, StoryObj } from "@storybook/vue3-vite";

import CACard from "./CACard.vue";

const meta = {
  component: CACard,
  title: "CACard",
  args: {
    title: "Titre de la carte",
    description: "Une courte description.",
  },
  decorators: [
    () => ({ template: /* html */ `<div class="w-80"><story /></div>` }),
  ],
} satisfies Meta<typeof CACard>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => ({
    components: { CACard },
    setup() {
      return { args };
    },
    template: /* html */ `
      <CACard v-bind="args"
        >Contenu de la carte.</CACard
      >
    `,
  }),
} satisfies Story;

export const TitleOnly = {
  args: { description: undefined },
} satisfies Story;

export const WithSlots = {
  render: (args) => ({
    components: { CACard },
    setup() {
      return { args };
    },
    template: /* html */ `
      <CACard>
        <template #title>Titre en <em>slot</em></template>
        <template #description>Description en <strong>slot</strong>.</template>
        Contenu de la carte.
      </CACard>
    `,
  }),
} satisfies Story;
