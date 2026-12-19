import { computed } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import UserIcon from "~icons/material-symbols/person-outline";
import SendIcon from "~icons/material-symbols/send-outline";

import type { ButtonVariants } from "../shadcn/button";
import CAButton from "./CAButton.vue";

// iconStart / iconEnd are exposed as booleans in the controls
interface StoryArgs {
  variant?: ButtonVariants["variant"];
  size?: ButtonVariants["size"];
  isLoading?: boolean;
  iconStart?: boolean;
  iconEnd?: boolean;
}

function toButtonProps({ iconStart, iconEnd, ...args }: StoryArgs) {
  return {
    ...args,
    iconStart: iconStart ? SendIcon : undefined,
    iconEnd: iconEnd ? SendIcon : undefined,
  };
}

const meta = {
  component: CAButton as unknown as Meta<StoryArgs>["component"],
  title: "CAButton",
  argTypes: {
    isLoading: { control: "boolean" },
    iconStart: { control: "boolean" },
    iconEnd: { control: "boolean" },
    variant: { table: { disable: true } },
    size: { table: { disable: true } },
  },
  args: {
    isLoading: false,
    iconStart: false,
    iconEnd: false,
  },
  render: (args) => ({
    components: { CAButton },
    setup() {
      return {
        args: computed(() => toButtonProps(args)),
        UserIcon,
        variants: ["default", "outline", "ghost"],
        sizes: ["sm", "default", "lg"],
        iconSizes: ["icon-sm", "icon", "icon-lg"],
        states: [
          { label: "normal", attrs: {} },
          { label: "disabled", attrs: { disabled: true } },
        ],
      };
    },
    template: /* html */ `
      <div class="flex items-start gap-8">
        <!-- variant: default, outline, ghost -->
        <div
          v-for="variant in variants"
          :key="variant"
          class="flex flex-col items-start gap-6"
        >
          <!-- state: normal, disabled -->
          <div
            v-for="state in states"
            :key="state.label"
            class="flex flex-col items-start gap-4"
          >
            <span class="text-xs text-neutral-500">{{ state.label }}</span>
            <!-- sizes: sm, default, lg -->
            <CAButton
              v-for="size in sizes"
              :key="size"
              v-bind="{ ...args, ...state.attrs }"
              :size="size"
              :variant="variant"
              >{{ variant }} {{ size }}</CAButton
            >
            <!-- icon-only sizes: icon-sm, icon, icon-lg -->
            <div class="flex items-center gap-4">
              <CAButton
                v-for="size in iconSizes"
                :key="size"
                v-bind="{ ...args, ...state.attrs }"
                :size="size"
                :variant="variant"
                :icon-start="UserIcon"
              />
            </div>
          </div>
        </div>
      </div>
    `,
  }),
} satisfies Meta<StoryArgs>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithIcons = {
  args: {
    iconStart: true,
    iconEnd: false,
  },
} satisfies Story;
