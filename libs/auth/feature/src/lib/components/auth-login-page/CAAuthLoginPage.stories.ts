import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  rejectingLogin,
  withAuthStore,
} from "../../../../.storybook/auth-mocks";
import CAAuthLoginPage from "./CAAuthLoginPage.vue";

const meta = {
  component: CAAuthLoginPage,
  title: "CAAuthLoginPage",
  parameters: {
    layout: "fullscreen",
  },
  decorators: [withAuthStore],
} satisfies Meta<typeof CAAuthLoginPage>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Failure = {
  parameters: {
    auth: {
      startLogin: rejectingLogin("Connexion impossible à Shopify"),
    },
  },
} satisfies Story;
