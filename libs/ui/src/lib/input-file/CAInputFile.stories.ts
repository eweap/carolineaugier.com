import type { Meta, StoryObj } from "@storybook/vue3-vite";

import CAInputFile from "./CAInputFile.vue";

const meta = {
  component: CAInputFile as Meta<typeof CAInputFile>["component"],
  title: "CAInputFile",
  render: (args) => ({
    components: { CAInputFile },
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="w-96">
        <CAInputFile v-bind="args" />
      </div>
    `,
  }),
} satisfies Meta<typeof CAInputFile>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
