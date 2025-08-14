// import AsyncStorage from "@react-native-async-storage/async-storage";
// import Medusa from "@medusajs/js-sdk";

// const MEDUSA_BACKEND_URL =
//   process.env.EXPO_PUBLIC_MEDUSA_BACKEND_URL;

// // Key used to store token
// const TOKEN_KEY = "philo_jwt";

// // Publishable API key (safe to expose on client)
// const PUBLISHABLE_API_KEY = process.env.EXPO_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

// // Sets up a new instance of the login, with new baseURL, Debug and Publishable key
// export const sdk = new Medusa({
//   baseUrl: MEDUSA_BACKEND_URL,
//   debug: process.env.NODE_ENV === "development",
//   publishableKey: process.env.EXPO_PUBLIC_MEDUSA_PUBLISHABLE_KEY,
//   auth: {
//     type: "jwt",
//     jwtTokenStorageMethod: "custom",
//     // Utlize Async storage bcs React Native cannot store API tokens reliably 

//     storage: AsyncStorage,
//   },
// });
import { sdk } from "./sdk-client";

const PUBLISHABLE_API_KEY = process.env.EXPO_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

export async function loginCustomer(email, password) {
  try {
    const result = await sdk.auth.login("customer", "emailpass", { email, password });

    if (typeof result !== "string") {
      return { status: "redirect", url: result.location };
    }

    const { customer } = await sdk.store.customer.retrieve(undefined, {
      Authorization: `Bearer ${result}`,
      "x-publishable-api-key": PUBLISHABLE_API_KEY,
    });

    return { status: "success", customer };
  } catch (error) {
    return { status: "error", error };
  }
}

export const registerCustomer = async (email, password, first_name, last_name) => {
  // obtain registration JWT token using email & pass
  try {
    const result = await sdk.auth.register("customer", "emailpass", {email, password,
    });

  // If Error
  } catch (error) {
    const fetchError = error
    
    // If Error is: Identity with email already exists or Unauthorized registration continue
    if (fetchError.statusText !== "Unauthorized" || fetchError.message !== "Identity with email already exists") {
      alert(`An error occured while creating account: ${fetchError}`)
      return
    }

    // If the email already exists, the function tries to log in with the same credentials
    const loginResponse = (await sdk.auth.login("customer", "emailpass", {
      email,
      password,
    // If above func error, alert w/ specific error
    }).catch((e) => {
      alert(`An error occured while creating account: ${e}`)
    }))

    // If login fails, it alerts the user and exits.
    if (!loginResponse) {
      return
    }

    // If login requires additional actions (like third-party auth), it alerts the user that this flow isn’t supported.
    if (typeof loginResponse !== "string") {
      alert("Authentication requires more actions, which isn't supported by this flow.")
      return
    }
  }

  // After successful registration or login, this creates the customer profile with the provided first name, last name, and email
  try {
    const { customer } = await sdk.store.customer.create({
      first_name,
      last_name,
      email,
    })

    return { status: "success", customer};

  } catch (error) {
    console.error(error)
    alert("Error: " + error)
    return
  }
}
