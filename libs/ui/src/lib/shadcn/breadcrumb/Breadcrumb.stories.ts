import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from ".";

const components = {
  ShadcnBreadcrumb: Breadcrumb,
  ShadcnBreadcrumbEllipsis: BreadcrumbEllipsis,
  ShadcnBreadcrumbItem: BreadcrumbItem,
  ShadcnBreadcrumbLink: BreadcrumbLink,
  ShadcnBreadcrumbList: BreadcrumbList,
  ShadcnBreadcrumbPage: BreadcrumbPage,
  ShadcnBreadcrumbSeparator: BreadcrumbSeparator,
};

const meta: Meta<typeof Breadcrumb> = {
  component: Breadcrumb,
  title: "Shadcn/Breadcrumb",
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: /* html */ `
      <ShadcnBreadcrumb v-bind="args">
        <ShadcnBreadcrumbList>
          <ShadcnBreadcrumbItem>
            <ShadcnBreadcrumbLink href="#">Accueil</ShadcnBreadcrumbLink>
          </ShadcnBreadcrumbItem>
          <ShadcnBreadcrumbSeparator />
          <ShadcnBreadcrumbItem>
            <ShadcnBreadcrumbLink href="#">Boutique</ShadcnBreadcrumbLink>
          </ShadcnBreadcrumbItem>
          <ShadcnBreadcrumbSeparator />
          <ShadcnBreadcrumbItem>
            <ShadcnBreadcrumbPage>Produit</ShadcnBreadcrumbPage>
          </ShadcnBreadcrumbItem>
        </ShadcnBreadcrumbList>
      </ShadcnBreadcrumb>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof Breadcrumb>;

export const Default: Story = {};

export const WithEllipsis: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: /* html */ `
      <ShadcnBreadcrumb v-bind="args">
        <ShadcnBreadcrumbList>
          <ShadcnBreadcrumbItem>
            <ShadcnBreadcrumbLink href="#">Accueil</ShadcnBreadcrumbLink>
          </ShadcnBreadcrumbItem>
          <ShadcnBreadcrumbSeparator />
          <ShadcnBreadcrumbItem>
            <ShadcnBreadcrumbEllipsis />
          </ShadcnBreadcrumbItem>
          <ShadcnBreadcrumbSeparator />
          <ShadcnBreadcrumbItem>
            <ShadcnBreadcrumbLink href="#">Boutique</ShadcnBreadcrumbLink>
          </ShadcnBreadcrumbItem>
          <ShadcnBreadcrumbSeparator />
          <ShadcnBreadcrumbItem>
            <ShadcnBreadcrumbPage>Produit</ShadcnBreadcrumbPage>
          </ShadcnBreadcrumbItem>
        </ShadcnBreadcrumbList>
      </ShadcnBreadcrumb>
    `,
  }),
};
