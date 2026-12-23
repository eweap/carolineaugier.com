import type {
  CustomerAddressesQuery,
  CustomerOrdersQuery,
  CustomerProfileQuery,
} from "./lib/__generated__/models";

export type * as Operations from "./lib/__generated__/models";

export type { CustomerAddressFieldsFragment as CustomerAddress } from "./lib/__generated__/models";
export type {
  CountryCode,
  CurrencyCode,
  CustomerAddressInput,
  CustomerUpdateInput as CustomerProfileInput,
  OrderFinancialStatus,
  OrderFulfillmentStatus,
} from "./lib/__generated__/schema";

export type CustomerProfile = NonNullable<CustomerProfileQuery["customer"]>;
export type CustomerAddresses = NonNullable<CustomerAddressesQuery["customer"]>;
export type CustomerOrder =
  CustomerOrdersQuery["customer"]["orders"]["nodes"][number];
