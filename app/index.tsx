import React from "react";
import { Button, ButtonText } from "@/components/ui/button";
import { View } from "@/components/Themed";
import { Image } from "@/components/ui/image";
import { useRouter } from "expo-router";
import { HStack } from "@/components/ui/hstack";
import MobileBottomTabs from "@/screens/feed/MobileBottomTabs";
import {
  Plus,
  Home as HomeIcon,
  MessageCircle,
  User,
  SlidersHorizontal,
} from "lucide-react-native";

export default function Home() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState("Home");

  const bottomTabs = [
    {
      icon: HomeIcon,
      label: "Home",
    },
    {
      icon: SlidersHorizontal,
      label: "Filter",
    },
    {
      icon: Plus,
      label: "Listing",
    },
    {
      icon: MessageCircle,
      label: "Inbox",
      disabled: true,
    },
    {
      icon: User,
      label: "Profile",
    },
  ];

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 80,
        }}
      >
        <View>
          <Image
            size="xl"
            source={require("@/assets/images/Philo_Homes_Logo.png")}
            alt="image"
            resizeMode="contain"
          />
        </View>
        <View className="pt-10">
          <HStack space="md" reversed={false}>
            <Button
              className="mb-4"
              size="md"
              variant="solid"
              action="primary"
              onPress={() => router.push("/sign-in")} // No param Arrow function
            >
              <ButtonText>Sign In</ButtonText>
            </Button>
            <Button
              className="mb-4"
              size="md"
              variant="solid"
              action="primary"
              onPress={() => router.push("/sign-up")}
            >
              <ButtonText>Sign Up</ButtonText>
            </Button>
          </HStack>
        </View>
        <View>
          <HStack space="md" reversed={false}>
            <Button
              className="mb-4 bg-red-500"
              size="md"
              variant="solid"
              action="primary"
              onPress={() => router.push("/functionality-test")} // No param Arrow function
            >
              <ButtonText>Dashboard</ButtonText>
            </Button>
            <Button
              className="mb-4 bg-green-500"
              size="md"
              variant="solid"
              action="primary"
              onPress={() => router.push("/checkout?step=payment")}
            >
              <ButtonText>Continue to Pay</ButtonText>
            </Button>
            {/* <Button
              className="mb-4 bg-yellow-500"
              size="md"
              variant="solid"
              action="primary"
              onPress={() => router.push("/(protected)/functionality-test")}
            >
              <ButtonText>Dashboard</ButtonText>
            </Button> */}
          </HStack>
        </View>
      </View>
      {/* <MobileBottomTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        bottomTabs={bottomTabs}
      /> */}
    </View>
  );
}
