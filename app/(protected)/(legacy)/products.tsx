import React, { useEffect, useState } from "react";
import { View } from "@/components/Themed";
import { Button, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useRouter } from "expo-router";
import { sdk } from "@/services/sdk-client";
import { HttpTypes } from "@medusajs/types";
import { VStack } from "@/components/ui/vstack";
import { Textarea, TextareaInput } from "@/components/ui/textarea";
import { useCart } from "@/providers/cart"; // Global cart state
import { Alert } from "react-native";
import { useRegion } from "@/providers/region";
import { useLocalSearchParams } from "expo-router";
import {
  ensureCart,
  addBundleToCart,
  addToCart,
  removeCartItem,
} from "@/lib/data/cart";
import {
  listProducts,
  getBundleProduct,
} from "@/lib/data/products";
import { BundleProduct } from "@/types/products";
import {
  fetchWishlist,
  createWishlist,
  addToWishlist,
  removeFromWishlist,
  isInWishlist,
} from "@/lib/data/wishlist";
import BundleActions from "@/components/bundle-actions"; // Adjust the path if needed
import { Wishlist } from "@/types/wishlist";

function ProductsCatalog() {
  const params = useLocalSearchParams(); // Returns an object with all route params
  const { region } = useRegion();

  const router = useRouter();
  const [products, setProducts] = useState<HttpTypes.StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const { cart, setCart } = useCart();
  const [cartDisp, setCartDisp] = useState<string[]>([]);
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [pricedProduct, setPricedProduct] = useState<
    (HttpTypes.StoreProduct & { bundle?: Omit<BundleProduct, "items"> }) | null
  >(null);
  const [bundleProduct, setBundleProduct] = useState<any>(null);

  // Fetch product based on params
  useEffect(() => {
    async function fetchProduct() {
      if (params.handle) {
        // Fetch a single product by handle
        const result = await listProducts({
          countryCode: Array.isArray(params.countryCode)
            ? params.countryCode[0]
            : params.countryCode,
          queryParams: {
            handle: params.handle,
            fields: "*bundle",
          },
        });
        const product = result.response.products[0];
        setPricedProduct(product);
        setProducts([]); // Clear product list if only showing one
      } else {
        // Fetch all products
        const result = await listProducts({
          countryCode: Array.isArray(params.countryCode)
            ? params.countryCode[0]
            : params.countryCode,
          queryParams: {
            fields: "*bundle",
          },
        });
        setProducts(result.response.products);
        setPricedProduct(null); // Not showing a single product
      }
    }
    fetchProduct();
  }, [params.countryCode, params.handle]);

  useEffect(() => {
    async function fetchBundle() {
      if (pricedProduct?.bundle && region?.currency_code && region?.id) {
        const bundle = await getBundleProduct(pricedProduct.bundle.id, {
          currency_code: region.currency_code,
          region_id: region.id,
        });
        setBundleProduct(bundle);
      } else {
        console.warn("No bundle product to fetch or region/currency missing.");
        setBundleProduct(null);
      }
    }
    fetchBundle();
  }, [pricedProduct, region?.currency_code, region?.id]);

  useEffect(() => {
    async function syncWishlist() {
      try {
        const wl = await fetchWishlist();
        setWishlist(wl);
      } catch (err: any) {
        // If 404 or not found, leave as null
        setWishlist(null);
      }
    }
    syncWishlist();
  }, []);

  // List products on initial mount
  useEffect(() => {
    if (!loading) return;
    listProducts({}).then(({ response }) => {
      setProducts(response.products);
      setLoading(false);
    });
  }, [loading]);

  // Sync cartDisp UI on cart load mount
  useEffect(() => {
    if (cart?.items) {
      setCartDisp(
        cart.items
          .map((item) =>
            item.product_title && item.quantity
              ? `${item.product_title} x${item.quantity}`
              : item.product_title
          )
          .filter(Boolean) as string[]
      );
    }
  }, [cart?.items]);

  const toggleCartItem = (productTitle: string) => {
    setCartDisp((prevCart) =>
      prevCart.includes(productTitle)
        ? prevCart.filter((title) => title !== productTitle)
        : [...prevCart, productTitle]
    );
  };

  const handleAddToWishlist = async (variantId: string) => {
    if (!variantId) return;
    if (!wishlist) {
      try {
        const newWishlist = await createWishlist();
        setWishlist(newWishlist);
        // Optionally: add again now that wishlist exists
      } catch (error: any) {
        if (error?.message?.includes("already has a wishlist")) {
          // If creation failed because it already exists, re-fetch and update state
          const wl = await fetchWishlist();
          setWishlist(wl);
          Alert.alert("Info", "You already have a wishlist.");
        } else {
          Alert.alert("Error", "Failed to create wishlist");
        }
      }
      return;
    }
    const updated = await addToWishlist(variantId);
    if (updated) setWishlist(updated);
    else Alert.alert("Error", "Failed to add to wishlist");
  };

  const handleRemoveFromWishlist = async (wishlistItemId: string) => {
    if (!wishlistItemId) return;
    const updated = await removeFromWishlist(wishlistItemId);
    if (updated) setWishlist(updated);
    else Alert.alert("Error", "Failed to remove from wishlist");
  };

  const handleAddEntireBundle = async (bundleId: any) => {
    if (typeof bundleId !== "string") {
      console.error(
        "handleAddEntireBundle expects bundleId as string but got:",
        bundleId
      );
      Alert.alert("Internal Error", "Invalid bundle ID.");
      return;
    }
    const bundle = await getBundleProduct(bundleId, {
      currency_code: region?.currency_code,
      region_id: region?.id,
    });
    if (
      !bundle?.bundle_product?.items ||
      bundle.bundle_product.items.length === 0
    ) {
      Alert.alert("Error", "No items found in bundle.");
      return;
    }

    setLoading(true);
    try {
      // fetch bundle!
      for (const bundleItem of bundle.bundle_product.items) {
        // For each product in the bundle, add its *first* variant
        const firstVariantId = bundleItem.product?.variants?.[0]?.id;
        if (firstVariantId) {
          await addToCart(
            firstVariantId,
            cart,
            setCart,
            setLoading,
            bundleItem.quantity
          );
        }
      }
      Alert.alert("Success", "Bundle products added to cart!");
    } catch (error) {
      console.error("Error adding bundle to cart:", error);
      Alert.alert("Error", "Failed to add bundle to cart.\n" + String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <VStack>
        <Button
          className="mb-4 bg-green-500"
          size="md"
          variant="solid"
          action="primary"
          onPress={() => router.push("/functionality-test")}
        >
          <ButtonText>Back</ButtonText>
        </Button>

        {pricedProduct?.bundle && bundleProduct && (
          <View
            style={{
              backgroundColor: "#ffe5e5",
              borderRadius: 16,
              borderWidth: 2,
              borderColor: "#ff4d4f",
              padding: 16,
              marginBottom: 24,
              width: "100%",
            }}
          >
            <Text
              style={{
                color: "#d32f2f",
                fontWeight: "bold",
                fontSize: 16,
                marginBottom: 4,
              }}
            >
              Bundle Offer
            </Text>
            <BundleActions bundle={bundleProduct} />
          </View>
        )}

        {/* REGULAR PRODUCT LIST */}

        {loading ? (
          <Textarea size="md" isReadOnly isDisabled className="w-full">
            <TextareaInput value="Loading..." />
          </Textarea>
        ) : products.length === 0 ? (
          <Textarea size="md" isReadOnly isDisabled className="w-full">
            <TextareaInput value="No Products Found." />
          </Textarea>
        ) : (
          <View style={{ gap: 12 }}>
            {products.map((p) => {
              const inCart =
                cartDisp.includes(p.title) ||
                cart?.items?.some((item) => item.product_id === p.id);
              const variantId = p.variants?.[0]?.id;
              const prod = p as HttpTypes.StoreProduct & { bundle?: any }; // Quick and safe for display logic

              return (
                <View
                  key={p.id}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text className="pr-4">Name: {p.title} </Text>

                  <Button
                    onPress={() =>
                      router.push({
                        pathname: "/products/[id]",
                        params: {
                          id: p.id,
                        },
                      })
                    }
                  >
                    <ButtonText>Info</ButtonText>
                  </Button>
                  <Button
                    className={inCart ? "bg-red-500" : ""}
                    onPress={async () => {
                      const variantId = p.variants?.[0]?.id;
                      if (prod.bundle) {
                        await handleAddEntireBundle(prod.bundle.id);
                        setCartDisp([
                          ...cartDisp,
                          ...prod.bundle.items.map(
                            (item: any) => item.product.title
                          ),
                        ]);
                        return;
                      }
                      if (!variantId) {
                        console.warn("Product has no valid variant ID.");
                        return;
                      }
                      if (inCart) {
                        // Find the line item in the cart that matches this variant
                        const cartItem = cart?.items?.find(
                          (item) => item.variant_id === variantId
                        );
                        if (cartItem) {
                          removeCartItem(
                            cartItem.id,
                            cart,
                            setCart,
                            setLoading
                          );
                        } else {
                          console.warn(
                            "No matching cart item found for removal."
                          );
                        }
                      } else {
                        addToCart(variantId, cart, setCart, setLoading);
                      }

                      // Change Visual UI for non-bundle products
                      toggleCartItem(p.title);
                    }}
                  >
                    <ButtonText>
                      {inCart
                        ? "Remove"
                        : prod.bundle
                        ? "Add Bundle"
                        : "Add Cart"}
                    </ButtonText>
                  </Button>
                  <Button
                    disabled={!variantId}
                    className={
                      variantId && isInWishlist(wishlist, variantId)
                        ? "bg-red-400"
                        : ""
                    }
                    onPress={() => {
                      // Undefined Check
                      const variantId = p.variants?.[0]?.id;
                      if (!variantId) {
                        console.warn("Product has no valid variant ID.");
                        return;
                      }
                      if (isInWishlist(wishlist, variantId)) {
                        const itemToRemove = wishlist?.items.find(
                          (item) => item.product_variant.id === variantId
                        );
                        if (!itemToRemove) {
                          Alert.alert(
                            "Info",
                            "This product is not in your wishlist."
                          );
                          return;
                        }
                        handleRemoveFromWishlist(itemToRemove.id);
                      } else {
                        handleAddToWishlist(variantId);
                      }
                    }}
                  >
                    <ButtonText>
                      {variantId && isInWishlist(wishlist, variantId)
                        ? "Un-Wishlist"
                        : "Wishlist"}
                    </ButtonText>
                  </Button>
                </View>
              );
            })}
          </View>
        )}
      </VStack>

      <VStack className="pt-4">
        <Text className="text-typography-500">Cart</Text>
        <Textarea size="md" isReadOnly isDisabled className="w-96">
          <TextareaInput value={cartDisp.join("\n")} className="text-black" />
        </Textarea>
        <Button
          className="m-4"
          size="md"
          variant="outline"
          action="secondary"
          onPress={() => {
            console.log("Cart Items:", cart?.items ?? []);
            console.log("Cart Items Length:", cart?.items?.length ?? 0);
          }}
        >
          <ButtonText>Log Cart Items</ButtonText>
        </Button>
        <Button
          className="m-4"
          size="md"
          variant="outline"
          action="secondary"
          onPress={() => {
            if (!wishlist) {
              // State: No wishlist exists
              Alert.alert("Info", "Wishlist doesn't exist.");
              return;
            }
            if (wishlist.items.length === 0) {
              // State: Wishlist exists, but is empty
              Alert.alert("Info", "Your wishlist is empty.");
              return;
            }
            // State: Wishlist exists and has items
            const titles = wishlist.items
              .map((item) => item.product_variant?.title)
              .filter(Boolean)
              .join("\n");
            Alert.alert("Wishlist Items", titles || "No item titles found.");
          }}
        >
          <ButtonText>Log Wishlist Items</ButtonText>
        </Button>
        <Button
          className="m-4"
          size="md"
          variant="solid"
          action="primary"
          onPress={() => router.push("/checkout")}
        >
          <ButtonText>Checkout</ButtonText>
        </Button>
      </VStack>
    </View>
  );
}

export default ProductsCatalog;
