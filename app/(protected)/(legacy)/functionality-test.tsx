import { View } from "@/components/Themed";
import { Button, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useRouter } from "expo-router";
import { Image } from "@/components/ui/image";

function FunctionalityPage() {
  const router = useRouter();

  return (
    <View className="flex-1 justify-center items-center">
      <Button
        className="mb-4"
        size="md"
        variant="solid"
        action="primary"
        onPress={() => router.push("/profile")}
      >
        <ButtonText>👤 Update Profile</ButtonText>
      </Button>
      <Button
        className="mb-4"
        size="md"
        variant="solid"
        action="primary"
        onPress={() => router.push("/quiz")}
      >
        <ButtonText>💡 Quiz</ButtonText>
      </Button>
      <Button
        className="mb-4"
        size="md"
        variant="solid"
        action="primary"
        onPress={() => router.push("/wishlist")}
      >
        <ButtonText> View Wishlist </ButtonText>
      </Button>
      <Button
        className="mb-4"
        size="md"
        variant="solid"
        action="primary"
        onPress={() => router.push("/contact-us")}
      >
        <ButtonText> Contact Us </ButtonText>
      </Button>
      <Button
        className="mb-4"
        size="md"
        variant="solid"
        action="primary"
        onPress={() => router.push("/products")}
      >
        <ButtonText>📦 Product Catalog & Checkout & Wishlist</ButtonText>
      </Button>
      {/* <Button
        className="mb-4"
        size="md"
        variant="solid"
        action="primary"
        onPress={() => router.push("/(auth)/create-password")}
      >
        <ButtonText>Create PW</ButtonText>
      </Button> */}
      <Button
        className="mb-4 bg-green-500"
        size="md"
        variant="solid"
        action="primary"
        onPress={() => router.push("/")}
      >
        <ButtonText>Insta-Logout</ButtonText>
      </Button>
    </View>
  );
}

export default FunctionalityPage;
