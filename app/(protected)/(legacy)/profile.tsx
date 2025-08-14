import { useState } from "react";
import { useCustomer } from "@/providers/customer";
import { sdk } from "@/services/sdk-client";
import { VStack } from "@/components/ui/vstack";
import { Input, InputField } from "@/components/ui/input";
import { Button, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { View } from "@/components/Themed";
import { useRouter } from "expo-router";

export default function EditProfile() {
  const { customer, setCustomer } = useCustomer();
  const [firstName, setFirstName] = useState(customer?.first_name || "");
  const [lastName, setLastName] = useState(customer?.last_name || "");
  const [company, setCompany] = useState(customer?.company_name || "");
  const [phone, setPhone] = useState(customer?.phone || "");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleEdit = () => {
    if (!customer) return;

    setLoading(true);

    sdk.store.customer
      .update({
        first_name: firstName,
        last_name: lastName,
        company_name: company,
        phone,
      })
      .then(({ customer: updatedCustomer }) => {
        setCustomer(updatedCustomer);
      })
      .finally(() => setLoading(false));
  };

  return (
    <View className="flex-1 justify-center">
      <VStack space="md" style={{ padding: 16 }}>
        <Text size="lg" bold>
          Edit Profile
        </Text>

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
            placeholder="Company"
            value={company}
            onChangeText={setCompany}
          />
        </Input>

        <Input>
          <InputField
            placeholder="Phone Number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </Input>

        <Button isDisabled={loading} onPress={handleEdit}>
          <ButtonText>{loading ? "Saving..." : "Edit"}</ButtonText>
        </Button>

        <Button onPress={() => router.push("/functionality-test")}>
          <ButtonText>Back</ButtonText>
        </Button>
      </VStack>
      <VStack></VStack>
    </View>
  );
}
