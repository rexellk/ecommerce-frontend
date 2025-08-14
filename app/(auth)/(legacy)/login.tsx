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
import { loginCustomer } from "@/services/medusaAuth";
import { Alert } from "react-native";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const handleState = () => setShowPassword((show) => !show);
  const router = useRouter();

  const handleLogin = async () => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }
    try {
      const result = await loginCustomer(email, password);

      if (result.status === "redirect") {
        Alert.alert("Redirect", "Authentication requires additional steps");
        // You could use WebBrowser.openBrowserAsync(result.url) in Expo
        return;
      }

      if (result.status === "success" && result.customer) {
        Alert.alert("Login Success", `Welcome, ${result.customer.email}`);
        router.push('/functionality-test');
      } else {
        Alert.alert(
          "Login Failed",
          "Please check your credentials and try again"
        );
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
            <Heading className="text-typography-900">Sign In</Heading>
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
            <HStack>
              <Button className="ml-auto" 
              onPress={() => router.push('/register')}>
                <ButtonText className="text-typography-0">Sign Up</ButtonText>
              </Button>
              <Button className="ml-auto" 
              onPress={() => router.push('/')}>
                <ButtonText className="text-typography-0">Back</ButtonText>
              </Button>
              <Button className="ml-auto" 
              onPress={handleLogin}>
                <ButtonText className="text-typography-0">Save</ButtonText>
              </Button>
            </HStack>
          </VStack>
        </FormControl>
      </View>
    </View>
  );
}

export default Login;
