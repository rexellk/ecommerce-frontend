import { sdk } from "@/services/sdk-client";
import {
  CustomerServiceFormSubmit,
} from "@/types/customer-service";

export const submitContactUsForm = async (body: CustomerServiceFormSubmit) => {
  try {
    await sdk.client.fetch("/store/customer-service", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: body,
    });
  } catch (error) {
    console.error("Failed to submit contact us form: ", error);
    throw error;
  }
};
