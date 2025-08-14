import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { sdk } from "@/services/sdk-client";
import { Text, View } from "react-native";
import { HttpTypes } from "@medusajs/types";
import { Button, ButtonText } from "@/components/ui/button";

function ProductModal() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState<HttpTypes.StoreProduct | null>(null);

  useEffect(() => {
    if (typeof id === "string") {
      sdk.store.product.retrieve(id).then(({ product }) => {
        setProduct(product);
      });
    }
  }, [id]);

  if (!product) return <Text>Loading...</Text>;

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontWeight: "bold", fontSize: 18 }}>{product.title}</Text>
      {product.variants && product.variants.length > 0 ? (
        product.variants.map((variant) => (
          <Text key={variant.id}>
            Variant: {variant.title}
            </Text>
        ))
      ) : (
        <Text>No variants</Text>
      )}
      <Text>Description: {product.description}</Text>
      <Button className="m-4" onPress={() => router.push("/products")}>
        <ButtonText>Back</ButtonText>
      </Button>
    </View>
  );
}

export default ProductModal;
