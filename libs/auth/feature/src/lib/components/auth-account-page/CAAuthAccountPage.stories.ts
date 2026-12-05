import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  CUSTOMER,
  customerRequest,
  withAuthStore,
} from "../../../../.storybook/auth-mocks";
import CAAuthAccountPage from "./CAAuthAccountPage.vue";

const meta = {
  component: CAAuthAccountPage,
  title: "CAAuthAccountPage",
  parameters: {
    layout: "fullscreen",
    auth: { request: customerRequest(CUSTOMER) },
  },
  decorators: [withAuthStore],
} satisfies Meta<typeof CAAuthAccountPage>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
