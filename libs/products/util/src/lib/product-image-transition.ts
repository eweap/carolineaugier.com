export function getProductImageTransitionName(handle: string) {
  return `product-image-${handle}`;
}

// Same name on the product thumbnail and on the product page image so the browser morphs one into the other.
// The class lets a single CSS rule style every product image transition.
export function getProductImageTransitionStyle(handle: string) {
  return {
    viewTransitionName: getProductImageTransitionName(handle),
    viewTransitionClass: "product-image",
  };
}
