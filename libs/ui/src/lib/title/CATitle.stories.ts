import type { Meta, StoryObj } from "@storybook/vue3-vite";

import CATitle from "./CATitle.vue";

const meta = {
  component: CATitle,
  title: "CATitle",
  args: { heading: "h1", prefix: true },
  argTypes: {
    heading: {
      control: "select",
      options: ["h1", "h2", "h3", "h4", "h5", "h6"],
    },
  },
  render: (args) => ({
    components: { CATitle },
    setup() {
      return { args };
    },
    template: /* html */ `<CATitle v-bind="args">Mes créations</CATitle>`,
  }),
} satisfies Meta<typeof CATitle>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const H2: Story = { args: { heading: "h2" } };

export const H3: Story = { args: { heading: "h3" } };

export const WithoutPrefix: Story = { args: { prefix: false } };

export const CustomPrefix: Story = {
  render: (args) => ({
    components: { CATitle },
    setup() {
      return { args };
    },
    template: /* html */ `
      <CATitle v-bind="args">
        <template #prefix>★</template>
        Mes créations
      </CATitle>
    `,
  }),
};
