import { type MaybeRefOrGetter, computed, toValue } from "vue";
import { queryOptions } from "@tanstack/vue-query";
import { print } from "graphql";

import { Operations } from "@carolineaugier/api-types";
import { queryKeyFactory } from "@carolineaugier/api-util";

import {
  GetCollectionByHandleDocument,
  GetCollectionsListDocument,
} from "../api";
import { client } from "../client";

const collectionsQueryKey = queryKeyFactory("COLLECTIONS");

export const collectionsQueries = {
  getCollectionsList: () =>
    queryOptions({
      queryKey: collectionsQueryKey.list(),
      queryFn: async () => {
        const { data } =
          await client.request<Operations.GetCollectionsListQuery>(
            print(GetCollectionsListDocument),
          );

        // The Storefront API cannot filter collections by metafield
        return (
          data?.collections?.edges
            .map((edge) => edge.node)
            .filter((collection) => collection.showcase?.value === "true") ?? []
        );
      },
    }),

  getCollectionDetails: (handle: MaybeRefOrGetter<string>) =>
    queryOptions({
      queryKey: computed(() => collectionsQueryKey.details(toValue(handle))),
      queryFn: async () => {
        const { data } =
          await client.request<Operations.GetCollectionByHandleQuery>(
            print(GetCollectionByHandleDocument),
            {
              variables: { handle: toValue(handle) },
            },
          );

        return data?.collection;
      },
    }),
};
