import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  CUSTOMER_SESSION,
  withAuthStore,
} from "../../../../.storybook/auth-mocks";
import CAAuthLoginButton from "./CAAuthLoginButton.vue";

const meta = {
  component: CAAuthLoginButton,
  title: "CAAuthLoginButton",
  decorators: [withAuthStore],
} satisfies Meta<typeof CAAuthLoginButton>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Expired = {
  parameters: {
    auth: { expiredNotice: true },
  },
} satisfies Story;

export const Authenticated = {
  parameters: {
    auth: { session: CUSTOMER_SESSION },
  },
} satisfies Story;
