import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { Button } from "../button";
import Card from "./Card.vue";
import CardAction from "./CardAction.vue";
import CardContent from "./CardContent.vue";
import CardDescription from "./CardDescription.vue";
import CardFooter from "./CardFooter.vue";
import CardHeader from "./CardHeader.vue";
import CardTitle from "./CardTitle.vue";

const components = {
  ShadcnCard: Card,
  ShadcnCardAction: CardAction,
  ShadcnCardContent: CardContent,
  ShadcnCardDescription: CardDescription,
  ShadcnCardFooter: CardFooter,
  ShadcnCardHeader: CardHeader,
  ShadcnCardTitle: CardTitle,
  ShadcnButton: Button,
};

const meta: Meta<typeof Card> = {
  component: Card,
  title: "Shadcn/Card",
  render: (args) => ({
    components,
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="w-80">
        <ShadcnCard v-bind="args">
          <ShadcnCardHeader>
            <ShadcnCardTitle>Titre de la carte</ShadcnCardTitle>
            <ShadcnCardDescription
              >Une courte description.</ShadcnCardDescription
            >
          </ShadcnCardHeader>
          <ShadcnCardContent>Contenu de la carte.</ShadcnCardContent>
        </ShadcnCard>
      </div>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = {
  args: { size: "sm" },
};

export const WithAction: Story = {
  render: (args) => ({
    components,
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="w-80">
        <ShadcnCard v-bind="args">
          <ShadcnCardHeader>
            <ShadcnCardTitle>Titre de la carte</ShadcnCardTitle>
            <ShadcnCardAction>
              <ShadcnButton>Action</ShadcnButton>
            </ShadcnCardAction>
          </ShadcnCardHeader>
          <ShadcnCardContent>Contenu de la carte.</ShadcnCardContent>
        </ShadcnCard>
      </div>
    `,
  }),
};

export const WithFooter: Story = {
  render: (args) => ({
    components,
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="w-80">
        <ShadcnCard v-bind="args">
          <ShadcnCardHeader>
            <ShadcnCardTitle>Titre de la carte</ShadcnCardTitle>
            <ShadcnCardDescription
              >Une courte description.</ShadcnCardDescription
            >
          </ShadcnCardHeader>
          <ShadcnCardContent>Contenu de la carte.</ShadcnCardContent>
          <ShadcnCardFooter>
            <ShadcnButton>Action</ShadcnButton>
          </ShadcnCardFooter>
        </ShadcnCard>
      </div>
    `,
  }),
};
