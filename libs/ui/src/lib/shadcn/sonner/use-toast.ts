import { type ExternalToast, toast } from "vue-sonner";

// Each method takes vue-sonner options; `position` overrides the Toaster default (bottom-center).
export function useToast() {
  return {
    success: (message: string, options?: ExternalToast) =>
      toast.success(message, options),
    error: (message: string, options?: ExternalToast) =>
      toast.error(message, options),
    warning: (message: string, options?: ExternalToast) =>
      toast.warning(message, options),
    info: (message: string, options?: ExternalToast) =>
      toast.info(message, options),
    loading: (message: string, options?: ExternalToast) =>
      toast.loading(message, options),
    dismiss: (id?: string | number) => toast.dismiss(id),
  };
}
