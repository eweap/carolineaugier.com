import type { Meta, StoryObj } from "@storybook/vue3-vite";

import NumberField from "./NumberField.vue";
import NumberFieldContent from "./NumberFieldContent.vue";
import NumberFieldDecrement from "./NumberFieldDecrement.vue";
import NumberFieldIncrement from "./NumberFieldIncrement.vue";
import NumberFieldInput from "./NumberFieldInput.vue";

const meta: Meta<typeof NumberField> = {
  component: NumberField,
  title: "Shadcn/NumberField",
  render: (args) => ({
    components: {
      ShadcnNumberField: NumberField,
      ShadcnNumberFieldContent: NumberFieldContent,
      ShadcnNumberFieldDecrement: NumberFieldDecrement,
      ShadcnNumberFieldIncrement: NumberFieldIncrement,
      ShadcnNumberFieldInput: NumberFieldInput,
    },
    setup() {
      return { args };
    },
    template: /* html */ `
      <div class="w-48">
        <ShadcnNumberField v-bind="args">
          <ShadcnNumberFieldContent>
            <ShadcnNumberFieldDecrement />
            <ShadcnNumberFieldInput />
            <ShadcnNumberFieldIncrement />
          </ShadcnNumberFieldContent>
        </ShadcnNumberField>
      </div>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultValue: 1,
    min: 1,
    max: 10,
  },
};

export const Disabled: Story = {
  args: {
    defaultValue: 1,
    min: 1,
    disabled: true,
  },
};
