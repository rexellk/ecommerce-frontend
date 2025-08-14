import { useCallback, useEffect, useState } from "react";
import { useCart } from "@/providers/cart";
import { HttpTypes } from "@medusajs/types";
import { sdk } from "@/services/sdk-client";
import {
  Select,
  SelectTrigger,
  SelectInput,
  SelectPortal,
  SelectBackdrop,
  SelectContent,
  SelectItem,
} from "../ui/select";
import { VStack } from "../ui/vstack";
import { Button, ButtonText } from "../ui/button";
import { Text } from "../ui/text";
import { Spinner } from "../ui/spinner";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getNextStep } from "@/utils/checkoutSteps"; // Get from Utils file
import { View } from "react-native";
import { Alert } from "react-native";

// NOTE: Shipping methods must be manually added at admin dashboard
export function CheckoutShippingStep() {
  const { cart, setCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [shippingOptions, setShippingOptions] = useState<
    HttpTypes.StoreCartShippingOption[]
  >([]);
  const [calculatedPrices, setCalculatedPrices] = useState<
    Record<string, number>
  >({});
  const [selectedShippingOption, setSelectedShippingOption] = useState<
    string | undefined
  >();
  const router = useRouter();
  const params = useLocalSearchParams();
  const currentStep = (params.step as string) ?? "email";

  useEffect(() => {
    if (!cart) return;

    sdk.store.fulfillment
      .listCartOptions({ cart_id: cart.id })
      .then(({ shipping_options }) => {
        setShippingOptions(shipping_options);
      });
  }, [cart]);

  useEffect(() => {
    if (!cart || !shippingOptions.length) return;

    const promises = shippingOptions
      .filter((opt) => opt.price_type === "calculated")
      .map((opt) =>
        sdk.store.fulfillment.calculate(opt.id, {
          cart_id: cart.id,
          data: {},
        })
      );

    if (promises.length) {
      Promise.allSettled(promises).then((results) => {
        const priceMap: Record<string, number> = {};
        results.forEach((r) => {
          if (r.status === "fulfilled") {
            const id = r.value.shipping_option.id;
            const amount = r.value.shipping_option.amount;
            priceMap[id] = amount;
          }
        });
        setCalculatedPrices(priceMap);
      });
    }
  }, [shippingOptions, cart]);

  const handleShippingSubmit = () => {
    if (!cart || !selectedShippingOption) return;

    setLoading(true);
    sdk.store.cart
      .addShippingMethod(cart.id, {
        option_id: selectedShippingOption,
        data: {},
      })
      .then(({ cart: updatedCart }) => {
        setCart(updatedCart);
        Alert.alert("Success", "Shipping method sucessfully added");
      })
      .finally(() => setLoading(false));
  };

  const formatPrice = (amount: number): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: cart?.currency_code || "usd",
    }).format(amount);
  };

  const getShippingOptionPrice = useCallback(
    (opt: HttpTypes.StoreCartShippingOption) => {
      if (opt.price_type === "flat") return formatPrice(opt.amount);
      if (calculatedPrices[opt.id])
        return formatPrice(calculatedPrices[opt.id]);
      return undefined;
    },
    [calculatedPrices]
  );

  if (!cart || loading) {
    return (
      <VStack
        space="md"
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 16, // or use a spacing scale if you have one
        }}
      >
        <Spinner size="large" />
        <Text>Loading shipping options...</Text>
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
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <VStack
        space="md"
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: 16, // or use a spacing scale if you have one
        }}
      >
        <Select
          selectedValue={selectedShippingOption}
          onValueChange={(value) => setSelectedShippingOption(value)}
        >
          <SelectTrigger>
            <SelectInput placeholder="Select shipping method" />
          </SelectTrigger>
          <SelectPortal>
            <SelectBackdrop />
            <SelectContent>
              {shippingOptions.length == 0 ? (
                <SelectItem
                  label="No shipping options available, use an address with a supported shipping area"
                  value="none"
                  isDisabled
                />
              ) : (
                shippingOptions.map((opt) => {
                  const price = getShippingOptionPrice(opt);
                  return (
                    <SelectItem
                      key={opt.id}
                      label={`${opt.name} - ${price ?? "..."}`}
                      value={opt.id}
                      isDisabled={price === undefined}
                    />
                  );
                })
              )}
            </SelectContent>
          </SelectPortal>
        </Select>
        <Button
          isDisabled={!selectedShippingOption || loading}
          onPress={handleShippingSubmit}
        >
          <ButtonText>{loading ? "Saving..." : "Save"}</ButtonText>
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
          onPress={handleNext}
        >
          <ButtonText>Next</ButtonText>
        </Button>
      </VStack>
    </View>
  );
}
