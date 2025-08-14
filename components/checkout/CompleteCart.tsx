import { useState } from "react";
import { useCart } from "@/providers/cart";
import { sdk } from "@/services/sdk-client";
import { VStack } from "@/components/ui/vstack";
import { Button, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Alert } from "react-native";
import { View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getNextStep } from "@/utils/checkoutSteps";

export function CheckoutCompleteCart() {
  const { cart, refreshCart } = useCart();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useLocalSearchParams();
  const currentStep = (params.step as string) ?? "email";

  const handlePayment = async () => {
    if (!cart) return;

    setLoading(true);

    try {
      const data = await sdk.store.cart.complete(cart.id);

      if (data.type === "cart" && data.cart) {
        console.error(data.error);
        Alert.alert("Error", "Failed to complete order.");
      } else if (data.type === "order" && data.order) {
        Alert.alert("Success", "Order placed successfully.");
        refreshCart();
        // You can navigate to success screen here, e.g. router.push("/success")
      }
    } catch (error) {
      console.error("Payment error:", error);
      Alert.alert("Error", "Something went wrong during payment.");
    } finally {
      setLoading(false);
    }
  };
  const handleNext = () => {
    const nextStep = getNextStep(currentStep as any);
    if (nextStep) {
      router.push(`/checkout?step=${nextStep}`);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <VStack space="md" style={{ padding: 16 }}>
        <Button isDisabled={loading || !cart} onPress={handlePayment}>
          <ButtonText>{loading ? "Processing..." : "Place Order"}</ButtonText>
        </Button>
        <Button
          className="m-4"
          size="md"
          variant="solid"
          action="primary"
          onPress={() => router.back()}
        >
          <ButtonText>Back</ButtonText>
        </Button>
        <Button
          className="m-4"
          size="md"
          variant="solid"
          action="primary"
          onPress={() => router.push("/(protected)/functionality-test")}
        >
          <ButtonText>Back to Homescreen</ButtonText>
        </Button>
      </VStack>
    </View>
  );
}
