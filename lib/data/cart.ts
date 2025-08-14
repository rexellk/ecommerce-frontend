import { sdk } from "@/services/sdk-client";
import { getAuthHeaders, getCacheTag, revalidateTag } from "@/lib/data/cookies";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";

export const getRegionId = async () => {
  let regionId = await AsyncStorage.getItem("region_id");
  if (!regionId) {
    // Fetch regions from Medusa and set the first one as default
    const { regions } = await sdk.store.region.list();
    regionId = regions[0]?.id;
    if (regionId) {
      await AsyncStorage.setItem("region_id", regionId);
    }
  }
  return regionId;
};

export const ensureCart = async (regionId: string, cart: any, setCart: (c: any) => void) => {
  if (!cart) {
    const { cart: newCart } = await sdk.store.cart.create({ region_id: regionId });
    setCart(newCart);
    return newCart;
  }
  return cart;
};

export const addToCart = async (variantId: string, cart: any, setCart: (c: any) => void, setLoading: (l: boolean) => void, quantity = 1) => {
  const regionId = await getRegionId();
  const ensuredCart = await ensureCart(regionId, cart, setCart);

  if (!ensuredCart || !variantId) {
    Alert.alert("Error", "Cart not found or variant ID is missing.");
    setLoading(true);
    return;
  }
  try {
    const { cart: updatedCart } = await sdk.store.cart.createLineItem(ensuredCart.id, {
      variant_id: variantId,
      quantity: quantity,
    });
    setCart(updatedCart);
  } catch (error) {
    console.error("Failed to add item to cart:", error);
  } finally {
    setLoading(false);
  }
};

// REMOVE ALL QUANTITIY OF ITEM FROM CART
export const removeCartItem = async (cartItemId: string, cart: any, setCart: (c: any) => void, setLoading: (l: boolean) => void) => {
  const regionId = await getRegionId();
  const ensuredCart = await ensureCart(regionId, cart, setCart);
  try {
    const { deleted, parent: updatedCart } = await sdk.store.cart.deleteLineItem(ensuredCart.id, cartItemId);
    setCart(updatedCart);
  } catch (error) {
    console.error("Failed to remove item to cart:", error);
  } finally {
    setLoading(false);
  }
};

// cart.ts (service file) [CUSTOM]
/**
 * Add a bundle to the user's cart.
 * 
 * @param bundleId - The bundle's ID
 * @param quantity - Number of bundles to add
 * @param countryCode - Used as regionId, pass actual regionId
 * @param items - Array of items in the bundle
 * @param cart - Cart object from context/state
 * @param setCart - Cart setter from context/state
 * @param setLoading - Optional loading state setter
 */
export async function addBundleToCart({
  bundleId,
  quantity,
  countryCode, // Actually regionId
  items,
  cart,
  setCart,
  setLoading,
}: {
  bundleId: string;
  quantity: number;
  countryCode: string;
  items: { item_id: string; variant_id: string }[];
  cart: any;
  setCart: (c: any) => void;
  setLoading?: (l: boolean) => void;
}) {
  if (!bundleId) throw new Error("Missing bundle ID when adding to cart");
  setLoading?.(true);

  // Ensure cart is available (you can pass regionId as countryCode)
  let ensuredCart = cart;
  if (!ensuredCart) {
    const { cart: newCart } = await sdk.store.cart.create({ region_id: countryCode });
    setCart(newCart);
    ensuredCart = newCart;
  }

  try {
    const headers = { ...(await getAuthHeaders()) };
    await sdk.client.fetch(`/store/carts/${ensuredCart.id}/line-item-bundles`, {
      method: "POST",
      body: { bundle_id: bundleId, quantity, items },
      headers,
    });
    // Optional: re-fetch cart and update state
    const { cart: updatedCart } = await sdk.store.cart.retrieve(ensuredCart.id);
    setCart(updatedCart);

    // Revalidate any relevant cache tags for stale data invalidation
    const cartCacheTag = await getCacheTag("carts");
    revalidateTag(cartCacheTag);
    const fulfillmentCacheTag = await getCacheTag("fulfillment");
    revalidateTag(fulfillmentCacheTag);
  } catch (error) {
    console.error("Error adding bundle to cart:", error);
    throw error;
  } finally {
    setLoading?.(false);
  }
}
