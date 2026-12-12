import type { ComputedRef, InjectionKey, Ref } from "vue";
import { inject } from "vue";
import type { EmblaCarouselVueType } from "embla-carousel-vue";
import useEmblaCarousel from "embla-carousel-vue";

export type CarouselApi = NonNullable<EmblaCarouselVueType[1]["value"]>;
export type CarouselOptions = Parameters<typeof useEmblaCarousel>[0];
export type CarouselPlugins = Parameters<typeof useEmblaCarousel>[1];

export interface CarouselContext {
  carouselRef: Ref<HTMLElement | undefined>;
  carouselApi: Ref<CarouselApi | undefined>;
  canScrollPrev: Ref<boolean>;
  canScrollNext: Ref<boolean>;
  orientation: ComputedRef<"horizontal" | "vertical">;
  scrollPrev: () => void;
  scrollNext: () => void;
}

export const carouselContextKey: InjectionKey<CarouselContext> =
  Symbol("CAROUSEL_CONTEXT");

export function useCarousel() {
  const context = inject(carouselContextKey);

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }

  return context;
}
