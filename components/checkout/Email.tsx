import { useEffect, useState } from "react";
import { useCart } from "@/providers/cart";
import { sdk } from "@/services/sdk-client";
import { View, Text } from "react-native";
import { Button, ButtonText } from "../ui/button";
import { Input, InputField } from "../ui/input";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getNextStep } from "@/utils/checkoutSteps"; // Get from Utils file
import { Alert } from "react-native";
// import { useCustomer } from "@/providers/customer";

export function CheckoutEmailStep() {
  //   const { customer } = useCustomer();
  const { cart, setCart } = useCart();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useLocalSearchParams();
  const currentStep = (params.step as string) ?? "email";

  // Next button for checkout steps
  const handleNext = () => {
    const nextStep = getNextStep(currentStep as any);
    if (nextStep) {
      router.push(`/checkout?step=${nextStep}`);
    }
  };
  //   useEffect(() => {
  //     if (customer?.email) {
  //       setEmail(customer.email); // Auto-fill email if logged in
  //     }
  //   }, [customer]);

  useEffect(() => {
    if (cart && !cart.items?.length) {
      return;
      // CART WILL NEVER BE EMPTY AT ATP
    }
  }, [cart]);

  const updateCartEmail = () => {
    if (!cart || !email.length) {
      Alert.alert("Empty", "Please fill in the required fields");
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }

    setLoading(true);
    sdk.store.cart
      .update(cart.id, { email })
      .then(({ cart: updatedCart }) => {
        setCart(updatedCart);
        Alert.alert("Success", "Sucessfully set email");
      })
      .finally(() => setLoading(false));
  };

  return (
    <View style={{ padding: 16, flex: 1, justifyContent: "center" }}>
      {!cart && <Text>Loading...</Text>}

      <Input isDisabled={!cart} size="md" variant="outline">
        <InputField
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </Input>

      <Button
        className="m-4"
        disabled={!cart || !email || loading}
        onPress={updateCartEmail}
      >
        <ButtonText>Set Email</ButtonText>
      </Button>
      <Button
        className="m-4"
        size="md"
        variant="solid"
        action="primary"
        onPress={() => router.push("/products")}
      >
        <ButtonText>Back</ButtonText>
      </Button>
      <Button
        className="m-4"
        size="md"
        variant="solid"
        action="primary"
        onPress={handleNext}
      >
        <ButtonText>Next</ButtonText>
      </Button>
    </View>
  );
}
