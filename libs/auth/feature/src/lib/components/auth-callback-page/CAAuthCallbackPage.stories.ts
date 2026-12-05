import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  rejectingLogin,
  withAuthStore,
} from "../../../../.storybook/auth-mocks";
import CAAuthCallbackPage from "./CAAuthCallbackPage.vue";

const meta = {
  component: CAAuthCallbackPage,
  title: "CAAuthCallbackPage",
  parameters: {
    layout: "fullscreen",
  },
  decorators: [withAuthStore],
} satisfies Meta<typeof CAAuthCallbackPage>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Failure = {
  parameters: {
    auth: {
      finishLogin: rejectingLogin("Session de connexion invalide"),
    },
  },
} satisfies Story;
