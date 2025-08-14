import { sdk } from "@/services/sdk-client"
import { HttpTypes } from "@medusajs/types";
import { getAuthHeaders, getCacheTag, revalidateTag } from "@/lib/data/cookies";
import { BundleProduct } from "@/types/products";

export const listProducts = async ({
  pageParam = 1,
  queryParams,
  countryCode,
  regionId,
}: {
  pageParam?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
  countryCode?: string
  regionId?: string
}): Promise<{
  response: { products: (HttpTypes.StoreProduct & { bundle?: Omit<BundleProduct, "items"> })[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
}> => {
  // Example pagination logic
  const limit = queryParams?.limit || 20;
  const offset = ((pageParam - 1) * limit);

  const { products, count } = await sdk.client.fetch<{
    products: (HttpTypes.StoreProduct & { bundle?: Omit<BundleProduct, "items"> })[];
    count: number;
  }>(
    `/store/products`,
    {
      query: {
        ...queryParams,
        limit,
        offset,
        fields: "*bundle",
      },
    }
  );

  return {
    response: { products, count },
    nextPage: count > offset + limit ? pageParam + 1 : null,
    queryParams,
  };
};

export const getBundleProduct = async (id: string, {
  currency_code,
  region_id,
}: {
  currency_code?: string
  region_id?: string
}) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.client.fetch<{
    bundle_product: BundleProduct
  }>(`/store/bundle-products/${id}`, {
    method: "GET",
    headers,
    query: {
      currency_code,
      region_id,
      expand: "items,items.product,items.product.variants",
    },
  })
}

