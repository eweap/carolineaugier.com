import { describe, expect, it } from "vitest";

import {
  getProductImageTransitionName,
  getProductImageTransitionStyle,
} from "./product-image-transition";

describe("getProductImageTransitionStyle", () => {
  it("uses a name unique to the product so thumbnails don't clash", () => {
    expect(getProductImageTransitionName("mug")).not.toBe(
      getProductImageTransitionName("bol"),
    );
  });

  it("uses the same name as getProductImageTransitionName", () => {
    expect(getProductImageTransitionStyle("mug").viewTransitionName).toBe(
      getProductImageTransitionName("mug"),
    );
  });
});
