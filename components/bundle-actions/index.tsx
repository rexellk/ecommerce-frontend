import { addBundleToCart } from "@/lib/data/cart";
import { HttpTypes } from "@medusajs/types";
import { Button, ButtonText } from "@/components/ui/button";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { isEqual } from "lodash";
import type { BundleProduct } from "@/types/products";
import { useCart } from "@/providers/cart";

type BundleActionsProps = {
  bundle: BundleProduct;
};

// Utility: convert variant options array to keymap
const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt: any) => {
    acc[varopt.option_id] = varopt.value;
    return acc;
  }, {});
};

export default function BundleActions({ bundle }: BundleActionsProps) {
  const [productOptions, setProductOptions] = useState<
    Record<string, Record<string, string>>
  >({});
  const [isAdding, setIsAdding] = useState(false);
  const params = useLocalSearchParams();
  const countryCode = Array.isArray(params.countryCode)
    ? params.countryCode[0]
    : params.countryCode;

  // Preselect variants for each product if only 1 variant exists
  useEffect(() => {
    const initialOptions: Record<string, Record<string, string>> = {};
    bundle.items.forEach((item) => {
      if (item.product.variants?.length === 1) {
        const variantOptions = optionsAsKeymap(item.product.variants[0].options);
        initialOptions[item.product.id] = variantOptions ?? {};
      } else {
        initialOptions[item.product.id] = {};
      }
    });
    setProductOptions(initialOptions);
  }, [bundle.items]);

  // Find selected variant for each item, based on options chosen
  const selectedVariants = useMemo(() => {
    return bundle.items.map((item) => {
      if (!item.product.variants || item.product.variants.length === 0)
        return undefined;
      return item.product.variants.find((v) => {
        const variantOptions = optionsAsKeymap(v.options);
        return isEqual(variantOptions, productOptions[item.product.id]);
      });
    });
  }, [bundle.items, productOptions]);

  // Are all variants selected?
  const allVariantsSelected = useMemo(() => {
    return selectedVariants.every((v) => v !== undefined);
  }, [selectedVariants]);

  // Update option value for a specific product
  const setOptionValue = (productId: string, optionId: string, value: string) => {
    setProductOptions((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        [optionId]: value,
      },
    }));
  };

  // Handle "Add Bundle to Cart"
  // Add these imports at the top if not already present:
  // import { useCart } from "@/lib/context/cart-context";
  const { cart, setCart } = useCart ? useCart() : { cart: undefined, setCart: () => {} };

  const handleAddToCart = async () => {
    if (!allVariantsSelected) return;
    setIsAdding(true);
    try {
      await addBundleToCart({
        bundleId: bundle.id,
        quantity: 1,
        countryCode,
        items: bundle.items.map((item, index) => ({
          item_id: item.id,
          variant_id: selectedVariants[index]?.id ?? "",
        })),
        cart,
        setCart,
        setLoading: setIsAdding,
      });
      // Optionally: show a toast or success message
    } finally {
      setIsAdding(false);
    }
  };

  // --- UI Render ---
  return (
    <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 16 }}>
      <Text style={{ fontWeight: "bold", fontSize: 20, marginBottom: 8 }}>
        {bundle.title || "Bundle"}
      </Text>

      {/* Render bundle items and options */}
      {bundle.items.map((item, idx) => (
        <View key={item.id} style={{ marginBottom: 14 }}>
          <Text style={{ fontSize: 16, fontWeight: "600" }}>
            {item.product.title}
          </Text>
          {/* Show variant options if there are options */}
          {item.product.options?.map((option) => (
            <View key={option.id} style={{ marginVertical: 2 }}>
              <Text style={{ fontSize: 14 }}>{option.title}</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {option.values?.map((value) => (
                  <Button
                    key={value.id}
                    size="sm"
                    variant={
                      productOptions[item.product.id]?.[option.id] === value.value
                        ? "solid"
                        : "outline"
                    }
                    style={{
                      marginRight: 6,
                      marginBottom: 4,
                      minWidth: 64,
                    }}
                    onPress={() =>
                      setOptionValue(item.product.id, option.id, value.value)
                    }
                  >
                    <ButtonText>{value.value}</ButtonText>
                  </Button>
                ))}
              </View>
            </View>
          ))}
        </View>
      ))}

      {/* Add to cart button */}
      <Button
        size="md"
        variant="solid"
        action="primary"
        disabled={!allVariantsSelected || isAdding}
        onPress={handleAddToCart}
        style={{ marginTop: 8 }}
      >
        <ButtonText>
          {isAdding ? "Adding Bundle..." : "Add Bundle to Cart"}
        </ButtonText>
      </Button>
      {!allVariantsSelected && (
        <Text style={{ marginTop: 8, color: "#e23" }}>
          Please select options for all products
        </Text>
      )}
      {isAdding && <ActivityIndicator style={{ marginTop: 12 }} />}
    </View>
  );
}
