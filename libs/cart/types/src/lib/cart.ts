import type { Cart } from "@carolineaugier/api-types";

export type { Cart } from "@carolineaugier/api-types";

export type CartItem = Cart["lines"]["nodes"][number];
