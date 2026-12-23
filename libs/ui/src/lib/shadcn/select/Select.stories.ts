import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from ".";

const components = {
  ShadcnSelect: Select,
  ShadcnSelectContent: SelectContent,
  ShadcnSelectGroup: SelectGroup,
  ShadcnSelectItem: SelectItem,
  ShadcnSelectLabel: SelectLabel,
  ShadcnSelectSeparator: SelectSeparator,
  ShadcnSelectTrigger: SelectTrigger,
  ShadcnSelectValue: SelectValue,
};

const meta: Meta<typeof Select> = {
  component: Select,
  title: "Shadcn/Select",
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: /* html */ `
      <ShadcnSelect v-bind="args">
        <ShadcnSelectTrigger class="w-56">
          <ShadcnSelectValue placeholder="Choisir une taille" />
        </ShadcnSelectTrigger>
        <ShadcnSelectContent>
          <ShadcnSelectItem value="s">Petit</ShadcnSelectItem>
          <ShadcnSelectItem value="m">Moyen</ShadcnSelectItem>
          <ShadcnSelectItem value="l">Grand</ShadcnSelectItem>
        </ShadcnSelectContent>
      </ShadcnSelect>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof Select>;

export const Default: Story = {};

export const WithDefaultValue: Story = { args: { defaultValue: "m" } };

export const Disabled: Story = { args: { disabled: true } };

export const WithGroups: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: /* html */ `
      <ShadcnSelect v-bind="args">
        <ShadcnSelectTrigger class="w-56">
          <ShadcnSelectValue placeholder="Choisir un produit" />
        </ShadcnSelectTrigger>
        <ShadcnSelectContent>
          <ShadcnSelectGroup>
            <ShadcnSelectLabel>Bijoux</ShadcnSelectLabel>
            <ShadcnSelectItem value="collier">Collier</ShadcnSelectItem>
            <ShadcnSelectItem value="bague">Bague</ShadcnSelectItem>
          </ShadcnSelectGroup>
          <ShadcnSelectSeparator />
          <ShadcnSelectGroup>
            <ShadcnSelectLabel>Accessoires</ShadcnSelectLabel>
            <ShadcnSelectItem value="sac">Sac</ShadcnSelectItem>
            <ShadcnSelectItem value="echarpe">Écharpe</ShadcnSelectItem>
          </ShadcnSelectGroup>
        </ShadcnSelectContent>
      </ShadcnSelect>
    `,
  }),
};
