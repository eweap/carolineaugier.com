import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";

interface UseQueryTabOptions {
  queryKey?: string;
}

export function useQueryTab<const T extends readonly [string, ...string[]]>(
  tabs: T,
  { queryKey = "tab" }: UseQueryTabOptions = {},
) {
  const route = useRoute();
  const router = useRouter();

  return computed<T[number]>({
    get: () => {
      const value = route.query[queryKey];

      return tabs.find((tab) => tab === value) ?? tabs[0];
    },
    set: (tab) => {
      router.replace({
        query: {
          ...route.query,
          [queryKey]: tab,
        },
      });
    },
  });
}
