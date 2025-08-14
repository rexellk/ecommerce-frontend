import { useState } from "react";
import { useCart } from "@/providers/cart";
import { sdk } from "@/services/sdk-client";
import { Input, InputField } from "../ui/input";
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
import { View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getNextStep } from "@/utils/checkoutSteps"; // Get from Utils file
import { Alert } from "react-native";

export function CheckoutAddressStep() {
  const { cart, setCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address1, setAddress1] = useState("");
  const [company, setCompany] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [province, setProvince] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const router = useRouter();
  const params = useLocalSearchParams();
  const currentStep = (params.step as string) ?? "email";

  const updateAddress = () => {
    if (!cart) return;

    // Ensure fields are filled
    const requiredFields = [
      firstName,
      lastName,
      address1,
      postalCode,
      city,
      countryCode || cart.region?.countries?.[0].iso_2,
      province,
      phoneNumber,
    ];

    const allFilled = requiredFields.every(
      (field) => field && field.trim() !== ""
    );

    if (!allFilled) {
      Alert.alert("Missing Info", "Please fill in all required fields.");
      return;
    }

    setLoading(true);

    const address = {
      first_name: firstName,
      last_name: lastName,
      address_1: address1,
      company,
      postal_code: postalCode,
      city,
      country_code: countryCode || cart.region?.countries?.[0].iso_2,
      province,
      phone: phoneNumber,
    };

    sdk.store.cart
      .update(cart.id, {
        shipping_address: address,
        billing_address: address,
      })
      .then(({ cart: updatedCart }) => {
        setCart(updatedCart);
        Alert.alert("Success", "Address information successfully saved")
      })
      .finally(() => setLoading(false));
  };
  const handleNext = () => {
    const nextStep = getNextStep(currentStep as any);
    if (nextStep) {
      router.push(`/checkout?step=${nextStep}`);
    }
  };

  if (!cart) {
    return <Text>Loading...</Text>;
  }

  return (
    <View style={{ flex: 1, justifyContent: "center"}}>
      <VStack space="md" style={{ padding: 16 }}>
        <Input>
          <InputField
            placeholder="First Name"
            value={firstName}
            onChangeText={setFirstName}
          />
        </Input>
        <Input>
          <InputField
            placeholder="Last Name"
            value={lastName}
            onChangeText={setLastName}
          />
        </Input>
        <Input>
          <InputField
            placeholder="Address Line"
            value={address1}
            onChangeText={setAddress1}
          />
        </Input>
        <Input>
          <InputField
            placeholder="Company"
            value={company}
            onChangeText={setCompany}
          />
        </Input>
        <Input>
          <InputField
            placeholder="Postal Code"
            value={postalCode}
            onChangeText={setPostalCode}
          />
        </Input>
        <Input>
          <InputField placeholder="City" value={city} onChangeText={setCity} />
        </Input>

        <Select selectedValue={countryCode} onValueChange={setCountryCode}>
          <SelectTrigger>
            <SelectInput placeholder="Select Country" />
          </SelectTrigger>
          <SelectPortal>
            <SelectBackdrop />
            <SelectContent>
              {cart.region?.countries?.map((country) => (
                <SelectItem
                  key={country.iso_2} // Unique Identifier
                  label={country.display_name ?? ""}
                  value={country.iso_2 ?? ""}
                />
              ))}
            </SelectContent>
          </SelectPortal>
        </Select>

        <Input>
          <InputField
            placeholder="Province"
            value={province}
            onChangeText={setProvince}
          />
        </Input>
        <Input>
          <InputField
            placeholder="Phone Number"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />
        </Input>

        <Button
          isDisabled={!cart || loading}
          onPress={updateAddress}
          variant="solid"
          action="primary"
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
