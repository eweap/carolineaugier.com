import { useMutation } from "@tanstack/vue-query";

export type ContactFormData = {
  name: string;
  email: string;
  phone?: string;
  body: string;
};

// Form endpoint of a third-party service (e.g. Formspree) that accepts JSON with CORS.
export async function sendContactMessage(data: ContactFormData) {
  const endpoint = import.meta.env.SHOPIFY_CONTACT_ENDPOINT;

  if (!endpoint) {
    throw new Error("SHOPIFY_CONTACT_ENDPOINT is not configured");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      name: data.name,
      email: data.email,
      phone: data.phone ?? "",
      message: data.body,
    }),
  });

  if (!response.ok) {
    throw new Error(`Contact request failed with status ${response.status}`);
  }
}

export function useContact() {
  return useMutation({
    meta: { errorToast: false },
    mutationFn: sendContactMessage,
  });
}
