import { defineComponent, h } from "vue";
import type { ComponentCustomProperties } from "vue";
import { mount } from "@vue/test-utils";
import type { Router } from "vue-router";

import { useRouterLinks } from "./use-router-links";

function mountWithRouter(push: Router["push"]) {
  const Comp = defineComponent({
    setup() {
      const { onClick } = useRouterLinks();
      return () =>
        h("div", { onClick, innerHTML: '<a href="/pages/contact">x</a>' });
    },
  });

  return mount(Comp, {
    global: {
      config: {
        globalProperties: {
          $router: { push },
        } as unknown as ComponentCustomProperties,
      },
    },
  });
}

describe("useRouterLinks", () => {
  it("routes internal links through the router", async () => {
    const push = vi.fn();
    const wrapper = mountWithRouter(push);

    await wrapper.find("a").trigger("click");

    expect(push).toHaveBeenCalledWith("/pages/contact");
  });

  it("ignores modified clicks", async () => {
    const push = vi.fn();
    const wrapper = mountWithRouter(push);

    await wrapper.find("a").trigger("click", { ctrlKey: true });

    expect(push).not.toHaveBeenCalled();
  });
});
