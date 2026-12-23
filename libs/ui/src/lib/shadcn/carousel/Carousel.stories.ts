import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from ".";

const components = {
  ShadcnCarousel: Carousel,
  ShadcnCarouselContent: CarouselContent,
  ShadcnCarouselItem: CarouselItem,
  ShadcnCarouselNext: CarouselNext,
  ShadcnCarouselPrevious: CarouselPrevious,
};

const meta: Meta<typeof Carousel> = {
  component: Carousel,
  title: "Shadcn/Carousel",
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: /* html */ `
      <div class="w-full max-w-xs px-12">
        <ShadcnCarousel v-bind="args">
          <ShadcnCarouselContent>
            <ShadcnCarouselItem
              v-for="n in 5"
              :key="n"
            >
              <div
                class="flex aspect-square items-center justify-center border-2 bg-neutral-100 text-4xl font-semibold"
              >
                {{ n }}
              </div>
            </ShadcnCarouselItem>
          </ShadcnCarouselContent>
          <ShadcnCarouselPrevious />
          <ShadcnCarouselNext />
        </ShadcnCarousel>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<typeof Carousel>;

export const Default: Story = {};

export const Vertical: Story = {
  args: {
    orientation: "vertical",
    opts: { align: "start" },
  },
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: /* html */ `
      <div class="w-full max-w-xs py-12">
        <ShadcnCarousel v-bind="args">
          <ShadcnCarouselContent class="-mt-4 h-64">
            <ShadcnCarouselItem
              v-for="n in 5"
              :key="n"
              class="pt-4 basis-1/2"
            >
              <div
                class="flex h-full items-center justify-center border-2 bg-neutral-100 text-4xl font-semibold"
              >
                {{ n }}
              </div>
            </ShadcnCarouselItem>
          </ShadcnCarouselContent>
          <ShadcnCarouselPrevious />
          <ShadcnCarouselNext />
        </ShadcnCarousel>
      </div>
    `,
  }),
};

export const MultipleItems: Story = {
  args: { opts: { align: "start" } },
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: /* html */ `
      <div class="w-[32rem] px-12">
        <ShadcnCarousel v-bind="args">
          <ShadcnCarouselContent>
            <ShadcnCarouselItem
              v-for="n in 8"
              :key="n"
              class="basis-1/3"
            >
              <div
                class="flex aspect-square items-center justify-center border-2 bg-neutral-100 text-2xl font-semibold"
              >
                {{ n }}
              </div>
            </ShadcnCarouselItem>
          </ShadcnCarouselContent>
          <ShadcnCarouselPrevious />
          <ShadcnCarouselNext />
        </ShadcnCarousel>
      </div>
    `,
  }),
};
