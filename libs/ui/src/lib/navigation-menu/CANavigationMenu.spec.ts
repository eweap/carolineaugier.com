import { mount } from "@vue/test-utils";

import CANavigationMenu from "./CANavigationMenu.vue";

describe("CANavigationMenu", () => {
  it("renders properly", () => {
    const wrapper = mount(CANavigationMenu, {});
    expect(wrapper.exists()).toBe(true);
  });
});
