import AsyncStorage from "@react-native-async-storage/async-storage";
import Medusa from "@medusajs/js-sdk";

const MEDUSA_BACKEND_URL = process.env.EXPO_PUBLIC_MEDUSA_BACKEND_URL;

// Publishable API key (safe to expose on client)
const PUBLISHABLE_API_KEY = process.env.EXPO_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

// Sets up a new instance of the login, with new baseURL, Debug and Publishable key
export const sdk = new Medusa({
  baseUrl: MEDUSA_BACKEND_URL ? MEDUSA_BACKEND_URL : "http://localhost:9000",
  debug: process.env.NODE_ENV === "development",
  publishableKey: PUBLISHABLE_API_KEY,
  auth: {
    type: "jwt",
    jwtTokenStorageMethod: "custom",
    // Utlize Async storage bcs React Native cannot store API tokens reliably
    storage: AsyncStorage,
  },
  globalHeaders: {
    "x-publishable-api-key": PUBLISHABLE_API_KEY as string,
  },
});
