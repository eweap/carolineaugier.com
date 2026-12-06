import { h } from "vue";
import { withThemeByClassName } from "@storybook/addon-themes";
import type { Preview } from "@storybook/vue3";
import { vueRouter } from "storybook-vue3-router";

import { SHOPIFY_ROUTES } from "@carolineaugier/common";

import "./styles.css";

const preview: Preview = {
  parameters: {
    layout: "centered",
  },
  decorators: [
    withThemeByClassName({
      themes: { light: "", dark: "dark" },
      defaultTheme: "light",
      parentSelector: "html",
    }),
    vueRouter(
      Object.values(SHOPIFY_ROUTES).map((route) => ({
        path: route.path,
        name: route.name,
        component: { render: () => h("div") },
      })),
    ),
  ],
};

export default preview;
