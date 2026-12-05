export type CustomerAddress = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  company: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  province: string | null;
  zip: string | null;
  country: string | null;
  phoneNumber: string | null;
};

export type CustomerAddresses = {
  defaultAddress: CustomerAddress | null;
  addresses: { nodes: CustomerAddress[] };
};
