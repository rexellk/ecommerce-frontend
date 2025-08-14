import { useCallback, useEffect, useState } from "react";
import { useCart } from "@/providers/cart";
import { HttpTypes } from "@medusajs/types";
import { sdk } from "@/services/sdk-client";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getNextStep } from "@/utils/checkoutSteps";
import {
  Select,
  SelectTrigger,
  SelectInput,
  SelectPortal,
  SelectBackdrop,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { VStack } from "@/components/ui/vstack";
import { Button, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Spinner } from "@/components/ui/spinner";
import { View } from "react-native";
import { Alert } from "react-native";

// NOTE: Stripe Integration is not implemented in this snippet (Commented Out)

export function CheckoutPaymentStep() {
  const { cart, setCart } = useCart();
  const [paymentProviders, setPaymentProviders] = useState<
    HttpTypes.StorePaymentProvider[]
  >([]);
  const [selectedPaymentProvider, setSelectedPaymentProvider] = useState<
    string | undefined
  >();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useLocalSearchParams();
  const currentStep = (params.step as string) ?? "email";

  useEffect(() => {
    if (!cart) return;

    sdk.store.payment
      .listPaymentProviders({ region_id: cart.region_id || "" })
      .then(({ payment_providers }) => {
        setPaymentProviders(payment_providers);
        setSelectedPaymentProvider(
          cart.payment_collection?.payment_sessions?.[0]?.provider_id
        );
      });
  }, [cart]);

  const handleSelectProvider = async () => {
  if (!cart || !selectedPaymentProvider) return;

  setLoading(true);

  try {
    await sdk.store.payment.initiatePaymentSession(cart, {
      provider_id: selectedPaymentProvider,
    });

    const { cart: updatedCart } = await sdk.store.cart.retrieve(cart.id);
    setCart(updatedCart);
  } catch (err) {
    console.error("Failed to initiate payment session", err);
    Alert.alert("Error", "Failed to start payment session");
  }

  setLoading(false);
};

  const getPaymentUi = useCallback(() => {
    const activeSession = cart?.payment_collection?.payment_sessions?.[0];
    if (!activeSession) return null;

    switch (true) {
      // case activeSession.provider_id.startsWith("pp_stripe_"): {
      //   const clientSecret =
      //     cart?.payment_collection?.payment_sessions?.[0]?.data?.client_secret as string;

      //   if (!clientSecret) return <Text>Missing payment info</Text>;

      //   console.log("Client Secret BEFORE", clientSecret)  // should be sk_test_... string
      //   return <StripePayment clientSecret={clientSecret} />;

      // }

      case activeSession.provider_id.startsWith("pp_system_default"):
        return (
          <Text>You chose manual payment! No additional actions required.</Text>
        );

      default:
        return (
          <Text>
            You chose {activeSession.provider_id}, which is in development.
          </Text>
        );
    }
  }, [cart]);

  if (loading && !cart) {
    return (
      <VStack space="md" style={{ alignItems: "center", padding: 16 }}>
        <Spinner />
        <Text>Loading payment options...</Text>
      </VStack>
    );
  }
  const handleNext = () => {
    const nextStep = getNextStep(currentStep as any);
    if (nextStep) {
      router.push(`/checkout?step=${nextStep}`);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center"}}>
      <VStack space="md" style={{ padding: 16 }}>
        <Select
          selectedValue={selectedPaymentProvider}
          onValueChange={(value) => setSelectedPaymentProvider(value)}
        >
          <SelectTrigger>
            <SelectInput placeholder="Select a payment method" />
          </SelectTrigger>
          <SelectPortal>
            <SelectBackdrop />
            <SelectContent>
              {paymentProviders.map((provider) => (
                <SelectItem
                  key={provider.id}
                  label={provider.id}
                  value={provider.id}
                />
              ))}
            </SelectContent>
          </SelectPortal>
        </Select>

        <Button
          isDisabled={loading || !selectedPaymentProvider}
          onPress={handleSelectProvider}
        >
          <ButtonText>{loading ? "Processing..." : "Submit"}</ButtonText>
        </Button>
        {getPaymentUi()}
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
          onPress={handleNext}
        >
          <ButtonText>Next</ButtonText>
        </Button>
      </VStack>
    </View>
  );
}
