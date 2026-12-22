import { mount } from "@vue/test-utils";
import FolderOpenIcon from "~icons/material-symbols/folder-open-outline";

import CAEmptyCard from "./CAEmptyCard.vue";

describe("CAEmptyCard", () => {
  it("renders the icon and the title", () => {
    const wrapper = mount(CAEmptyCard, {
      props: { icon: FolderOpenIcon, title: "No collections" },
    });

    expect(wrapper.find("svg").exists()).toBe(true);
    expect(wrapper.text()).toContain("No collections");
  });

  it("renders the default slot as description", () => {
    const wrapper = mount(CAEmptyCard, {
      props: { icon: FolderOpenIcon, title: "No collections" },
      slots: { default: "Collections will show up once published." },
    });

    expect(wrapper.text()).toContain(
      "Collections will show up once published.",
    );
  });

  it("renders no description without default slot", () => {
    const wrapper = mount(CAEmptyCard, {
      props: { icon: FolderOpenIcon, title: "No collections" },
    });

    expect(wrapper.find('[data-slot="empty-description"]').exists()).toBe(
      false,
    );
  });
});
