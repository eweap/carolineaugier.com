import type { Meta, StoryObj } from "@storybook/vue3-vite";
import FolderOpenIcon from "~icons/material-symbols/folder-open-outline";

import CAEmptyCard from "./CAEmptyCard.vue";

const meta = {
  component: CAEmptyCard,
  title: "CAEmptyCard",
  args: {
    icon: FolderOpenIcon,
    title: "No collections",
  },
} satisfies Meta<typeof CAEmptyCard>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithDescription = {
  render: (args) => ({
    components: { CAEmptyCard },
    setup() {
      return { args };
    },
    template: /* html */ `
      <CAEmptyCard v-bind="args">
        Collections will show up here once they are published.
      </CAEmptyCard>
    `,
  }),
} satisfies Story;
