import type { Meta, StoryObj } from "@storybook/vue3-vite";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from ".";

const meta: Meta<typeof NavigationMenu> = {
  component: NavigationMenu,
  title: "Shadcn/NavigationMenu",
  render: () => ({
    components: {
      NavigationMenu,
      NavigationMenuContent,
      NavigationMenuItem,
      NavigationMenuLink,
      NavigationMenuList,
      NavigationMenuTrigger,
    },
    template: /* html */ `
      <NavigationMenu :viewport="false">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink as-child>
              <a href="#">Accueil</a>
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Boutique</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul class="grid w-48 gap-1">
                <li>
                  <NavigationMenuLink as-child
                    ><a href="#">Bols</a></NavigationMenuLink
                  >
                </li>
                <li>
                  <NavigationMenuLink as-child
                    ><a href="#">Tasses</a></NavigationMenuLink
                  >
                </li>
                <li>
                  <NavigationMenuLink as-child
                    ><a href="#">Vases</a></NavigationMenuLink
                  >
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink as-child>
              <a href="#">Contact</a>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
