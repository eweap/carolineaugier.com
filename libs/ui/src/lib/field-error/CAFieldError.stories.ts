import type { Meta, StoryObj } from "@storybook/vue3-vite";

import CAFieldError from "./CAFieldError.vue";

const meta = {
  component: CAFieldError,
  title: "CAFieldError",
  args: {
    message: "Ce champ est obligatoire",
  },
} satisfies Meta<typeof CAFieldError>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { message: undefined },
};
