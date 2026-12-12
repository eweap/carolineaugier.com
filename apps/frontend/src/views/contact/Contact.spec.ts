import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Contact from "./Contact.vue";

const sendMail = vi.fn();

vi.mock("@tanstack/vue-query", async () => {
  const { ref } = await import("vue");

  return {
    useQuery: () => ({
      data: ref({ title: "Contact", body: "", image: null }),
      isLoading: ref(false),
    }),
    useMutation: () => ({
      mutateAsync: sendMail,
      isPending: ref(false),
      isSuccess: ref(false),
      isError: ref(false),
    }),
  };
});

vi.mock("@carolineaugier/api", () => ({
  pagesQueries: { getPageByHandle: () => ({}) },
  useContact: () => ({
    mutateAsync: sendMail,
    isPending: { value: false },
    isSuccess: { value: false },
    isError: { value: false },
  }),
}));

async function fill(
  wrapper: ReturnType<typeof mount>,
  values: {
    name: string;
    email: string;
    body: string;
  },
) {
  const inputs = wrapper.findAll("input");
  await inputs[0].setValue(values.name);
  await inputs[2].setValue(values.email);
  await wrapper.find("textarea").setValue(values.body);
}

describe("Contact form", () => {
  beforeEach(() => {
    sendMail.mockReset();
    sendMail.mockResolvedValue(undefined);
  });

  it("sends the values typed by the user, including the phone", async () => {
    const wrapper = mount(Contact);

    await wrapper.findAll("input")[1].setValue("0600000000");
    await fill(wrapper, {
      name: "Jeanne",
      email: "jeanne@example.com",
      body: "Bonjour",
    });
    await wrapper.find("form").trigger("submit");

    await vi.waitFor(() =>
      expect(sendMail).toHaveBeenCalledWith({
        name: "Jeanne",
        email: "jeanne@example.com",
        phone: "0600000000",
        body: "Bonjour",
      }),
    );
  });

  it("does not send the message when the email is invalid", async () => {
    const wrapper = mount(Contact);

    await fill(wrapper, {
      name: "Jeanne",
      email: "pas-un-email",
      body: "Bonjour",
    });
    await wrapper.find("form").trigger("submit");

    await vi.waitFor(() =>
      expect(wrapper.text()).toContain("Adresse e-mail invalide"),
    );
    expect(sendMail).not.toHaveBeenCalled();
  });
});
