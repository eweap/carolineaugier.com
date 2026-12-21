import { type MaybeRefOrGetter, computed, toValue } from "vue";
import { queryOptions } from "@tanstack/vue-query";
import { print } from "graphql";

import { Operations } from "@carolineaugier/api-types";
import { queryKeyFactory } from "@carolineaugier/api-util";

import { GetPageByHandleDocument } from "../api";
import { client } from "../client";

const pagesQueryKey = queryKeyFactory("pages");

export const pagesQueries = {
  getPageByHandle: (handle: MaybeRefOrGetter<string>) =>
    queryOptions({
      queryKey: computed(() => pagesQueryKey.details(toValue(handle))),
      queryFn: async () => {
        const { data } = await client.request<Operations.GetPageByHandleQuery>(
          print(GetPageByHandleDocument),
          {
            variables: { handle: toValue(handle) },
          },
        );

        return data?.page;
      },
    }),
};
