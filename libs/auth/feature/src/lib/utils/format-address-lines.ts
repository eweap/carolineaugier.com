import type { CustomerAddress } from "@carolineaugier/auth-types";

export function formatAddressLines(address: CustomerAddress) {
  return [
    [address.firstName, address.lastName].filter(Boolean).join(" "),
    address.company,
    address.address1,
    address.address2,
    [address.zip, address.city].filter(Boolean).join(" "),
    address.province,
    address.country,
  ].filter((line): line is string => Boolean(line));
}
