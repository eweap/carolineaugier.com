import { mount } from "@vue/test-utils";

import CACollectionsShowcase from "./CACollectionsShowcase.vue";

describe("CACollectionsShowcase", () => {
  it("renders properly", () => {
    const wrapper = mount(CACollectionsShowcase, {});
    expect(wrapper.exists()).toBe(true);
  });
});
