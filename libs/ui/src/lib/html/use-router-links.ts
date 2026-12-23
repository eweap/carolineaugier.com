import { getCurrentInstance } from "vue";
import type { Router } from "vue-router";

/**
 * Returns a click handler that routes internal links of injected HTML
 * (v-html) through the router instead of reloading the page.
 */
export function useRouterLinks() {
  // Optional lookup so it still works when no router is installed
  const router: Router | undefined =
    getCurrentInstance()?.appContext.config.globalProperties.$router;

  function onClick(event: MouseEvent) {
    if (
      !router ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const anchor = (event.target as HTMLElement).closest("a");
    if (!anchor || (anchor.target && anchor.target !== "_self")) {
      return;
    }

    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) {
      return;
    }

    event.preventDefault();
    router.push(url.pathname + url.search + url.hash);
  }

  return { onClick };
}
