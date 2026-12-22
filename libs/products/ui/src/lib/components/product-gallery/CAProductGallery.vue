<script setup lang="ts">
import { computed, ref, watch } from "vue";

import type { Operations } from "@carolineaugier/api-types";
import { getProductImageTransitionStyle } from "@carolineaugier/products-util";
import {
  CACarousel,
  CACarouselContent,
  CACarouselItem,
  CACarouselNext,
  CACarouselPrevious,
  CAImage,
} from "@carolineaugier/ui";

type GalleryProduct = NonNullable<
  Operations.GetProductByHandleQuery["product"]
>;
type GalleryImage = GalleryProduct["featuredImage"];

const props = defineProps<{
  product: GalleryProduct;
  variantImage?: GalleryImage | null;
}>();

// Image displayed in full size, defaults to the variant image then the featured image
const selectedImage = ref<GalleryImage>();

// Shared photos only: images that belong to a variant are excluded, the selected variant's one is added first
const galleryImages = computed(() => {
  const images = props.product.images.edges.map((edge) => edge.node);
  const variantUrls = new Set(
    props.product.variants.edges.flatMap(({ node }) =>
      node.image ? [node.image.url] : [],
    ),
  );
  const sharedImages = images.filter((image) => !variantUrls.has(image.url));
  const gallery = props.variantImage
    ? [props.variantImage, ...sharedImages]
    : sharedImages;

  return gallery.length > 0 ? gallery : images;
});

const displayedImage = computed(
  () =>
    selectedImage.value ?? props.variantImage ?? props.product.featuredImage,
);

watch(
  () => [props.product.id, props.variantImage?.url],
  () => {
    selectedImage.value = undefined;
  },
);
</script>

<template>
  <div class="select-none space-y-4">
    <!-- Fixed ratio so the thumbnails don't move when the image changes -->
    <CAImage
      class="aspect-3/4"
      :style="getProductImageTransitionStyle(product.handle)"
      :src="displayedImage?.url"
      :alt-text="displayedImage?.altText ?? product.title"
      :animate="false"
      :fade-in="false"
      loading="eager"
    />

    <!-- Horizontal padding keeps the prev/next buttons beside the thumbnails -->
    <CACarousel
      v-if="galleryImages.length > 1"
      :opts="{ align: 'start' }"
      class="px-12"
    >
      <CACarouselContent>
        <CACarouselItem
          v-for="(image, index) in galleryImages"
          :key="image.url"
          class="basis-1/3 sm:basis-1/4"
        >
          <button
            type="button"
            class="block aspect-square w-full cursor-pointer overflow-hidden border-2 transition-opacity"
            :class="
              image.url === displayedImage?.url
                ? 'border-primary opacity-100'
                : 'border-transparent opacity-50 hover:opacity-100'
            "
            :aria-label="`Afficher l'image ${index + 1}`"
            @click="selectedImage = image"
          >
            <CAImage
              class="size-full"
              :src="image.url"
              :alt-text="image.altText ?? product.title"
            />
          </button>
        </CACarouselItem>
      </CACarouselContent>

      <CACarouselPrevious variant="ghost" />

      <CACarouselNext variant="ghost" />
    </CACarousel>
  </div>
</template>
