import React, { useEffect, useState } from "react";
import { FlatList } from "react-native";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/Themed";
import { VStack } from "@/components/ui/vstack";
import { Spinner } from "@/components/ui/spinner";
import { sdk } from "@/services/sdk-client";
import { View } from "@/components/Themed";
import { Button, ButtonText } from "@/components/ui/button";
import { useRouter } from "expo-router";
import { Wishlist } from "@/lib/data/wishlist";

// type WishlistItem = {
//   id: string;
//   product_variant: {
//     title: string;
//   };
// };

// type Wishlist = {
//   items: WishlistItem[];
// };

export default function WishlistScreen() {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    sdk.client
      .fetch("/store/customers/me/wishlists")
      .then((data) => {
        const { wishlist } = data as { wishlist: Wishlist };
        setWishlist(wishlist);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Spinner size="large" />
        <Text style={{ marginTop: 12 }}>Loading...</Text>
      </Box>
    );
  }

  if (!wishlist) {
    return (
      <View>
        <Box
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <Text>No wishlist found.</Text>
        </Box>
        <Button onPress={() => router.push("/(protected)/(legacy)/functionality-test")}>
          <ButtonText>Back</ButtonText>
        </Button>
      </View>
    );
  }

  return (
    <Box style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <VStack style={{ width: "90%", maxWidth: 400, alignItems: "center" }} space="lg">
        <Text style={{ fontSize: 22, fontWeight: "bold" }}>
          My Wishlist
        </Text>

        <Box style={{ width: "100%", minHeight: 160, borderRadius: 14 }}>
          <FlatList
            data={wishlist.items}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Box
                style={{
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderColor: "#ececec",
                }}
              >
                <Text style={{ fontSize: 16 }}>{item.product_variant.title}</Text>
              </Box>
            )}
            ListEmptyComponent={
              <Box style={{ paddingVertical: 16, alignItems: "center" }}>
                <Text style={{ fontSize: 15, color: "#888" }}>
                  No items in wishlist
                </Text>
              </Box>
            }
          />
        </Box>
        <Button onPress={() => router.push("/(protected)/(legacy)/functionality-test")}>
          <ButtonText>Back</ButtonText>
        </Button>
      </VStack>
    </Box>
  );
}
