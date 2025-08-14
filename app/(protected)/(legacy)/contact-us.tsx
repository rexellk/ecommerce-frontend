import React, { useState } from "react";
import { View } from "react-native";
import { VStack } from "@/components/ui/vstack";
import { Button, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Textarea, TextareaInput } from "@/components/ui/textarea";
import { Input, InputField } from "@/components/ui/input";
import {
  RadioGroup,
  Radio,
  RadioIndicator,
  RadioLabel,
} from "@/components/ui/radio";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  CustomerServiceFormSubmit,
  CUSTOMER_SERVICE_CATEGORIES,
} from "@/types/customer-service";
import { submitContactUsForm } from "@/lib/data/customer-service";
import { Alert } from "react-native";
import { HStack } from "@/components/ui/hstack";

type ContactFormState = Omit<CustomerServiceFormSubmit, "category"> & {
  category: CUSTOMER_SERVICE_CATEGORIES | "";
};

const INQUIRY_CATEGORIES = [
  {
    label: "Product Question",
    value: CUSTOMER_SERVICE_CATEGORIES.PRODUCT_QUESTION,
  },
  { label: "Partnership", value: CUSTOMER_SERVICE_CATEGORIES.PARTNERSHIP },
  { label: "Support", value: CUSTOMER_SERVICE_CATEGORIES.SUPPORT },
  { label: "Order", value: CUSTOMER_SERVICE_CATEGORIES.ORDER },
];

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function ContactForm() {
  const { bottom } = useSafeAreaInsets();
  const [form, setForm] = useState<ContactFormState>({
    first_name: "",
    last_name: "",
    company: "",
    category: "",
    order_id: "",
    email: "",
    phone: "",
    details: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [spamChecked, setSpamChecked] = useState(false);
  const router = useRouter();

  const handleChange = (key: keyof ContactFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    if (
      !form.first_name ||
      !form.last_name ||
      !form.email ||
      !form.category ||
      !form.details ||
      (form.category === CUSTOMER_SERVICE_CATEGORIES.ORDER && !form.order_id)
    ) {
      setError("Please fill in all required fields.");
      return false;
    }
    if (!isValidEmail(form.email)) {
      setError("Please enter a valid email address.");
      return false;
    }
    if (!spamChecked) {
      setError("Please verify you are not a robot.");
      return false;
    }
    setError(null);
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);

    const body: CustomerServiceFormSubmit = {
      first_name: form.first_name,
      last_name: form.last_name,
      company: form.company || undefined,
      category: form.category as CUSTOMER_SERVICE_CATEGORIES,
      order_id:
        form.category === CUSTOMER_SERVICE_CATEGORIES.ORDER
          ? form.order_id
          : undefined,
      email: form.email,
      phone: form.phone || undefined,
      details: form.details,
    };

    try {
      await submitContactUsForm(body);
      // Alert.alert(
      //   "Form Submitted", "Your form is sucessfully sent! Please wait for a follow up in a few days."
      // );
      setTimeout(() => {
        setSubmitting(false);
        setConfirmed(true);
        setForm({
          first_name: "",
          last_name: "",
          company: "",
          category: "",
          order_id: "",
          email: "",
          phone: "",
          details: "",
        });
        setSpamChecked(false);
      }, 1500);
    } catch (error) {
      Alert.alert(
        "Submission Error",
        "There was a problem submitting your form. Please try again later."
      );
    }
  };

  if (confirmed) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
        }}
      >
        <Text className="text-xl font-bold mb-4">
          Thank you for contacting us!
        </Text>
        <Text className="text-center mb-4">
          Your inquiry has been submitted. Our team will reach out soon.
        </Text>
        <HStack>
          <Button
            onPress={() => setConfirmed(false)}
            className="w-40"
            variant="solid"
          >
            <ButtonText>Submit New</ButtonText>
          </Button>
          <Button
            onPress={() => router.push("/(protected)/functionality-test")}
            className="w-40 ml-4"
            variant="solid"
          >
            <ButtonText>Back</ButtonText>
          </Button>
        </HStack>
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        padding: 16,
        paddingBottom: bottom + 24,
      }}
    >
      <VStack space="md">
        <Text className="text-xl font-bold mb-2">Contact Us</Text>

        <Input>
          <InputField
            value={form.first_name}
            onChangeText={(val) => handleChange("first_name", val)}
            placeholder="First Name *"
            autoCapitalize="words"
            autoCorrect={false}
          />
        </Input>

        <Input>
          <InputField
            value={form.last_name}
            onChangeText={(val) => handleChange("last_name", val)}
            placeholder="Last Name *"
            autoCapitalize="words"
            autoCorrect={false}
          />
        </Input>

        <Input>
          <InputField
            value={form.company}
            onChangeText={(val) => handleChange("company", val)}
            placeholder="Company (optional)"
            autoCapitalize="words"
            autoCorrect={false}
          />
        </Input>

        <Input>
          <InputField
            value={form.phone}
            onChangeText={(val) => handleChange("phone", val)}
            placeholder="Phone Number"
            keyboardType="phone-pad"
            autoCorrect={false}
          />
        </Input>

        <Input>
          <InputField
            value={form.email}
            onChangeText={(val) => handleChange("email", val)}
            placeholder="Email Address *"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </Input>

        {/* Category selection as radio group */}
        <View style={{ marginBottom: 4 }}>
          <Text className="mb-2 font-medium">Inquiry Category *</Text>
          <RadioGroup
            value={form.category}
            onChange={(val: string) => handleChange("category", val)}
          >
            <VStack space="sm">
              {INQUIRY_CATEGORIES.map((cat) => (
                <Radio key={cat.value} value={cat.value} size="md">
                  <RadioIndicator />
                  <RadioLabel>{cat.label}</RadioLabel>
                </Radio>
              ))}
            </VStack>
          </RadioGroup>
        </View>

        {/* Conditionally show order_id input if "order" is selected */}
        {form.category === CUSTOMER_SERVICE_CATEGORIES.ORDER && (
          <Input>
            <InputField
              value={form.order_id}
              onChangeText={(val) => handleChange("order_id", val)}
              placeholder="Order ID *"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </Input>
        )}

        <Textarea size="md">
          <TextareaInput
            value={form.details}
            onChangeText={(val) => handleChange("details", val)}
            placeholder="How can we help you? *"
            style={{ minHeight: 80, textAlignVertical: "top" }}
            multiline
          />
        </Textarea>

        {/* Spam protection */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginVertical: 8,
          }}
        >
          <Button
            className={spamChecked ? "bg-green-400" : "bg-gray-200"}
            size="sm"
            onPress={() => setSpamChecked((v) => !v)}
          >
            <ButtonText>{spamChecked ? "✓" : ""}</ButtonText>
          </Button>
          <Text className="ml-2 text-typography-500">I'm not a robot *</Text>
        </View>

        {error && <Text className="text-red-500 mb-1">{error}</Text>}

        <Button
          variant="solid"
          className="mt-2"
          onPress={handleSubmit}
          isDisabled={submitting}
        >
          <ButtonText>{submitting ? "Submitting..." : "Submit"}</ButtonText>
        </Button>
        <Button
          variant="solid"
          className="mt-2"
          onPress={() => router.push("/(protected)/functionality-test")}
          isDisabled={submitting}
        >
          <ButtonText>{"Back"}</ButtonText>
        </Button>
      </VStack>
    </View>
  );
}
