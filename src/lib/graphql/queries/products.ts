/** Product query module — cart uses VARIANT_ID_BY_HANDLE; other queries remain placeholders. */

export const VARIANT_ID_BY_HANDLE = /* GraphQL */ `
  query VariantIdByHandle($handle: String!) {
    product(handle: $handle) {
      handle
      variants(first: 5) {
        nodes {
          id
          title
          availableForSale
        }
      }
    }
  }
`;

export const PRODUCT_BY_HANDLE = /* GraphQL */ `
  # query ProductByHandle($handle: String!) {
  #   product(handle: $handle) { ...ProductDetailFields }
  # }
`;

export const PRODUCTS_BY_HANDLES = /* GraphQL */ `
  # query ProductsByHandles($query: String!) {
  #   products(first: 20, query: $query) { nodes { ...ProductCardFields } }
  # }
`;

export const PRODUCT_RECOMMENDATIONS = /* GraphQL */ `
  # query ProductRecommendations($productId: ID!) {
  #   productRecommendations(productId: $productId) { ...ProductCardFields }
  # }
`;
