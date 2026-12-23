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
      ShadcnNavigationMenu: NavigationMenu,
      ShadcnNavigationMenuContent: NavigationMenuContent,
      ShadcnNavigationMenuItem: NavigationMenuItem,
      ShadcnNavigationMenuLink: NavigationMenuLink,
      ShadcnNavigationMenuList: NavigationMenuList,
      ShadcnNavigationMenuTrigger: NavigationMenuTrigger,
    },
    template: /* html */ `
      <ShadcnNavigationMenu :viewport="false">
        <ShadcnNavigationMenuList>
          <ShadcnNavigationMenuItem>
            <ShadcnNavigationMenuLink as-child>
              <a href="#">Accueil</a>
            </ShadcnNavigationMenuLink>
          </ShadcnNavigationMenuItem>
          <ShadcnNavigationMenuItem>
            <ShadcnNavigationMenuTrigger>Boutique</ShadcnNavigationMenuTrigger>
            <ShadcnNavigationMenuContent>
              <ul class="grid w-48 gap-1">
                <li>
                  <ShadcnNavigationMenuLink as-child
                    ><a href="#">Bols</a></ShadcnNavigationMenuLink
                  >
                </li>
                <li>
                  <ShadcnNavigationMenuLink as-child
                    ><a href="#">Tasses</a></ShadcnNavigationMenuLink
                  >
                </li>
                <li>
                  <ShadcnNavigationMenuLink as-child
                    ><a href="#">Vases</a></ShadcnNavigationMenuLink
                  >
                </li>
              </ul>
            </ShadcnNavigationMenuContent>
          </ShadcnNavigationMenuItem>
          <ShadcnNavigationMenuItem>
            <ShadcnNavigationMenuLink as-child>
              <a href="#">Contact</a>
            </ShadcnNavigationMenuLink>
          </ShadcnNavigationMenuItem>
        </ShadcnNavigationMenuList>
      </ShadcnNavigationMenu>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
