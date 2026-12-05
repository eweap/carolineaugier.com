import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  CUSTOMER,
  customerRequest,
  failingRequest,
  pendingRequest,
  withAuthStore,
} from "../../../../.storybook/auth-mocks";
import CACustomerProfile from "./CACustomerProfile.vue";

const meta = {
  component: CACustomerProfile,
  title: "CACustomerProfile",
  decorators: [withAuthStore],
  parameters: {
    auth: { request: customerRequest(CUSTOMER) },
  },
} satisfies Meta<typeof CACustomerProfile>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Loading = {
  parameters: {
    auth: { request: pendingRequest },
  },
} satisfies Story;

export const Failure = {
  parameters: {
    auth: { request: failingRequest("Network error") },
  },
} satisfies Story;
