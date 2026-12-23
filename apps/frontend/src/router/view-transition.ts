import { nextTick } from "vue";
import type { RouteLocationNormalized, Router } from "vue-router";

import { SHOPIFY_ROUTES } from "@carolineaugier/common";
import { getProductImageTransitionName } from "@carolineaugier/products";

import "./view-transition.css";

const IMAGE_WAIT_TIMEOUT_MS = 1500;

function isProductPage(route: RouteLocationNormalized) {
  return (
    route.name === SHOPIFY_ROUTES.ProductDetails.name ||
    route.name === SHOPIFY_ROUTES.CollectionProductDetails.name
  );
}

// Rendering is paused while a view transition waits for the DOM update: only timers and load events progress.
async function waitForImage(name: string) {
  const start = performance.now();

  while (performance.now() - start < IMAGE_WAIT_TIMEOUT_MS) {
    const target = document.querySelector(`[style*="${name}"]`);

    // No morph target (page still showing a skeleton): don't keep the screen frozen.
    if (!target) {
      return;
    }

    const img = target.querySelector("img");

    if (img?.complete && !img.classList.contains("opacity-0")) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 30));
  }
}

// Morphs the product thumbnail into the product page image, and back.
//
// The transition is started from a guard, before the navigation ends. `RouterLink view-transition`
// starts it after `router.push()`: with cached data the DOM can change before the browser captures
// the old state, which leaves nothing to morph from. Using a guard also covers the browser back button.
export function setupProductViewTransition(router: Router) {
  let onNavigationEnd: (() => void) | undefined;

  router.afterEach(() => {
    onNavigationEnd?.();
    onNavigationEnd = undefined;
  });

  router.beforeResolve((to, from) => {
    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      isProductPage(to) === isProductPage(from)
    ) {
      return true;
    }

    const productRoute = isProductPage(to) ? to : from;
    const name = getProductImageTransitionName(
      String(productRoute.params.handle),
    );

    return new Promise<boolean>((resolve) => {
      const transition = document.startViewTransition(async () => {
        const navigationEnd = new Promise<void>((done) => {
          onNavigationEnd = done;
        });

        resolve(true);
        await navigationEnd;
        await nextTick();
        await waitForImage(name);
      });

      // A skipped transition rejects these promises, which is expected
      transition.ready.catch(() => undefined);
      transition.finished.catch(() => undefined);

      // The browser doesn't hit-test the page during a transition, so a click would be lost.
      // Ending the transition on pointerdown makes the page clickable again, and the click is
      // replayed on the link under the pointer once the button is released.
      function replayClick(event: PointerEvent) {
        document
          .elementFromPoint(event.clientX, event.clientY)
          ?.closest("a")
          ?.click();
      }

      function skip() {
        transition.skipTransition();
        document.addEventListener("pointerup", replayClick, { once: true });
      }

      document.addEventListener("pointerdown", skip, { once: true });
      void transition.finished.finally(() =>
        document.removeEventListener("pointerdown", skip),
      );
    });
  });
}
