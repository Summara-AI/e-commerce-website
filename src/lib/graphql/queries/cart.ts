import { CART_FIELDS } from "../fragments/cart";

/** Storefront Cart query — requests each line's merchandise image. */
export const CART_QUERY = /* GraphQL */ `
  ${CART_FIELDS}

  query Cart($cartId: ID!) {
    cart(id: $cartId) {
      ...CartFields
    }
  }
`;
