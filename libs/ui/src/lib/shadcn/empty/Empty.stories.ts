import type { Meta, StoryObj } from "@storybook/vue3-vite";
import FolderOpenIcon from "~icons/material-symbols/folder-open-outline";

import { Button } from "../button";
import Empty from "./Empty.vue";
import EmptyContent from "./EmptyContent.vue";
import EmptyDescription from "./EmptyDescription.vue";
import EmptyHeader from "./EmptyHeader.vue";
import EmptyMedia from "./EmptyMedia.vue";
import EmptyTitle from "./EmptyTitle.vue";

const components = {
  ShadcnEmpty: Empty,
  ShadcnEmptyContent: EmptyContent,
  ShadcnEmptyDescription: EmptyDescription,
  ShadcnEmptyHeader: EmptyHeader,
  ShadcnEmptyMedia: EmptyMedia,
  ShadcnEmptyTitle: EmptyTitle,
  ShadcnButton: Button,
  FolderOpenIcon,
};

const meta: Meta<typeof Empty> = {
  component: Empty,
  title: "Shadcn/Empty",

  render: (args) => ({
    components,
    setup() {
      return { args };
    },
    template: /* html */ `
      <ShadcnEmpty v-bind="args">
        <ShadcnEmptyHeader>
          <ShadcnEmptyMedia variant="icon">
            <FolderOpenIcon />
          </ShadcnEmptyMedia>

          <ShadcnEmptyTitle>No collections</ShadcnEmptyTitle>

          <ShadcnEmptyDescription>
            Collections will show up here once they are published.
          </ShadcnEmptyDescription>
        </ShadcnEmptyHeader>

        <ShadcnEmptyContent>
          <ShadcnButton
            variant="outline"
            size="sm"
            >Browse products</ShadcnButton
          >
        </ShadcnEmptyContent>
      </ShadcnEmpty>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
