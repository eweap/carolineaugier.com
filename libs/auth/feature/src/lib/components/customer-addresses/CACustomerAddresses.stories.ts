import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  CUSTOMER,
  customerRequest,
  failingRequest,
  pendingRequest,
  withAuthStore,
} from "../../../../.storybook/auth-mocks";
import CACustomerAddresses from "./CACustomerAddresses.vue";

const meta = {
  component: CACustomerAddresses,
  title: "CACustomerAddresses",
  decorators: [withAuthStore],
  parameters: {
    auth: { request: customerRequest(CUSTOMER) },
  },
} satisfies Meta<typeof CACustomerAddresses>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Empty = {
  parameters: {
    auth: {
      request: customerRequest({
        ...CUSTOMER,
        defaultAddress: null,
        addresses: { nodes: [] },
      }),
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
