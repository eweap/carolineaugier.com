import type { Meta, StoryObj } from "@storybook/vue3-vite";

import Tabs from "./Tabs.vue";
import TabsContent from "./TabsContent.vue";
import TabsList from "./TabsList.vue";
import TabsTrigger from "./TabsTrigger.vue";

const components = {
  ShadcnTabs: Tabs,
  ShadcnTabsContent: TabsContent,
  ShadcnTabsList: TabsList,
  ShadcnTabsTrigger: TabsTrigger,
};

const meta: Meta<typeof Tabs> = {
  component: Tabs,
  title: "Shadcn/Tabs",
  args: { defaultValue: "description" },
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: /* html */ `
      <div class="w-96">
        <ShadcnTabs v-bind="args">
          <ShadcnTabsList>
            <ShadcnTabsTrigger value="description"
              >Description</ShadcnTabsTrigger
            >
            <ShadcnTabsTrigger value="details">Détails</ShadcnTabsTrigger>
            <ShadcnTabsTrigger value="livraison">Livraison</ShadcnTabsTrigger>
          </ShadcnTabsList>
          <ShadcnTabsContent value="description"
            >Description du produit.</ShadcnTabsContent
          >
          <ShadcnTabsContent value="details"
            >Détails techniques.</ShadcnTabsContent
          >
          <ShadcnTabsContent value="livraison"
            >Informations de livraison.</ShadcnTabsContent
          >
        </ShadcnTabs>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Line: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: /* html */ `
      <div class="w-96">
        <ShadcnTabs v-bind="args">
          <ShadcnTabsList variant="line">
            <ShadcnTabsTrigger value="description"
              >Description</ShadcnTabsTrigger
            >
            <ShadcnTabsTrigger value="details">Détails</ShadcnTabsTrigger>
          </ShadcnTabsList>
          <ShadcnTabsContent value="description"
            >Description du produit.</ShadcnTabsContent
          >
          <ShadcnTabsContent value="details"
            >Détails techniques.</ShadcnTabsContent
          >
        </ShadcnTabs>
      </div>
    `,
  }),
};

export const Vertical: Story = {
  args: { orientation: "vertical" },
};

export const Disabled: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: /* html */ `
      <div class="w-96">
        <ShadcnTabs v-bind="args">
          <ShadcnTabsList>
            <ShadcnTabsTrigger value="description"
              >Description</ShadcnTabsTrigger
            >
            <ShadcnTabsTrigger
              value="details"
              disabled
              >Détails</ShadcnTabsTrigger
            >
          </ShadcnTabsList>
          <ShadcnTabsContent value="description"
            >Description du produit.</ShadcnTabsContent
          >
        </ShadcnTabs>
      </div>
    `,
  }),
};
