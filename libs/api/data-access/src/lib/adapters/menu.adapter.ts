import { Menu } from "@carolineaugier/api-types";

type MenuItem = Menu["items"][number];

function adaptUrl(url: string | null): string | null {
  if (!url) {
    return url;
  }

  try {
    return new URL(url).pathname;
  } catch (error) {
    console.error(`Fail to adapt menu item url ${url}`, error);
    return null;
  }
}

function adaptItem<T extends Pick<MenuItem, "url">>(item: T): T {
  return {
    ...item,
    url: adaptUrl(item.url),
  };
}

export function adaptMenu(menu: Menu): Menu {
  return {
    ...menu,
    items: menu.items.map((i) => ({
      ...adaptItem(i),
      items: i.items.map(adaptItem),
    })),
  };
}
