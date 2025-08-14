import { sdk } from "@/services/sdk-client";
import { Wishlist, WishlistItem } from "@/types/wishlist";

// Fetch wishlist for the current user
export async function fetchWishlist(): Promise<Wishlist | null> {
  try {
    const { wishlist } = (await sdk.client.fetch(
      "/store/customers/me/wishlists"
    )) as { wishlist: Wishlist };
    return wishlist;
  } catch {
    return null;
  }
}

// Create wishlist for current user (if not exists)
export async function createWishlist(): Promise<Wishlist | null> {
  try {
    const { wishlist } = (await sdk.client.fetch(
      "/store/customers/me/wishlists",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }
    )) as { wishlist: Wishlist };
    return wishlist;
  } catch {
    return null;
  }
}

// Add variant to wishlist, refetch and return updated wishlist
export async function addToWishlist(variantId: string): Promise<Wishlist | null> {
  if (!variantId) return null;
  try {
    await sdk.client.fetch("/store/customers/me/wishlists/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: { variant_id: variantId },
    });
    // Refetch wishlist after mutation
    return await fetchWishlist();
  } catch {
    return null;
  }
}

// Remove item from wishlist, refetch and return updated wishlist
export async function removeFromWishlist(itemId: string): Promise<Wishlist | null> {
  if (!itemId) return null;
  try {
    await sdk.client.fetch(
      `/store/customers/me/wishlists/items/${itemId}`,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      }
    );
    // Refetch wishlist after mutation
    return await fetchWishlist();
  } catch {
    return null;
  }
}

// Utility: check if variantId is in wishlist
export function isInWishlist(wishlist: Wishlist | null, variantId?: string): boolean {
  if (!wishlist || !variantId) return false;
  return wishlist.items.some(item => item.product_variant?.id === variantId);
}
