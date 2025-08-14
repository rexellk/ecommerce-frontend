// components/checkout/CheckoutRouter.tsx
import { useRouter, useLocalSearchParams } from "expo-router";
import { useCart } from "@/providers/cart";
import { useEffect } from "react";
import { CheckoutEmailStep as Email } from "@/components/checkout/Email";
import { CheckoutAddressStep as Address } from "@/components/checkout/Address";
import { CheckoutShippingStep as Shipping } from "@/components/checkout/Shipping";
import { CheckoutPaymentStep as Payment } from "@/components/checkout/payment/Payment";
import { CheckoutCompleteCart as CompleteCart } from "@/components/checkout/CompleteCart";
import { Alert } from "react-native";

type ActiveTab = "email" | "address" | "shipping" | "payment" | "complete";

function CheckoutRouter() {
  const { cart } = useCart();
  const params = useLocalSearchParams();
  const router = useRouter();
  const currentStep = params.step as ActiveTab;
  const activeTab: ActiveTab = currentStep || "email";

  useEffect(() => {
    if (!cart) return;

    if (!cart.items || cart.items.length === 0) {
      router.replace("/products");
      Alert.alert("Notice: ","Cart is Empty, please add items to proceed to checkout")
      return;
    }

    const validSteps: ActiveTab[] = ["email", "address", "shipping", "payment", "complete"];
    if (!validSteps.includes(activeTab)) {
      router.replace("/checkout?step=email");
    }
  }, [cart, activeTab]);

  return (
    <>
      {activeTab === "email" && <Email />}
      {activeTab === "address" && <Address />}
      {activeTab === "shipping" && <Shipping />}
      {activeTab === "payment" && <Payment />}
      {activeTab === "complete" && <CompleteCart />}
    </>
  );
}

export default CheckoutRouter