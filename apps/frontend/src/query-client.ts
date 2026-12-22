import { MutationCache, QueryCache, QueryClient } from "@tanstack/vue-query";

import { getDisplayErrorMessage } from "@carolineaugier/common";
import { useToast } from "@carolineaugier/ui";

const toast = useToast();

// Calls that already show their own error set `meta: { errorToast: false }`: the error is still logged.
function notifyError(
  error: unknown,
  meta: Record<string, unknown> | undefined,
  id?: string,
) {
  console.error(error);

  if (meta?.errorToast === false) {
    return;
  }

  toast.error(getDisplayErrorMessage(error), { id });
}

export const queryClientConfig = {
  queryCache: new QueryCache({
    onError: (error, query) => notifyError(error, query.meta, query.queryHash),
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) =>
      notifyError(error, mutation.meta),
  }),
};

export const queryClient = new QueryClient(queryClientConfig);
