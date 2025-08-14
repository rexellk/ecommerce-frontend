import React, { useState } from "react";
import { FormControl } from "@/components/ui/form-control";
import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { Input, InputField, InputIcon, InputSlot } from "@/components/ui/input";
import { Button, ButtonText } from "@/components/ui/button";
import { EyeIcon, EyeOffIcon } from "@/components/ui/icon";
import { View } from "@/components/Themed";
import { Image } from "@/components/ui/image";
import { useRouter } from "expo-router";

// Firebase Auth
// import { FIREBASE_AUTH } from "@/services/firebase";
// import { signInWithEmailAndPassword } from "firebase/auth";

// Medusa Auth
import { registerCustomer } from "@/services/medusaAuth";
import { Alert } from "react-native";

function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const handleState = () => setShowPassword((show) => !show);
  const router = useRouter();

  const handleRegister = async () => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }
    try {
      const result = await registerCustomer(email, password, firstName, lastName);
      if(result?.status == "success") {
        Alert.alert("Registration Sucess", `Welcome, ${result.customer.email}`);
        router.push('/login');
      }
    } catch (error) {
      Alert.alert(
        "Login Error",
        "Unable to complete login due to a system issue. Please check your connection or try again later."
      );
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Image
        size="xl"
        source={require("@/assets/images/Philo_Homes_Logo.png")}
        alt="image"
        resizeMode="contain"
      />
      <View>
        <FormControl className="p-4 border rounded-lg border-outline-300">
          <VStack space="xl">
            <Heading className="text-typography-900">Sign Up</Heading>
            <VStack space="xs">
              <Text className="text-typography-500">Email</Text>
              <Input className="min-w-[250px]">
                <InputField
                  type="text"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                />
              </Input>
            </VStack>
            <VStack space="xs">
              <Text className="text-typography-500">Password</Text>
              <Input className="text-center">
                <InputField
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChangeText={setPassword}
                />
                <InputSlot className="pr-3" onPress={handleState}>
                  <InputIcon as={showPassword ? EyeIcon : EyeOffIcon} />
                </InputSlot>
              </Input>
            </VStack>
            <VStack space="xs">
              <Text className="text-typography-500">First Name</Text>
              <Input className="min-w-[250px]">
                <InputField
                  type="text"
                  value={firstName}
                  onChangeText={setFirstName}
                  autoCapitalize="none"
                />
              </Input>
            </VStack>
            <VStack space="xs">
              <Text className="text-typography-500">Last Name</Text>
              <Input className="min-w-[250px]">
                <InputField
                  type="text"
                  value={lastName}
                  onChangeText={setLastName}
                  autoCapitalize="none"
                />
              </Input>
            </VStack>
            <HStack>
              <Button
                className="ml-auto"
                onPress={() => router.push("/login")}>
                <ButtonText className="text-typography-0">Sign In</ButtonText>
              </Button>
              <Button className="ml-auto" 
              onPress={() => router.push("/")}>
                <ButtonText className="text-typography-0">Back</ButtonText>
              </Button>
              <Button className="ml-auto" 
              onPress={handleRegister}>
                <ButtonText className="text-typography-0">Save</ButtonText>
              </Button>
            </HStack>
          </VStack>
        </FormControl>
      </View>
    </View>
  );
}

export default Register;
