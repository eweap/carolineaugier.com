import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  CUSTOMER,
  customerRequest,
  failingRequest,
  pendingRequest,
  withAuthStore,
} from "../../../../.storybook/auth-mocks";
import CACustomerOrders from "./CACustomerOrders.vue";

const meta = {
  component: CACustomerOrders,
  title: "CACustomerOrders",
  decorators: [
    withAuthStore,
    () => ({ template: '<div class="w-5xl max-w-screen"><story /></div>' }),
  ],
  parameters: {
    auth: { request: customerRequest(CUSTOMER) },
  },
} satisfies Meta<typeof CACustomerOrders>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Empty = {
  parameters: {
    auth: {
      request: customerRequest({ ...CUSTOMER, orders: { nodes: [] } }),
    },
  },
} satisfies Story;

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
