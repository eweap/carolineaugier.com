// Products
import type { ProductFieldsFragment } from "./lib/__generated__/models";

export type * as Operations from "./lib/__generated__/models";

// General
export type { ShopFieldsFragment as ShopDetails } from "./lib/__generated__/models";
export type { CartFieldsFragment as Cart } from "./lib/__generated__/models";
export type { MenuItemFieldsFragment as MenuItem } from "./lib/__generated__/models";
export type { MenuFieldsFragment as Menu } from "./lib/__generated__/models";
export { MenuItemType, CurrencyCode } from "./lib/__generated__/schema";
export type { PageFieldsFragment as Page } from "./lib/__generated__/models";

// Collections
export type { CollectionFieldsFragment as Collection } from "./lib/__generated__/models";

// Products
export type { ProductFieldsFragment as Product } from "./lib/__generated__/models";
export type ProductVariant =
  ProductFieldsFragment["variants"]["edges"][number]["node"];

// Price
export type { ProductPriceRangeFieldsFragment as PriceRange } from "./lib/__generated__/models";
export type { MoneyV2FieldsFragment as Price } from "./lib/__generated__/models";
